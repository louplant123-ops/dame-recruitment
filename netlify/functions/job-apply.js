const { getDbClient, rateLimit } = require('./db');
const crypto = require('crypto');

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, X-API-Key',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };
}

async function parseMultipart(event) {
  const busboy = require('busboy');
  return new Promise((resolve, reject) => {
    const fields = {};
    const files = [];
    const bb = busboy({ headers: event.headers });

    bb.on('field', (name, val) => { fields[name] = val; });

    bb.on('file', (fieldname, file, info) => {
      const { filename, mimeType } = info;
      const chunks = [];
      file.on('data', (d) => chunks.push(d));
      file.on('end', () => {
        const buffer = Buffer.concat(chunks);
        files.push({ fieldName: fieldname, fileName: filename, mimeType, buffer, size: buffer.length });
      });
    });

    bb.on('finish', () => resolve({ fields, files }));
    bb.on('error', reject);
    bb.end(Buffer.from(event.body, event.isBase64Encoded ? 'base64' : 'utf8'));
  });
}

exports.handler = async (event) => {
  const restriction = require('./registrationToken').candidatePortalRestriction();
  if (restriction) return restriction;
  // CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: corsHeaders(), body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers: corsHeaders(), body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const clientIp = event.headers['x-forwarded-for'] || event.headers['client-ip'] || 'unknown';
  const rl = rateLimit(`apply:${clientIp}`, 5, 60000);
  if (!rl.allowed) {
    return {
      statusCode: 429,
      headers: { ...corsHeaders(), 'Retry-After': String(Math.ceil(rl.retryAfterMs / 1000)) },
      body: JSON.stringify({ error: 'Too many submissions. Please try again later.' })
    };
  }

  let client = null;
  try {
    console.log('📝 Job application received');

    // Parse body (multipart for CV or JSON fallback)
    let body = {};
    let cvFile = null;
    const contentType = event.headers['content-type'] || '';

    if (contentType.includes('multipart/form-data')) {
      const parsed = await parseMultipart(event);
      body = parsed.fields;
      const cv = parsed.files.find(f => f.fieldName === 'cv');
      if (cv) cvFile = cv;
    } else {
      body = JSON.parse(event.body);
    }

    const { fullName, email, phone, jobId, jobTitle, workAuth } = body;

    // Validate required fields
    if (!fullName || !email || !phone) {
      return {
        statusCode: 400,
        headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'fullName, email and phone are required' }),
      };
    }

    // Candidates who declare they need sponsorship are silently dropped — the
    // desk only works direct-hire roles with no sponsorship. Respond as if the
    // application went through so the filter isn't signalled back to bots.
    if (workAuth === 'no') {
      return {
        statusCode: 200,
        headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ success: true, message: 'Application submitted successfully' }),
      };
    }

    client = getDbClient();
    await client.connect();
    console.log('✅ DB connected');
    // All writes in one transaction — a mid-flight failure must not leave a
    // half-written application (contact created, no job_applications row, no
    // review task → the applicant would silently vanish).
    await client.query('BEGIN');

    // 1. Create or find candidate contact
    const candidateId = `CAND_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const nameParts = fullName.trim().split(/\s+/);
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    // Reuse any existing row with this email (case-insensitive). The DB has
    // contacts_email_lower_unique — we must not INSERT if lower(email) matches
    // a prospect, client, etc. (previously we only matched type = 'candidate'.)
    const emailNorm = String(email).trim();
    const existingRes = await client.query(
      `SELECT id, name, type FROM contacts WHERE lower(trim(email)) = lower($1) LIMIT 1`,
      [emailNorm]
    );

    let actualCandidateId;
    let candidateName = fullName;

    if (existingRes.rows.length > 0) {
      const row = existingRes.rows[0];
      actualCandidateId = row.id;
      candidateName = row.name || fullName;
      console.log('📌 Existing contact by email:', actualCandidateId, row.type);
      await client.query(
        `UPDATE contacts
            SET phone = $1,
                updated_at = NOW(),
                name = CASE WHEN NULLIF(trim($2), '') IS NOT NULL THEN trim($2) ELSE name END
          WHERE id = $3`,
        [phone, fullName, actualCandidateId]
      );
      // Applying for a job implies they're a candidate if they were only a lead before.
      if (row.type === 'prospect' || row.type === 'business_enquiry') {
        await client.query(
          `UPDATE contacts SET type = 'candidate', source = 'website_job_application', updated_at = NOW() WHERE id = $1`,
          [actualCandidateId]
        );
      }
    } else {
      actualCandidateId = candidateId;
      await client.query(
        `INSERT INTO contacts (id, name, email, phone, type, source, status, created_at, updated_at)
         VALUES ($1, $2, $3, $4, 'candidate', 'website_job_application', 'active', NOW(), NOW())`,
        [candidateId, fullName, emailNorm, phone]
      );
      console.log('✨ New candidate created:', candidateId);
    }

    // 1b. Privacy + lawful-basis records — distinct fields, never a generic
    // blob. consent_basis is the lawful-basis label; data_processing_consent
    // is the privacy-notice acknowledgement (timestamped + sourced);
    // marketing_consent is explicit opt-in only — never implied by applying.
    // Representation permission is a separate decision: an application is
    // NOT right-to-represent.
    const privacyAck = String(body.privacyAcknowledged) === 'true';
    const marketingOptIn = String(body.marketingOptIn) === 'true';
    if (privacyAck || marketingOptIn) {
      try {
        await client.query(
          `UPDATE contacts SET
             consent_basis = COALESCE(consent_basis, 'legitimate_interest'),
             data_processing_consent = CASE WHEN $2 THEN 'granted' ELSE data_processing_consent END,
             data_processing_consent_at = CASE WHEN $2 AND data_processing_consent IS DISTINCT FROM 'granted' THEN NOW() ELSE data_processing_consent_at END,
             data_processing_consent_source = CASE WHEN $2 THEN 'website_job_apply' ELSE data_processing_consent_source END,
             marketing_consent = CASE WHEN $3 THEN 'granted' ELSE marketing_consent END,
             marketing_consent_at = CASE WHEN $3 AND marketing_consent IS DISTINCT FROM 'granted' THEN NOW() ELSE marketing_consent_at END,
             updated_at = NOW()
           WHERE id = $1`,
          [actualCandidateId, privacyAck, marketingOptIn]
        );
        console.log('🔒 Privacy record:', { privacyAck, marketingOptIn });
      } catch (e) {
        console.warn('⚠️ Could not record privacy fields:', e.message);
      }
    }

    // 2. Save CV if uploaded (column is file_content — not "content" — per DameDesk schema)
    if (cvFile) {
      const docId = `DOC_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
      await client.query(
        `INSERT INTO candidate_documents (id, contact_id, type, name, file_content, file_size, uploaded_date, uploaded_by, notes, created_at)
         VALUES ($1, $2, 'cv', $3, $4, $5, NOW(), 'website_job_apply', 'CV uploaded via job application', NOW())`,
        [docId, actualCandidateId, cvFile.fileName, cvFile.buffer.toString('base64'), cvFile.size]
      );
      console.log('✅ CV saved:', cvFile.fileName, `(${cvFile.size} bytes)`);
    }

    // 3. Create job application record
    if (jobId) {
      const appId = `JA_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      let jobConsultant = null;
      try {
        const jobRes = await client.query(
          `SELECT id, title, consultant FROM jobs WHERE id = $1 LIMIT 1`,
          [jobId]
        );
        jobConsultant = jobRes.rows[0]?.consultant || null;
      } catch (e) {
        console.warn('⚠️ Could not resolve job owner:', e.message);
      }

      const notesParts = [
        cvFile ? `CV: ${cvFile.fileName}` : null,
        workAuth === 'yes' ? 'RTW: confirmed no sponsorship needed' : null,
      ].filter(Boolean);
      await client.query(
        `INSERT INTO job_applications (id, job_id, candidate_id, candidate_name, status, source, notes, applied_at, created_at, updated_at)
         VALUES ($1, $2, $3, $4, 'applied', 'website', $5, NOW(), NOW(), NOW())`,
        [appId, jobId, actualCandidateId, candidateName, notesParts.join(' | ') || null]
      );
      console.log('✅ Job application created:', appId, 'for job:', jobId);

      try {
        const taskId = `task_webapp_${appId}`.slice(0, 120);
        const roleLabel = jobTitle || 'role';
        await client.query(
          `INSERT INTO tasks (id, title, description, type, priority, status, assigned_to, contact_id, job_id, due_date, source, contact_name, created_at, updated_at)
           VALUES ($1, $2, $3, 'application_review', 'high', 'pending', $4, $5, $6, NOW() + INTERVAL '4 hours', 'website', $7, NOW(), NOW())
           ON CONFLICT (id) DO NOTHING`,
          [
            taskId,
            `Review application: ${candidateName} → ${roleLabel}`,
            `Applied via damerecruitment.co.uk
Email: ${emailNorm}
Phone: ${phone}${cvFile ? `
CV: ${cvFile.fileName}` : ''}`,
            jobConsultant,
            actualCandidateId,
            jobId,
            candidateName,
          ]
        );
        console.log('✅ Follow-up task created:', taskId);
      } catch (e) {
        console.warn('⚠️ Task creation skipped:', e.message);
      }
    }

    // 4. Log activity
    const activityId = `ACT_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`;
    await client.query(
      `INSERT INTO activities (id, subject_type, subject_id, type, summary, details, created_at)
       VALUES ($1, 'candidate', $2, 'job_application', $3, $4, NOW())`,
      [
        activityId,
        actualCandidateId,
        `Applied for ${jobTitle || 'a role'} via website`,
        { jobId, jobTitle, source: 'website', email, hasCV: !!cvFile },
      ]
    );

    await client.query('COMMIT');
    await client.end();
    console.log('✅ Job application processed successfully');

    return {
      statusCode: 200,
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        success: true,
        message: 'Application submitted successfully',
        candidateId: actualCandidateId,
      }),
    };
  } catch (error) {
    console.error('❌ Job application error:', error);
    if (client) {
      await client.query('ROLLBACK').catch(() => {});
      await client.end().catch(() => {});
    }
    return {
      statusCode: 500,
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ success: false, error: 'Failed to process application' }),
    };
  }
};
