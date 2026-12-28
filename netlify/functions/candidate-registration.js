// Netlify Function for Dame Recruitment Website Registration Integration
const https = require('https');
const http = require('http');
const crypto = require('crypto');
const { rateLimit } = require('./db');
const { resolveRegistrationToken } = require('./registrationToken');

const registrationCorsHeaders = {
  'Access-Control-Allow-Origin': 'https://www.damerecruitment.co.uk',
  'Access-Control-Allow-Headers': 'Content-Type, X-API-Key',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

exports.handler = async (event, context) => {
  const restriction = require('./registrationToken').candidatePortalRestriction();
  if (restriction) return restriction;
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: registrationCorsHeaders, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: registrationCorsHeaders,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  const clientIp = event.headers['x-forwarded-for'] || event.headers['client-ip'] || 'unknown';
  const rl = rateLimit(`register:${clientIp}`, 5, 60000);
  if (!rl.allowed) {
    return {
      statusCode: 429,
      headers: { ...registrationCorsHeaders, 'Content-Type': 'application/json', 'Retry-After': String(Math.ceil(rl.retryAfterMs / 1000)) },
      body: JSON.stringify({ error: 'Too many submissions. Please try again later.' })
    };
  }

  try {
    console.log('🌉 Netlify Function: Received registration from website');
    
    // Parse FormData from the request
    const contentType = event.headers['content-type'] || '';
    let body = {};
    let uploadedFiles = [];
    
    if (contentType.includes('multipart/form-data')) {
      console.log('📦 Processing multipart/form-data with file uploads');
      
      // Use busboy to parse multipart form data with files
      const busboy = require('busboy');
      const parseResult = await new Promise((resolve, reject) => {
        const fields = {};
        const files = [];
        
        const bb = busboy({ headers: event.headers });
        
        // Handle form fields
        bb.on('field', (fieldname, val) => {
          fields[fieldname] = val;
        });
        
        // Handle file uploads
        bb.on('file', (fieldname, file, info) => {
          const { filename, encoding, mimeType } = info;
          console.log(`📁 File upload detected: ${fieldname} = ${filename} (${mimeType})`);
          
          const chunks = [];
          file.on('data', (data) => {
            chunks.push(data);
          });
          
          file.on('end', () => {
            const fileBuffer = Buffer.concat(chunks);
            files.push({
              fieldName: fieldname,
              fileName: filename,
              mimeType: mimeType,
              buffer: fileBuffer,
              size: fileBuffer.length
            });
            console.log(`✅ File buffered: ${filename} (${fileBuffer.length} bytes)`);
          });
        });
        
        bb.on('finish', () => {
          resolve({ formData: fields, files });
        });
        
        bb.on('error', reject);
        
        // Write the body to busboy
        bb.end(Buffer.from(event.body, event.isBase64Encoded ? 'base64' : 'utf8'));
      });
      
      body = parseResult.formData;
      uploadedFiles = parseResult.files || [];
      
      console.log('📋 Parsed FormData fields:', Object.keys(body));
      console.log('� FormData values:', JSON.stringify(body, null, 2));
      console.log('�📁 Files detected:', uploadedFiles.length);
      if (uploadedFiles.length > 0) {
        uploadedFiles.forEach(f => console.log(`   - ${f.fieldName}: ${f.fileName} (${f.size} bytes)`));
      }
    } else {
      // Fallback to JSON parsing
      body = JSON.parse(event.body);
    }
    
    // Get candidate ID. A signed token (tamper-proof) wins over raw ?id=/body —
    // it proves the link was issued by DameDesk for this specific candidate.
    let candidateId = event.queryStringParameters?.id || body.candidateId;
    const regToken = event.queryStringParameters?.token || body.token;
    if (regToken) {
      try {
        const decoded = await resolveRegistrationToken(regToken);
        candidateId = decoded.contactId;
        console.log('🔐 Verified registration token for candidate:', candidateId);
      } catch (e) {
        return {
          statusCode: 401,
          headers: { ...registrationCorsHeaders, 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'This link is invalid or has expired' })
        };
      }
    }

    // Permission-to-represent consent (only meaningful on the tokenised flow).
    const rightToRepresent = body.rightToRepresent === 'true' || body.rightToRepresent === true;
    // Privacy-notice acknowledgement (the required terms/privacy checkbox).
    const privacyAcknowledged = body.privacyAcknowledged === 'true' || body.privacyAcknowledged === true;

    // Create registration data with ALL fields
    const registrationData = {
      candidateId: candidateId, // The actual candidate ID to update
      isUpdate: !!candidateId, // Flag to indicate this is updating an existing candidate
      rightToRepresent, // Candidate authorised us to represent/market them
      privacyAcknowledged,
      timestamp: new Date().toISOString(),
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      phone: body.phone,
      dateOfBirth: body.dateOfBirth,
      address: body.address,
      postcode: body.postcode,
      gender: body.gender,
      nationality: body.nationality,
      rightToWork: body.rightToWork,
      visaType: body.visaType,
      visaExpiry: body.visaExpiry,
      jobTypes: body.jobTypes,
      industries: body.industries,
      experience: body.experience,
      yearsOfExperience: body.yearsOfExperience || body.years_of_experience,
      expectedHourlyRate: body.expectedHourlyRate || body.expected_hourly_rate,
      shifts: body.shifts,
      availability: body.availability || body.start_availability || body.whenCanYouStart,
      transport: body.transport,
      maxTravelDistance: body.maxTravelDistance,
      maxCommuteDistance: body.maxCommuteDistance,
      fltLicense: body.fltLicense === 'true',
      fltTypes: body.fltTypes,
      otherLicenses: body.otherLicenses,
      medicalConditions: body.medicalConditions,
      disabilityInfo: body.disabilityInfo,
      reasonableAdjustments: body.reasonableAdjustments,
      currentlyEmployed: body.currentlyEmployed === 'true',
      currentEmployer: body.currentEmployer,
      currentPosition: body.currentPosition,
      currentStartDate: body.currentStartDate,
      employmentHistory: body.employmentHistory,
      registrationType: body.registrationType || 'temp',
      // Perm-register fields (permanent-register page sends these; the temp
      // Part 1 form doesn't). Mapped onto the shared contact columns below.
      careerObjective: body.careerObjective,
      careerGoals: body.careerGoals,
      motivations: body.motivations,
      expectedSalary: body.expectedSalary || body.expected_annual_salary,
      currentSalary: body.currentSalary,
      salaryNegotiable: body.salaryNegotiable === 'true' || body.salaryNegotiable === true,
      preferredJobTypes: body.preferredJobTypes,
      preferredIndustries: body.preferredIndustries,
      preferredLocations: body.preferredLocations,
      willingToRelocate: body.willingToRelocate === 'true' || body.willingToRelocate === true,
      remoteWorkPreference: body.remoteWorkPreference,
      noticePeriod: body.noticePeriod,
      availableStartDate: body.availableStartDate,
      interviewAvailability: body.interviewAvailability,
      linkedinProfile: body.linkedinProfile,
      education: body.education,
      professionalQualifications: body.professionalQualifications,
      keySkills: body.keySkills,
      languages: body.languages,
      drivingLicense: body.drivingLicense === 'true' || body.drivingLicense === true,
      ownVehicle: body.ownVehicle === 'true' || body.ownVehicle === true,
      additionalInfo: body.additionalInfo,
      source: body.source || 'website_registration',
      processed: false
    };

    // Perm registrations prefer their own field names over the Part-1 names.
    const isPerm = registrationData.registrationType === 'permanent';
    if (isPerm) {
      if (!registrationData.jobTypes && registrationData.preferredJobTypes) {
        registrationData.jobTypes = registrationData.preferredJobTypes;
      }
      if (!registrationData.industries && registrationData.preferredIndustries) {
        registrationData.industries = registrationData.preferredIndustries;
      }
      if (!registrationData.availability && registrationData.availableStartDate) {
        registrationData.availability = registrationData.availableStartDate;
      }
      if (!registrationData.maxTravelDistance && registrationData.maxCommuteDistance) {
        registrationData.maxTravelDistance = registrationData.maxCommuteDistance;
      }
    }

    // Perm-field parsers → contacts.expected_annual_salary / notice_period_days.
    // "£45,000" | "40000-50000" | "45k" → number; "4 weeks"/"1 month"/"Immediate" → days.
    const parseAnnualSalary = (raw) => {
      if (raw == null || raw === '') return null;
      const s = String(raw).toLowerCase().replace(/[£,\s]/g, '');
      const nums = (s.replace(/k(?![a-z])/g, '000').match(/\d+/g) || []).map(Number);
      if (!nums.length) return null;
      return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);
    };
    const parseNoticeDays = (raw) => {
      if (!raw) return null;
      const s = String(raw).toLowerCase().trim();
      if (/immediate|asap|now/.test(s)) return 0;
      const m = s.match(/(\d+(?:\.\d+)?)\s*(day|week|month)/);
      if (!m) return null;
      const n = parseFloat(m[1]);
      return Math.round(m[2] === 'month' ? n * 30 : m[2] === 'week' ? n * 7 : n);
    };
    const expectedAnnualSalary = isPerm ? parseAnnualSalary(registrationData.expectedSalary) : null;
    const noticePeriodDays = isPerm ? parseNoticeDays(registrationData.noticePeriod) : null;

    // Perm profiles carry fields with no contact column (career goals,
    // education, quals, LinkedIn, relocation). Persist them verbatim in
    // contacts.notes so the consultant sees the full registration.
    const permNotes = (() => {
      if (!isPerm) return null;
      const lines = ['PERMANENT REGISTRATION — additional details:'];
      const push = (label, v) => { if (v != null && v !== '' && v !== '[]') lines.push(`${label}: ${v}`); };
      const arr = (v) => {
        if (!v) return null;
        const p = typeof v === 'string' ? (() => { try { return JSON.parse(v); } catch { return v; } })() : v;
        return Array.isArray(p) ? p.map(x => (typeof x === 'object' ? (x.name || x.position || x.institution || JSON.stringify(x)) : x)).join('; ') : String(p);
      };
      push('Career objective', registrationData.careerObjective);
      push('Career goals', registrationData.careerGoals);
      push('Motivations', registrationData.motivations);
      push('Current salary', registrationData.currentSalary);
      push('Salary negotiable', registrationData.salaryNegotiable ? 'yes' : null);
      push('Preferred locations', arr(registrationData.preferredLocations));
      push('Willing to relocate', registrationData.willingToRelocate ? 'yes' : null);
      push('Remote preference', registrationData.remoteWorkPreference);
      push('Interview availability', registrationData.interviewAvailability);
      push('LinkedIn', registrationData.linkedinProfile);
      push('Education', arr(registrationData.education));
      push('Qualifications', arr(registrationData.professionalQualifications));
      push('Key skills', arr(registrationData.keySkills));
      push('Languages', arr(registrationData.languages));
      push('Driving licence', registrationData.drivingLicense ? 'yes' : null);
      push('Own vehicle', registrationData.ownVehicle ? 'yes' : null);
      push('Additional info', registrationData.additionalInfo);
      return lines.length > 1 ? lines.join('\n') : null;
    })();
    
    console.log(candidateId ? `📝 Updating existing candidate: ${candidateId}` : '✨ Creating new candidate registration');
    console.log('📋 Registration Data Fields:', {
      availability: registrationData.availability,
      jobTypes: registrationData.jobTypes,
      yearsOfExperience: registrationData.yearsOfExperience,
      experience: registrationData.experience,
      expectedHourlyRate: registrationData.expectedHourlyRate,
      shifts: registrationData.shifts,
      transport: registrationData.transport
    });

    // Process CV file if provided (store as base64 in database - NO cloud storage needed)
    let cvFileData = null;
    if (uploadedFiles && uploadedFiles.length > 0) {
      console.log('📁 Processing CV file...');
      const cvFile = uploadedFiles.find(f => f.fieldName === 'cv');
      if (cvFile) {
        cvFileData = {
          fileName: cvFile.fileName,
          mimeType: cvFile.mimeType,
          size: cvFile.size,
          content: cvFile.buffer.toString('base64'), // Store as base64 in database
          uploadedAt: new Date().toISOString()
        };
        console.log('✅ CV file prepared:', cvFile.fileName, `(${cvFile.size} bytes)`);
        
        // Parse CV to extract text
        try {
          console.log('🔄 Starting CV text extraction...');
          const parsedCV = await parseCVFile(cvFile.buffer, cvFile.mimeType, cvFile.fileName);
          console.log('📊 Parsing result:', { hasText: !!parsedCV.text, wordCount: parsedCV.wordCount });
          
          if (parsedCV.text) {
            cvFileData.extractedText = parsedCV.text;
            cvFileData.wordCount = parsedCV.wordCount;
            console.log('✅ CV text extracted:', parsedCV.wordCount, 'words');
            console.log('📄 CV Preview (first 200 chars):', parsedCV.text.substring(0, 200) + '...');
            
            // Use AI to extract structured data from CV text
            if (process.env.OPENAI_API_KEY) {
              try {
                console.log('🤖 Starting AI extraction...');
                const aiData = await parseWithAI(parsedCV.text);
                cvFileData.aiExtractedData = aiData;
                console.log('✅ AI extraction successful');
                console.log('📊 Extracted data:', {
                  name: aiData.name,
                  email: aiData.email,
                  phone: aiData.phone,
                  skills: aiData.skills?.substring(0, 50) + '...',
                  experience_level: aiData.experience_level,
                  years_of_experience: aiData.years_of_experience
                });
              } catch (aiError) {
                console.error('⚠️ AI extraction failed:', aiError.message);
                // Continue without AI data - text extraction still worked
              }
            } else {
              console.warn('⚠️ OPENAI_API_KEY not set - skipping AI extraction');
            }
          } else {
            console.warn('⚠️ No text extracted from CV');
          }
        } catch (parseError) {
          console.error('❌ CV parsing failed:', parseError);
          console.error('Error details:', parseError.message, parseError.stack);
          // Continue anyway - file is still saved
        }
      }
    }

    // Forward to your local DameDesk via webhook
    await forwardToDameDesk(registrationData, cvFileData, candidateId || `CAND_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
    
    console.log('✅ Netlify Function: Registration processed successfully');
    
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': 'https://www.damerecruitment.co.uk',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        success: true,
        message: candidateId ? 'Registration updated successfully' : 'Registration received and queued for processing',
        candidateId: candidateId,
        isUpdate: !!candidateId
      })
    };
    
  } catch (error) {
    console.error('❌ Netlify Function: Error processing registration:', error);
    
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': 'https://www.damerecruitment.co.uk',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        success: false,
        error: 'Registration processing failed'
      })
    };
  }
};

// Save registration directly to database
async function forwardToDameDesk(registrationData, cvFileData, candidateId) {
  const { Client } = require('pg');
  
  const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 25060,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'defaultdb',
    ssl: process.env.PG_CA_CERT ? { ca: process.env.PG_CA_CERT, rejectUnauthorized: true } : { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('📊 Connected to database');
    
    let isUpdate = registrationData.isUpdate && candidateId;

    // A candidate already in DameDesk (same email) is updated, not re-created:
    // contacts_email_lower_unique would reject the INSERT and fail the form.
    if (!isUpdate && registrationData.email) {
      const existing = await client.query(
        `SELECT id FROM contacts WHERE lower(trim(email)) = lower(trim($1)) AND type = 'candidate' LIMIT 1`,
        [registrationData.email]
      );
      if (existing.rows.length) {
        candidateId = existing.rows[0].id;
        registrationData.isUpdate = true;
        isUpdate = true;
        console.log('📌 Existing candidate matched by email:', candidateId);
      }
    }
    
    console.log(`🎯 Will ${isUpdate ? 'UPDATE' : 'CREATE'} candidate with ID: ${candidateId}`);
    
    if (isUpdate) {
      // Update existing candidate in contacts table with ALL Part 1 fields
      const updateQuery = `
        UPDATE contacts SET
          name = $1,
          email = $2,
          phone = $3,
          date_of_birth = COALESCE($4, date_of_birth),
          address = COALESCE($5, address),
          postcode = COALESCE($6, postcode),
          location = COALESCE($7, location),
          gender = COALESCE($8, gender),
          nationality = COALESCE($9, nationality),
          right_to_work = COALESCE($10, right_to_work),
          visa_type = COALESCE($11, visa_type),
          visa_expiry = COALESCE($12, visa_expiry),
          industries = COALESCE($13, industries),
          availability = COALESCE($14, availability),
          shifts = COALESCE($15, shifts),
          transport = COALESCE($16, transport),
          max_travel_distance = COALESCE($17, max_travel_distance),
          experience_summary = COALESCE($18, experience_summary),
          years_of_experience = COALESCE($19, years_of_experience),
          experience_level = COALESCE($20, experience_level),
          hourly_rate = COALESCE($21, hourly_rate),
          preferred_job_types = COALESCE($22, preferred_job_types),
          flt_license = COALESCE($23, flt_license),
          flt_types = COALESCE($24, flt_types),
          other_licenses = COALESCE($25, other_licenses),
          medical_conditions = COALESCE($26, medical_conditions),
          disability_info = COALESCE($27, disability_info),
          reasonable_adjustments = COALESCE($28, reasonable_adjustments),
          driving_license = COALESCE($29, driving_license),
          skills = COALESCE($30, skills),
          employment_history = COALESCE($31, employment_history),
          candidate_type = $32,
          expected_annual_salary = COALESCE($33, expected_annual_salary),
          notice_period_days = COALESCE($34, notice_period_days),
          notes = CASE WHEN $35::text IS NOT NULL THEN COALESCE(notes || E'\n\n', '') || $35 ELSE notes END,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $36 AND type = 'candidate'
        RETURNING id
      `;
      
      // Merge AI-extracted data with form data (form data takes priority)
      const aiData = cvFileData?.aiExtractedData || {};
      
      // Convert years_of_experience string to number (e.g., "2-5" -> 3) and calculate experience_level
      let yearsExp = null;
      let experienceLevel = null;
      const yearsStr = registrationData.yearsOfExperience || aiData.years_of_experience;
      
      if (yearsStr) {
        if (yearsStr === '0-1') {
          yearsExp = 0;
          experienceLevel = 'entry';
        } else if (yearsStr === '1-2') {
          yearsExp = 1;
          experienceLevel = 'entry';
        } else if (yearsStr === '2-5' || yearsStr === '0-2' || yearsStr === '3-5') {
          yearsExp = 3;
          experienceLevel = 'mid';
        } else if (yearsStr === '5-10' || yearsStr === '6-10') {
          yearsExp = 7;
          experienceLevel = 'senior';
        } else if (yearsStr === '10+') {
          yearsExp = 12;
          experienceLevel = 'lead';
        } else {
          yearsExp = parseInt(yearsStr) || null;
          // Calculate experience level from numeric value
          if (yearsExp !== null) {
            if (yearsExp < 2) experienceLevel = 'entry';
            else if (yearsExp < 5) experienceLevel = 'mid';
            else if (yearsExp < 10) experienceLevel = 'senior';
            else experienceLevel = 'lead';
          }
        }
      }
      
      // Build skills: AI-extracted first, then supplement with industries and form experience
      let mergedSkills = aiData.skills || '';
      if (registrationData.industries) {
        try {
          const industryLabels = {
            manufacturing: 'Manufacturing', engineering: 'Engineering', construction: 'Construction',
            automotive: 'Automotive', food_production: 'Food Production', warehousing: 'Warehousing',
            retail: 'Retail', hospitality: 'Hospitality', healthcare: 'Healthcare',
            education: 'Education', administration: 'Administration', customer_service: 'Customer Service',
            sales: 'Sales', it: 'IT', finance: 'Finance', hr: 'HR', marketing: 'Marketing',
            legal: 'Legal', transport: 'Transport', security: 'Security', cleaning: 'Cleaning',
            agriculture: 'Agriculture', social_care: 'Social Care'
          };
          const parsed = typeof registrationData.industries === 'string'
            ? JSON.parse(registrationData.industries)
            : registrationData.industries;
          if (Array.isArray(parsed)) {
            const labels = parsed.map(i => industryLabels[i] || i).filter(Boolean);
            const existing = mergedSkills ? mergedSkills.split(',').map(s => s.trim().toLowerCase()) : [];
            for (const label of labels) {
              if (!existing.includes(label.toLowerCase())) {
                mergedSkills = mergedSkills ? `${mergedSkills}, ${label}` : label;
              }
            }
          }
        } catch (e) { /* industries not parseable */ }
      }

      // Merge employment history from form and AI (UPDATE path)
      let employmentHistoryUpdate = registrationData.employmentHistory || aiData.employmentHistory || null;
      if (typeof employmentHistoryUpdate === 'string') {
        try {
          employmentHistoryUpdate = JSON.parse(employmentHistoryUpdate);
        } catch (e) {
          console.warn('Could not parse employment history:', e);
          employmentHistoryUpdate = null;
        }
      }
      
      // Blank answers keep what DameDesk already holds (params $4-$31 are COALESCEd).
      const blankToNull = (v, i) => (i >= 3 && i <= 30 && (v === '' || v === '[]' || v === 'undefined, undefined') ? null : v);
      const result = await client.query(updateQuery, [
        `${registrationData.firstName} ${registrationData.lastName}`,
        registrationData.email || aiData.email,
        registrationData.phone || aiData.phone,
        registrationData.dateOfBirth || null,
        registrationData.address || aiData.location,
        registrationData.postcode || aiData.postcode,
        `${registrationData.address || aiData.location}, ${registrationData.postcode || aiData.postcode}`,
        registrationData.gender,
        registrationData.nationality,
        registrationData.rightToWork,
        registrationData.visaType || null,
        registrationData.visaExpiry || null,
        registrationData.industries || aiData.industries || null,
        registrationData.availability || null,
        registrationData.shifts || aiData.shifts?.join(', ') || null,
        registrationData.transport || null,
        registrationData.maxTravelDistance || null,
        registrationData.experience || aiData.experience || null,
        yearsExp,
        experienceLevel,
        registrationData.expectedHourlyRate || null,
        registrationData.jobTypes || aiData.job_types || null,
        registrationData.fltLicense || false,
        registrationData.fltTypes || null,
        registrationData.otherLicenses || null,
        registrationData.medicalConditions || null,
        registrationData.disabilityInfo || null,
        registrationData.reasonableAdjustments || null,
        registrationData.drivingLicense || null,
        mergedSkills || null,
        employmentHistoryUpdate ? JSON.stringify(employmentHistoryUpdate) : null,
        isPerm ? 'perm' : 'temp',
        expectedAnnualSalary,
        noticePeriodDays,
        permNotes,
        candidateId
      ].map(blankToNull));
      
      // Save CV document if uploaded (UPDATE path)
      if (result.rowCount > 0 && cvFileData) {
        try {
          const docId = `DOC_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
          
          // Build notes with parsing info
          let notes = 'CV uploaded via Part 1 registration (update)';
          if (cvFileData.extractedText) {
            notes += ` | Parsed: ${cvFileData.wordCount} words extracted`;
          }
          
          // Check if CV already exists for this candidate
          const existingCV = await client.query(
            'SELECT id FROM candidate_documents WHERE contact_id = $1 AND type = $2',
            [candidateId, 'cv']
          );
          
          // Ensure file_content column exists (desktop schema uses file_content, legacy uses content)
          await client.query(`ALTER TABLE candidate_documents ADD COLUMN IF NOT EXISTS file_content TEXT`).catch(() => {});

          if (existingCV.rows.length > 0) {
            await client.query(`
              UPDATE candidate_documents 
              SET name = $1, content = $2, file_content = $2, file_size = $3, uploaded_date = NOW(), notes = $4
              WHERE contact_id = $5 AND type = 'cv'
            `, [
              cvFileData.fileName,
              cvFileData.content,
              cvFileData.size,
              notes,
              candidateId
            ]);
            console.log('✅ CV document updated in database:', cvFileData.fileName);
          } else {
            await client.query(`
              INSERT INTO candidate_documents (
                id, contact_id, type, name, content, file_content, file_size, uploaded_date, uploaded_by, notes, created_at
              ) VALUES ($1, $2, 'cv', $3, $4, $4, $5, NOW(), 'website_part1', $6, NOW())
            `, [
              docId,
              candidateId,
              cvFileData.fileName,
              cvFileData.content,
              cvFileData.size,
              notes
            ]);
            console.log('✅ CV document saved to database:', cvFileData.fileName);
          }
          
          // Also save extracted text and AI data to contact record if available
          if (cvFileData.extractedText || cvFileData.aiExtractedData) {
            try {
              let cvNotes = '';
              if (cvFileData.aiExtractedData) {
                const ai = cvFileData.aiExtractedData;
                cvNotes = `CV AI-Extracted Data:\n\n`;
                if (ai.skills) cvNotes += `Skills: ${ai.skills}\n`;
                if (ai.experience) cvNotes += `Experience: ${ai.experience}\n`;
                if (ai.education) cvNotes += `Education: ${ai.education}\n`;
                
                if (ai.employmentHistory && ai.employmentHistory.length > 0) {
                  cvNotes += `\nPrevious Employment:\n`;
                  ai.employmentHistory.forEach((job, i) => {
                    cvNotes += `\n${i + 1}. ${job.position} at ${job.company}\n`;
                    cvNotes += `   ${job.startDate} - ${job.endDate}\n`;
                    if (job.description) cvNotes += `   ${job.description}\n`;
                  });
                }
                
                if (ai.key_achievements && ai.key_achievements.length > 0) {
                  cvNotes += `\nKey Achievements:\n${ai.key_achievements.map((a, i) => `${i + 1}. ${a}`).join('\n')}`;
                }
              }
              
              await client.query(`
                UPDATE contacts 
                SET cv_text = $1, cv_parsed_at = NOW(), notes = COALESCE(notes || E'\n\n', '') || $2
                WHERE id = $3
              `, [cvFileData.extractedText, cvNotes, candidateId]);
              console.log('✅ CV text and AI data saved to contact record');
            } catch (textError) {
              console.warn('⚠️ Could not save CV text to contact:', textError.message);
            }
          }
        } catch (cvError) {
          console.error('⚠️ Failed to save CV document:', cvError);
        }
      }
      
      // Record permission to represent if the candidate granted it (UPDATE path).
      if (result.rowCount > 0 && registrationData.rightToRepresent) {
        try {
          await client.query(`
            ALTER TABLE contacts
              ADD COLUMN IF NOT EXISTS right_to_represent TEXT,
              ADD COLUMN IF NOT EXISTS right_to_represent_at TIMESTAMP,
              ADD COLUMN IF NOT EXISTS right_to_represent_source TEXT
          `).catch(() => {});
          await client.query(`
            UPDATE contacts
               SET right_to_represent = 'granted',
                   right_to_represent_at = NOW(),
                   right_to_represent_source = $2,
                   updated_at = NOW()
             WHERE id = $1
          `, [candidateId, registrationData.registrationType === 'permanent' ? 'perm_web' : 'part1_web']);
          console.log('✅ Permission to represent recorded for candidate:', candidateId);
        } catch (rtrErr) {
          console.warn('⚠️ Could not record permission to represent:', rtrErr.message);
        }
      }

      // Privacy-notice acknowledgement — the distinct GDPR record, separate
      // from lawful basis (consent_basis) and from RtR (UPDATE path).
      if (result.rowCount > 0 && registrationData.privacyAcknowledged) {
        try {
          await client.query(`
            UPDATE contacts
               SET consent_basis = COALESCE(consent_basis, 'legitimate_interest'),
                   data_processing_consent = 'granted',
                   data_processing_consent_at = COALESCE(data_processing_consent_at, NOW()),
                   data_processing_consent_source = 'website_registration',
                   updated_at = NOW()
             WHERE id = $1
          `, [candidateId]);
          console.log('🔒 Privacy acknowledgement recorded for candidate:', candidateId);
        } catch (paErr) {
          console.warn('⚠️ Could not record privacy acknowledgement:', paErr.message);
        }
      }

      // Also create/update registration record in candidate_registrations table
      if (result.rowCount > 0) {
        await client.query(`
          INSERT INTO candidate_registrations (
            candidate_id, registration_status, created_at, updated_at
          ) VALUES ($1, 'registered', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
          ON CONFLICT (candidate_id) 
          DO UPDATE SET 
            registration_status = 'registered',
            updated_at = CURRENT_TIMESTAMP
        `, [candidateId]);
        
        // Log activity for Part 1 completion
        const activityId = `ACT_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`;
        await client.query(`
          INSERT INTO activities (
            id, subject_type, subject_id, type, summary, details, created_at
          ) VALUES ($1, 'candidate', $2, 'part1_completed', 'Part 1 registration completed via website', $3, CURRENT_TIMESTAMP)
        `, [
          activityId,
          candidateId,
          JSON.stringify({
            completed_at: new Date().toISOString(),
            source: 'website'
          })
        ]);
      }
      
      if (result.rowCount > 0) {
        console.log('✅ Successfully updated candidate:', candidateId);
      } else {
        console.warn('⚠️ No candidate found to update, ID:', candidateId);
      }
    } else {
      console.log('✨ Creating new candidate from website registration');
      
      // Generate new candidate ID
      const newCandidateId = `CAND_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Insert new candidate into contacts table with ALL Part 1 fields
      const insertQuery = `
        INSERT INTO contacts (
          id, name, email, phone, date_of_birth, address, postcode, location,
          gender, nationality, right_to_work, visa_type, visa_expiry,
          industries, availability, shifts, transport, max_travel_distance,
          experience_summary, years_of_experience, experience_level, hourly_rate, preferred_job_types,
          flt_license, flt_types, other_licenses,
          medical_conditions, disability_info, reasonable_adjustments,
          skills, employment_history,
          candidate_type, expected_annual_salary, notice_period_days, notes,
          type, source, status, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13,
          $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31,
          $32, $33, $34, $35,
          'candidate', $36, 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        )
        RETURNING id
      `;
      
      // Merge AI-extracted data with form data (form data takes priority)
      const aiData = cvFileData?.aiExtractedData || {};
      
      // Convert years_of_experience string to number (e.g., "2-5" -> 3) and calculate experience_level (INSERT)
      let yearsExpInsert = null;
      let experienceLevelInsert = null;
      const yearsStrInsert = registrationData.yearsOfExperience || aiData.years_of_experience;
      
      if (yearsStrInsert) {
        if (yearsStrInsert === '0-1') {
          yearsExpInsert = 0;
          experienceLevelInsert = 'entry';
        } else if (yearsStrInsert === '1-2') {
          yearsExpInsert = 1;
          experienceLevelInsert = 'entry';
        } else if (yearsStrInsert === '2-5' || yearsStrInsert === '0-2' || yearsStrInsert === '3-5') {
          yearsExpInsert = 3;
          experienceLevelInsert = 'mid';
        } else if (yearsStrInsert === '5-10' || yearsStrInsert === '6-10') {
          yearsExpInsert = 7;
          experienceLevelInsert = 'senior';
        } else if (yearsStrInsert === '10+') {
          yearsExpInsert = 12;
          experienceLevelInsert = 'lead';
        } else {
          yearsExpInsert = parseInt(yearsStrInsert) || null;
          // Calculate experience level from numeric value
          if (yearsExpInsert !== null) {
            if (yearsExpInsert < 2) experienceLevelInsert = 'entry';
            else if (yearsExpInsert < 5) experienceLevelInsert = 'mid';
            else if (yearsExpInsert < 10) experienceLevelInsert = 'senior';
            else experienceLevelInsert = 'lead';
          }
        }
      }
      
      // Build skills: AI-extracted first, then supplement with industries (INSERT path)
      let mergedSkillsInsert = aiData.skills || '';
      if (registrationData.industries) {
        try {
          const industryLabels = {
            manufacturing: 'Manufacturing', engineering: 'Engineering', construction: 'Construction',
            automotive: 'Automotive', food_production: 'Food Production', warehousing: 'Warehousing',
            retail: 'Retail', hospitality: 'Hospitality', healthcare: 'Healthcare',
            education: 'Education', administration: 'Administration', customer_service: 'Customer Service',
            sales: 'Sales', it: 'IT', finance: 'Finance', hr: 'HR', marketing: 'Marketing',
            legal: 'Legal', transport: 'Transport', security: 'Security', cleaning: 'Cleaning',
            agriculture: 'Agriculture', social_care: 'Social Care'
          };
          const parsed = typeof registrationData.industries === 'string'
            ? JSON.parse(registrationData.industries)
            : registrationData.industries;
          if (Array.isArray(parsed)) {
            const labels = parsed.map(i => industryLabels[i] || i).filter(Boolean);
            const existing = mergedSkillsInsert ? mergedSkillsInsert.split(',').map(s => s.trim().toLowerCase()) : [];
            for (const label of labels) {
              if (!existing.includes(label.toLowerCase())) {
                mergedSkillsInsert = mergedSkillsInsert ? `${mergedSkillsInsert}, ${label}` : label;
              }
            }
          }
        } catch (e) { /* industries not parseable */ }
      }

      // Merge employment history from form and AI (INSERT path)
      let employmentHistoryInsert = registrationData.employmentHistory || aiData.employmentHistory || null;
      if (typeof employmentHistoryInsert === 'string') {
        try {
          employmentHistoryInsert = JSON.parse(employmentHistoryInsert);
        } catch (e) {
          console.warn('Could not parse employment history:', e);
          employmentHistoryInsert = null;
        }
      }
      
      const insertResult = await client.query(insertQuery, [
        newCandidateId,
        `${registrationData.firstName} ${registrationData.lastName}`,
        registrationData.email || aiData.email,
        registrationData.phone || aiData.phone,
        registrationData.dateOfBirth || null,
        registrationData.address || aiData.location,
        registrationData.postcode || aiData.postcode,
        `${registrationData.address || aiData.location}, ${registrationData.postcode || aiData.postcode}`,
        registrationData.gender,
        registrationData.nationality,
        registrationData.rightToWork,
        registrationData.visaType || null,
        registrationData.visaExpiry || null,
        registrationData.industries || aiData.industries || null,
        registrationData.availability || null,
        registrationData.shifts || aiData.shifts?.join(', ') || null,
        registrationData.transport || null,
        registrationData.maxTravelDistance || null,
        registrationData.experience || aiData.experience || null,
        yearsExpInsert,
        experienceLevelInsert,
        registrationData.expectedHourlyRate || aiData.hourly_rate || null,
        registrationData.jobTypes || aiData.job_types || null,
        registrationData.fltLicense || false,
        registrationData.fltTypes || null,
        registrationData.otherLicenses || null,
        registrationData.medicalConditions || null,
        registrationData.disabilityInfo || null,
        registrationData.reasonableAdjustments || null,
        mergedSkillsInsert || null,
        employmentHistoryInsert ? JSON.stringify(employmentHistoryInsert) : null,
        isPerm ? 'perm' : 'temp',
        expectedAnnualSalary,
        noticePeriodDays,
        permNotes,
        isPerm ? 'website_perm_registration' : 'website_registration'
      ]);
      
      if (insertResult.rowCount > 0) {
        console.log('✅ Successfully created new candidate:', newCandidateId);

        // Mark referral as registered if candidate arrived via a referral link
        const referrerId = event.queryStringParameters?.ref || body.ref;
        if (referrerId) {
          try {
            await client.query(
              `UPDATE candidate_referrals
                  SET status = 'registered'
                WHERE referrer_contact_id = $1
                  AND referee_phone IS NOT NULL
                  AND status = 'referred'
                  AND ABS(EXTRACT(EPOCH FROM (NOW() - created_at))) < 7776000`, // within 90 days
              [referrerId]
            );
            console.log('🔗 Referral marked as registered for referrer:', referrerId);
          } catch (refErr) {
            console.warn('⚠️ Could not update referral status (non-critical):', refErr.message);
          }
        }
        
        // Save CV document if uploaded (stored as base64 in database)
        if (cvFileData) {
          try {
            const docId = `DOC_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
            
            // Build notes with parsing info
            let notes = 'CV uploaded via Part 1 registration';
            if (cvFileData.extractedText) {
              notes += ` | Parsed: ${cvFileData.wordCount} words extracted`;
            }
            
            await client.query(`ALTER TABLE candidate_documents ADD COLUMN IF NOT EXISTS file_content TEXT`).catch(() => {});
            await client.query(`
              INSERT INTO candidate_documents (
                id, contact_id, type, name, content, file_content, file_size, uploaded_date, uploaded_by, notes, created_at
              ) VALUES ($1, $2, 'cv', $3, $4, $4, $5, NOW(), 'website_part1', $6, NOW())
            `, [
              docId,
              newCandidateId,
              cvFileData.fileName,
              cvFileData.content,
              cvFileData.size,
              notes
            ]);
            console.log('✅ CV document saved to database:', cvFileData.fileName, `(${cvFileData.size} bytes)`);
            
            // Also save extracted text and AI data to contact record if available
            if (cvFileData.extractedText || cvFileData.aiExtractedData) {
              try {
                // Build notes with AI-extracted data
                let cvNotes = '';
                if (cvFileData.aiExtractedData) {
                  const ai = cvFileData.aiExtractedData;
                  cvNotes = `CV AI-Extracted Data:\n\n`;
                  if (ai.skills) cvNotes += `Skills: ${ai.skills}\n`;
                  if (ai.experience) cvNotes += `Experience: ${ai.experience}\n`;
                  if (ai.education) cvNotes += `Education: ${ai.education}\n`;
                  
                  // Add employment history
                  if (ai.employmentHistory && ai.employmentHistory.length > 0) {
                    cvNotes += `\nPrevious Employment:\n`;
                    ai.employmentHistory.forEach((job, i) => {
                      cvNotes += `\n${i + 1}. ${job.position} at ${job.company}\n`;
                      cvNotes += `   ${job.startDate} - ${job.endDate}\n`;
                      if (job.description) cvNotes += `   ${job.description}\n`;
                    });
                  }
                  
                  if (ai.key_achievements && ai.key_achievements.length > 0) {
                    cvNotes += `\nKey Achievements:\n${ai.key_achievements.map((a, i) => `${i + 1}. ${a}`).join('\n')}`;
                  }
                }
                
                await client.query(`
                  UPDATE contacts 
                  SET cv_text = $1, cv_parsed_at = NOW(), notes = COALESCE(notes || E'\n\n', '') || $2
                  WHERE id = $3
                `, [cvFileData.extractedText, cvNotes, newCandidateId]);
                console.log('✅ CV text and AI data saved to contact record');
              } catch (textError) {
                console.warn('⚠️ Could not save CV text to contact (column may not exist):', textError.message);
              }
            }
          } catch (cvError) {
            console.error('⚠️ Failed to save CV document:', cvError);
          }
        }
        
        // Record permission to represent if the candidate granted it (INSERT path).
        if (registrationData.rightToRepresent) {
          try {
            await client.query(`
              ALTER TABLE contacts
                ADD COLUMN IF NOT EXISTS right_to_represent TEXT,
                ADD COLUMN IF NOT EXISTS right_to_represent_at TIMESTAMP,
                ADD COLUMN IF NOT EXISTS right_to_represent_source TEXT
            `).catch(() => {});
            await client.query(`
              UPDATE contacts
                 SET right_to_represent = 'granted',
                     right_to_represent_at = NOW(),
                     right_to_represent_source = $2,
                     updated_at = NOW()
               WHERE id = $1
            `, [newCandidateId, registrationData.registrationType === 'permanent' ? 'perm_web' : 'part1_web']);
            console.log('✅ Permission to represent recorded for new candidate:', newCandidateId);
          } catch (rtrErr) {
            console.warn('⚠️ Could not record permission to represent:', rtrErr.message);
          }
        }

        // Privacy-notice acknowledgement (INSERT path).
        if (registrationData.privacyAcknowledged) {
          try {
            await client.query(`
              UPDATE contacts
                 SET consent_basis = COALESCE(consent_basis, 'legitimate_interest'),
                     data_processing_consent = 'granted',
                     data_processing_consent_at = COALESCE(data_processing_consent_at, NOW()),
                     data_processing_consent_source = 'website_registration',
                     updated_at = NOW()
               WHERE id = $1
            `, [newCandidateId]);
            console.log('🔒 Privacy acknowledgement recorded for new candidate:', newCandidateId);
          } catch (paErr) {
            console.warn('⚠️ Could not record privacy acknowledgement:', paErr.message);
          }
        }

        // Create registration record
        await client.query(`
          INSERT INTO candidate_registrations (
            candidate_id, registration_status, created_at, updated_at
          ) VALUES ($1, 'registered', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        `, [newCandidateId]);
        
        // Log activity for new registration
        const activityId = `ACT_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`;
        await client.query(`
          INSERT INTO activities (
            id, subject_type, subject_id, type, summary, details, created_at
          ) VALUES ($1, 'candidate', $2, 'registration', 'Candidate registered via website', $3, CURRENT_TIMESTAMP)
        `, [
          activityId,
          newCandidateId,
          JSON.stringify({
            completed_at: new Date().toISOString(),
            source: 'website',
            email: registrationData.email
          })
        ]);
      }
    }
    
    // Create screening task instead of auto-sending Part 2
    // Part 2 will only be sent AFTER a consultant reviews the candidate and approves them
    const finalCandidateId = isUpdate ? candidateId : (registrationData.candidateId || candidateId);
    const candidateEmail = registrationData.email;
    const candidateName = `${registrationData.firstName} ${registrationData.lastName}`.trim();
    
    if (finalCandidateId) {
      try {
        console.log('� Creating screening task for candidate:', finalCandidateId);
        const screenTaskId = `TASK_SCREEN_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`;
        const needsSponsorship = /sponsorship/i.test(registrationData.rightToWork || '');
        await client.query(`
          INSERT INTO tasks (id, title, description, type, priority, status, contact_id, due_date, created_at)
          VALUES ($1, $2, $3, 'candidate_screening', 'high', 'pending', $4, CURRENT_TIMESTAMP + INTERVAL '4 hours', CURRENT_TIMESTAMP)
        `, [
          screenTaskId,
          `${needsSponsorship ? '[NEEDS SPONSORSHIP] ' : ''}Screen New Candidate — ${candidateName}`,
          `${candidateName} just completed ${isPerm ? 'permanent' : 'Part 1'} registration. Review their CV, call them, and decide:\n• Suitable for: ${isPerm ? 'Perm / Not suitable' : 'Temp / Perm / Both / Not suitable'}\n• Disposition: Approve / Needs info / Reject\n\nEmail: ${candidateEmail || 'N/A'}\nPhone: ${registrationData.phone || 'N/A'}${registrationData.rightToWork ? `\nRight to work: ${registrationData.rightToWork}` : ''}${needsSponsorship ? '\nThis candidate declared they need visa sponsorship — likely a reject on the perm desk.' : ''}${isPerm && registrationData.expectedSalary ? `\nExpected salary: ${registrationData.expectedSalary}` : ''}${isPerm && registrationData.noticePeriod ? `\nNotice period: ${registrationData.noticePeriod}` : ''}`,
          finalCandidateId
        ]);
        
        // Log activity
        const screenActivityId = `ACT_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`;
        await client.query(`
          INSERT INTO activities (
            id, subject_type, subject_id, type, summary, details, created_at
          ) VALUES ($1, 'candidate', $2, 'screening_task_created', 'Screening task created — pending consultant review before Part 2', $3, CURRENT_TIMESTAMP)
        `, [
          screenActivityId,
          finalCandidateId,
          JSON.stringify({ task_id: screenTaskId, candidate_name: candidateName, created_at: new Date().toISOString() })
        ]);
        
        // Send notification to consultants
        try {
          const railwayUrl = process.env.RAILWAY_BACKEND_URL || 'https://damedesk-production.up.railway.app';
          await fetch(`${railwayUrl}/notifications/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'new_registration_screen',
              title: `New ${isPerm ? 'Perm ' : ''}Registration — ${candidateName}`,
              message: isPerm
                ? `${candidateName} completed a permanent registration. Screen and add to the perm pipeline.`
                : `${candidateName} completed Part 1. Please screen and approve before Part 2 is sent.`,
              icon: 'person-add-outline',
              color: '#3B82F6',
              linkType: 'contact',
              linkId: finalCandidateId,
            }),
          });
        } catch (notifErr) {
          console.warn('⚠️ Notification send failed (non-critical):', notifErr.message);
        }
        
        console.log('✅ Screening task created:', screenTaskId);
      } catch (taskError) {
        console.warn('⚠️ Failed to create screening task:', taskError.message);
        // Non-critical — don't fail the registration
      }
    }

    await client.end();
    console.log('✅ Successfully saved to database');
    
  } catch (error) {
    console.error('❌ Database error:', error);
    await client.end();
    throw error;
  }
}

// Auto-send Part 2 registration invitation email after Part 1 completion
async function sendPart2InvitationEmail(email, name, candidateId) {
  const nodemailer = require('nodemailer');
  
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('⚠️ SMTP credentials not configured — skipping Part 2 invitation email');
    
    // Fallback: try Railway backend notification endpoint
    try {
      const railwayUrl = process.env.RAILWAY_BACKEND_URL || 'https://damedesk-production.up.railway.app';
      await fetch(`${railwayUrl}/notifications/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'part2_invitation_needed',
          title: 'Part 2 Invitation Needed',
          message: `${name} completed Part 1 — please send Part 2 link manually (no SMTP configured)`,
          icon: 'mail-outline',
          color: '#F59E0B',
          linkType: 'contact',
          linkId: candidateId,
        }),
      });
    } catch (notifErr) {
      console.warn('⚠️ Failed to send fallback notification:', notifErr.message);
    }
    return;
  }
  
  const part2Link = `https://www.damerecruitment.co.uk/part2registration?id=${candidateId}`;
  const firstName = name.split(' ')[0] || 'there';
  
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.office365.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  
  await transporter.sendMail({
    from: `"Dame Recruitment" <${process.env.SMTP_USER}>`,
    to: email,
    subject: 'Almost There! Complete Your Registration - Dame Recruitment',
    html: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="font-family:Arial,sans-serif;line-height:1.6;color:#333;margin:0;padding:0;">
  <div style="max-width:600px;margin:0 auto;padding:20px;">
    <div style="background-color:#dc2626;color:white;padding:20px;text-align:center;border-radius:8px 8px 0 0;">
      <h1 style="margin:0;">Dame Recruitment</h1>
      <p style="margin:5px 0 0;">Complete Your Registration</p>
    </div>
    <div style="padding:30px 20px;background:#f9f9f9;border-radius:0 0 8px 8px;">
      <h3>Hi ${firstName},</h3>
      <p>Thank you for completing Part 1 of your registration! You're almost work-ready.</p>
      <div style="background:#fef2f2;border-left:4px solid #dc2626;padding:15px;margin:20px 0;">
        <strong>Next Step:</strong> Complete Part 2 to become eligible for work assignments.
      </div>
      <p>Part 2 takes just <strong>5-10 minutes</strong> and covers:</p>
      <ul>
        <li>Bank details for payment</li>
        <li>National Insurance number</li>
        <li>Right to work verification</li>
        <li>Emergency contact</li>
        <li>Contract signature</li>
      </ul>
      <p style="text-align:center;margin:25px 0;">
        <a href="${part2Link}" style="display:inline-block;background:#dc2626;color:white;padding:14px 32px;text-decoration:none;border-radius:6px;font-weight:bold;font-size:16px;">Complete Part 2 Now</a>
      </p>
      <p>Once completed, we can start placing you immediately.</p>
      <p>Questions? Call us on <strong>0330 043 5011</strong> or email <strong>hello@damerecruitment.co.uk</strong></p>
    </div>
    <div style="text-align:center;padding:15px;font-size:12px;color:#666;">
      <p>Dame Recruitment Ltd | Innovation House, Nottingham Business Park, NG8 6PY</p>
    </div>
  </div>
</body>
</html>`,
    text: `Hi ${firstName},\n\nThank you for completing Part 1 of your registration!\n\nPlease complete Part 2 to become work-ready: ${part2Link}\n\nThis takes 5-10 minutes and covers bank details, NI number, right to work, emergency contact, and contract.\n\nQuestions? Call 0330 043 5011\n\nDame Recruitment Team`,
  });
}

// Fallback: Send email notification
async function sendEmailNotification(registrationData) {
  // You can integrate with services like:
  // - SendGrid
  // - Mailgun  
  // - Netlify Forms
  // - Zapier webhook
  
  console.log('📧 Would send email notification for registration:', registrationData.id);
  
  // Example: Post to Zapier webhook
  const ZAPIER_WEBHOOK = process.env.ZAPIER_WEBHOOK_URL;
  if (ZAPIER_WEBHOOK) {
    try {
      await fetch(ZAPIER_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registrationData)
      });
    } catch (error) {
      console.warn('Zapier webhook failed:', error.message);
    }
  }
}

// Parse CV file to extract text
async function parseCVFile(buffer, mimeType, fileName) {
  console.log('🔍 Parsing CV:', fileName, mimeType);
  
  try {
    let extractedText = '';
    
    // Parse PDF files
    if (mimeType === 'application/pdf' || fileName.toLowerCase().endsWith('.pdf')) {
      const pdfParse = require('pdf-parse');
      const data = await pdfParse(buffer);
      extractedText = data.text;
      console.log('📄 PDF parsed:', data.numpages, 'pages');
    }
    // Parse Word documents (.docx)
    else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || fileName.toLowerCase().endsWith('.docx')) {
      const mammoth = require('mammoth');
      const result = await mammoth.extractRawText({ buffer: buffer });
      extractedText = result.value;
      console.log('📄 DOCX parsed');
    }
    // Parse old Word documents (.doc)
    else if (mimeType === 'application/msword' || fileName.toLowerCase().endsWith('.doc')) {
      console.log('⚠️ .doc files require special parsing - extracting as text');
      // .doc files are binary and harder to parse - would need textract or similar
      extractedText = 'DOC file uploaded - text extraction not available for .doc format. Please use .docx or PDF.';
    }
    else {
      console.log('⚠️ Unsupported file type for parsing:', mimeType);
      extractedText = 'File uploaded - text extraction not available for this file type.';
    }
    
    // Clean up text
    extractedText = extractedText.trim();
    const wordCount = extractedText.split(/\s+/).length;
    
    return {
      text: extractedText,
      wordCount: wordCount,
      success: true
    };
  } catch (error) {
    console.error('❌ CV parsing error:', error);
    throw error;
  }
}

// Use AI to extract structured data from CV text
async function parseWithAI(cvText) {
  const OpenAI = require('openai');
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });

  console.log('🤖 Calling OpenAI to extract structured data...');
  
  const prompt = `Extract the following information from this CV/resume. Return ONLY valid JSON with no markdown formatting or code blocks.

CV Text:
${cvText.substring(0, 15000)}

Return JSON in this exact format:
{
  "name": "Full name",
  "email": "Email address",
  "phone": "Phone number",
  "location": "City/area",
  "postcode": "Postcode if available",
  "skills": "Comma-separated list of key skills",
  "experience_level": "Entry/Mid/Senior",
  "years_of_experience": "Number of years as integer",
  "industries": "Comma-separated industries worked in",
  "job_types": "Comma-separated job types (e.g. Warehouse, Manufacturing, Logistics)",
  "hourly_rate": "Expected hourly rate as number or null",
  "expected_annual_salary": "Expected salary as number or null",
  "notice_period_days": "Notice period in days as integer or null",
  "experience_summary": "Brief 2-3 sentence summary of experience",
  "education": "Highest qualification",
  "key_achievements": "Top 3-5 achievements as array",
  "employmentHistory": "Array of previous jobs with company, position, startDate, endDate, description"
}

Use "N/A" for missing text fields, null for missing numbers, and empty array for missing arrays.`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a CV parsing assistant. Extract structured data from CVs and return valid JSON only, with no markdown formatting.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 1000
    });

    const responseText = completion.choices[0].message.content.trim();
    console.log('🤖 OpenAI response:', responseText.substring(0, 200) + '...');
    
    // Remove markdown code blocks if present
    let jsonText = responseText;
    if (jsonText.startsWith('```json')) {
      jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    } else if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/```\n?/g, '');
    }
    
    const parsedData = JSON.parse(jsonText);
    console.log('✅ AI parsing successful:', Object.keys(parsedData));
    
    return parsedData;
  } catch (error) {
    console.error('❌ AI parsing failed:', error);
    throw error;
  }
}
