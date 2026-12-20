'use client';

import { useEffect, useState } from 'react';
import { ChevronRight, ChevronLeft, Upload, Plus, Trash2, MapPin, Briefcase, GraduationCap, Target, Clock, Home, CheckCircle, XCircle } from 'lucide-react';
import { PageBanner } from '@/components/PageBanner';

interface EmploymentHistory {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  current: boolean;
  responsibilities: string;
  achievements: string;
  salary: string;
  reasonForLeaving: string;
  referenceContact: string;
  referencePhone: string;
  referenceEmail: string;
}

interface Education {
  id: string;
  institution: string;
  qualification: string;
  subject: string;
  grade: string;
  startDate: string;
  endDate: string;
}

interface ProfessionalQualification {
  id: string;
  name: string;
  issuingBody: string;
  dateObtained: string;
  expiryDate: string;
  certificateNumber: string;
}

export default function PermanentCandidateRegistration() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // DameDesk magic link: signed token (preferred) or legacy ?id=
    token: '',
    candidateId: '',
    // Permission to represent / put forward to employers
    rightToRepresent: false,

    // Personal Information
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    rightToWork: '',
    address: '',
    postcode: '',
    linkedinProfile: '',
    
    // Career Objectives
    careerObjective: '',
    currentSalary: '',
    expectedSalary: '',
    salaryNegotiable: false,
    careerGoals: '',
    motivations: '',
    
    // Job Preferences
    preferredJobTypes: [] as string[],
    preferredIndustries: [] as string[],
    preferredLocations: [] as string[],
    willingToRelocate: false,
    maxCommuteDistance: '',
    remoteWorkPreference: '',
    
    // Availability
    noticePeriod: '',
    availableStartDate: '',
    interviewAvailability: '',
    
    // Employment History
    employmentHistory: [] as EmploymentHistory[],
    
    // Education
    education: [] as Education[],
    
    // Professional Qualifications
    professionalQualifications: [] as ProfessionalQualification[],
    
    // Additional Information
    keySkills: [] as string[],
    languages: [] as string[],
    drivingLicense: false,
    ownVehicle: false,
    additionalInfo: ''
  });

  const [cvFile, setCvFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');
  const [linkStatus, setLinkStatus] = useState<'none' | 'loading' | 'loaded' | 'invalid'>('none');

  // Links sent from DameDesk carry ?token= (or a legacy ?id=): pre-fill the
  // candidate's details and update their existing record on submit.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token') || '';
    const id = params.get('id') || '';
    if (!token && !id) return;
    setLinkStatus('loading');
    const query = token ? `token=${encodeURIComponent(token)}` : `id=${encodeURIComponent(id)}`;
    fetch(`/.netlify/functions/get-candidate?${query}`, {
      headers: { 'X-API-Key': process.env.NEXT_PUBLIC_WEBSITE_API_KEY || '' }
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        const c = await res.json();
        const [firstName, ...rest] = String(c.name || '').trim().split(/\s+/);
        setFormData(prev => ({
          ...prev,
          token,
          candidateId: c.id || id,
          firstName: prev.firstName || firstName || '',
          lastName: prev.lastName || rest.join(' '),
          email: prev.email || c.email || '',
          phone: prev.phone || c.phone || '',
          postcode: prev.postcode || c.postcode || '',
          address: prev.address || c.address || '',
          rightToRepresent: String(c.right_to_represent || '').toLowerCase() === 'granted'
        }));
        setLinkStatus('loaded');
      })
      .catch(() => setLinkStatus('invalid'));
  }, []);

  const jobTypes = [
    'Full-time Permanent', 'Part-time Permanent', 'Contract (6+ months)',
    'Senior Management', 'Middle Management', 'Specialist/Technical',
    'Graduate/Entry Level', 'Consultant', 'Director Level'
  ];

  const industries = [
    'Manufacturing', 'Engineering', 'Construction', 'Logistics',
    'Healthcare', 'Finance', 'Technology', 'Education', 'Retail',
    'Hospitality', 'Automotive', 'Aerospace', 'Pharmaceuticals'
  ];

  const remoteOptions = [
    'Office-based only', 'Hybrid (2-3 days office)', 'Hybrid (1-2 days office)',
    'Mostly remote', 'Fully remote', 'Flexible arrangement'
  ];

  const rightToWorkOptions = [
    'British or Irish citizen',
    'Settled or pre-settled status (EUSS)',
    'Indefinite leave to remain',
    'Work visa - no sponsorship needed',
    'Will need visa sponsorship'
  ];

  const noticePeriods = [
    'Immediately available', '1 week', '2 weeks', '1 month',
    '2 months', '3 months', '6 months', 'Other'
  ];

  const stepTitles = [
    'Personal',
    'Career',
    'Preferences',
    'Availability',
    'Experience',
    'Education',
    'Review'
  ];

  const addEmploymentHistory = () => {
    const newEntry: EmploymentHistory = {
      id: Date.now().toString(),
      company: '',
      position: '',
      startDate: '',
      endDate: '',
      current: false,
      responsibilities: '',
      achievements: '',
      salary: '',
      reasonForLeaving: '',
      referenceContact: '',
      referencePhone: '',
      referenceEmail: ''
    };
    setFormData(prev => ({
      ...prev,
      employmentHistory: [...prev.employmentHistory, newEntry]
    }));
  };

  const updateEmploymentHistory = (id: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      employmentHistory: prev.employmentHistory.map(entry =>
        entry.id === id ? { ...entry, [field]: value } : entry
      )
    }));
  };

  const removeEmploymentHistory = (id: string) => {
    setFormData(prev => ({
      ...prev,
      employmentHistory: prev.employmentHistory.filter(entry => entry.id !== id)
    }));
  };

  const addEducation = () => {
    const newEntry: Education = {
      id: Date.now().toString(),
      institution: '',
      qualification: '',
      subject: '',
      grade: '',
      startDate: '',
      endDate: ''
    };
    setFormData(prev => ({
      ...prev,
      education: [...prev.education, newEntry]
    }));
  };

  const updateEducation = (id: string, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      education: prev.education.map(entry =>
        entry.id === id ? { ...entry, [field]: value } : entry
      )
    }));
  };

  const removeEducation = (id: string) => {
    setFormData(prev => ({
      ...prev,
      education: prev.education.filter(entry => entry.id !== id)
    }));
  };

  const addProfessionalQualification = () => {
    const newEntry: ProfessionalQualification = {
      id: Date.now().toString(),
      name: '',
      issuingBody: '',
      dateObtained: '',
      expiryDate: '',
      certificateNumber: ''
    };
    setFormData(prev => ({
      ...prev,
      professionalQualifications: [...prev.professionalQualifications, newEntry]
    }));
  };

  const updateProfessionalQualification = (id: string, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      professionalQualifications: prev.professionalQualifications.map(entry =>
        entry.id === id ? { ...entry, [field]: value } : entry
      )
    }));
  };

  const removeProfessionalQualification = (id: string) => {
    setFormData(prev => ({
      ...prev,
      professionalQualifications: prev.professionalQualifications.filter(entry => entry.id !== id)
    }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitStatus('idle');
    setSubmitMessage('');
    
    try {
      console.log('🚀 Starting permanent registration submission...');
      const submitData = new FormData();
      
      // Add all form data
      Object.entries(formData).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          submitData.append(key, JSON.stringify(value));
        } else {
          submitData.append(key, value.toString());
        }
      });
      
      // Add CV file if uploaded
      if (cvFile) {
        submitData.append('cv', cvFile);
      }
      
      submitData.append('registrationType', 'permanent');
      
      console.log('📤 Submitting to /.netlify/functions/candidate-registration...');
      
      const response = await fetch('/.netlify/functions/candidate-registration', {
        method: 'POST',
        headers: {
          'X-API-Key': process.env.NEXT_PUBLIC_DAMEDESK_API_KEY || 'dame-api-key-2024'
        },
        body: submitData
      });
      
      console.log('📥 Response status:', response.status);
      
      if (response.ok) {
        const result = await response.json();
        console.log('✅ Registration successful:', result);
        setSubmitStatus('success');
        setSubmitMessage('Registration submitted successfully. We will be in touch within 24 hours.');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const errorText = await response.text();
        console.error('❌ Registration failed:', response.status, errorText);
        throw new Error(`Registration failed: ${response.status} ${errorText}`);
      }
    } catch (error) {
      console.error('💥 Registration error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setSubmitStatus('error');
      setSubmitMessage(`Registration failed: ${errorMessage}. Please try again.`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-heading font-bold text-charcoal mb-2">Personal Information</h2>
        <p className="text-charcoal/60 font-body">Let&apos;s start with your basic details</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-body font-medium text-charcoal mb-2">
            First Name *
          </label>
          <input
            type="text"
            required
            value={formData.firstName}
            onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
            className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
          />
        </div>
        
        <div>
          <label className="block text-sm font-body font-medium text-charcoal mb-2">
            Last Name *
          </label>
          <input
            type="text"
            required
            value={formData.lastName}
            onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
            className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
          />
        </div>
        
        <div>
          <label className="block text-sm font-body font-medium text-charcoal mb-2">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
            className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
          />
        </div>
        
        <div>
          <label className="block text-sm font-body font-medium text-charcoal mb-2">
            Phone Number *
          </label>
          <input
            type="tel"
            required
            value={formData.phone}
            onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
            className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
          />
        </div>
        
        <div>
          <label className="block text-sm font-body font-medium text-charcoal mb-2">
            Date of Birth
          </label>
          <input
            type="date"
            value={formData.dateOfBirth}
            onChange={(e) => setFormData(prev => ({ ...prev, dateOfBirth: e.target.value }))}
            className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
          />
        </div>
        
        <div>
          <label className="block text-sm font-body font-medium text-charcoal mb-2">
            LinkedIn Profile
          </label>
          <input
            type="url"
            value={formData.linkedinProfile}
            onChange={(e) => setFormData(prev => ({ ...prev, linkedinProfile: e.target.value }))}
            placeholder="https://linkedin.com/in/yourprofile"
            className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
          />
        </div>

        <div>
          <label className="block text-sm font-body font-medium text-charcoal mb-2">
            Right to Work *
          </label>
          <select
            required
            value={formData.rightToWork}
            onChange={(e) => setFormData(prev => ({ ...prev, rightToWork: e.target.value }))}
            className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
          >
            <option value="">Select right to work status</option>
            {rightToWorkOptions.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-body font-medium text-charcoal mb-2">
          Address *
        </label>
        <input
          type="text"
          required
          value={formData.address}
          onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
          className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
        />
      </div>
      
      <div className="md:w-1/2">
        <label className="block text-sm font-body font-medium text-charcoal mb-2">
          Postcode *
        </label>
        <input
          type="text"
          required
          value={formData.postcode}
          onChange={(e) => setFormData(prev => ({ ...prev, postcode: e.target.value }))}
          className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
        />
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <Target className="mx-auto h-12 w-12 text-accent-teal mb-4" />
        <h2 className="text-2xl font-heading font-bold text-charcoal mb-2">Career Objectives</h2>
        <p className="text-charcoal/60 font-body">Tell us about your career goals and expectations</p>
      </div>
      
      <div>
        <label className="block text-sm font-body font-medium text-charcoal mb-2">
          Career Objective *
        </label>
        <textarea
          required
          rows={4}
          value={formData.careerObjective}
          onChange={(e) => setFormData(prev => ({ ...prev, careerObjective: e.target.value }))}
          placeholder="Describe your career objectives and what you're looking for in your next role..."
          className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-body font-medium text-charcoal mb-2">
            Current Salary (£)
          </label>
          <input
            type="number"
            value={formData.currentSalary}
            onChange={(e) => setFormData(prev => ({ ...prev, currentSalary: e.target.value }))}
            placeholder="45000"
            className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
          />
        </div>
        
        <div>
          <label className="block text-sm font-body font-medium text-charcoal mb-2">
            Expected Salary (£) *
          </label>
          <input
            type="number"
            required
            value={formData.expectedSalary}
            onChange={(e) => setFormData(prev => ({ ...prev, expectedSalary: e.target.value }))}
            placeholder="50000"
            className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
          />
        </div>
      </div>
      
      <div className="flex items-center">
        <input
          type="checkbox"
          id="salaryNegotiable"
          checked={formData.salaryNegotiable}
          onChange={(e) => setFormData(prev => ({ ...prev, salaryNegotiable: e.target.checked }))}
          className="h-4 w-4 text-primary-red focus:ring-primary-red border-neutral-light rounded"
        />
        <label htmlFor="salaryNegotiable" className="ml-2 text-sm font-body text-charcoal/80">
          Salary is negotiable
        </label>
      </div>
      
      <div>
        <label className="block text-sm font-body font-medium text-charcoal mb-2">
          Long-term Career Goals
        </label>
        <textarea
          rows={3}
          value={formData.careerGoals}
          onChange={(e) => setFormData(prev => ({ ...prev, careerGoals: e.target.value }))}
          placeholder="Where do you see yourself in 3-5 years?"
          className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
        />
      </div>
      
      <div>
        <label className="block text-sm font-body font-medium text-charcoal mb-2">
          What motivates you in your career?
        </label>
        <textarea
          rows={3}
          value={formData.motivations}
          onChange={(e) => setFormData(prev => ({ ...prev, motivations: e.target.value }))}
          placeholder="Professional development, challenging projects, team leadership, etc."
          className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
        />
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <Briefcase className="mx-auto h-12 w-12 text-accent-teal mb-4" />
        <h2 className="text-2xl font-heading font-bold text-charcoal mb-2">Job Preferences</h2>
        <p className="text-charcoal/60 font-body">What type of roles are you looking for?</p>
      </div>
      
      <div>
        <label className="block text-sm font-body font-medium text-charcoal mb-3">
          Preferred Job Types *
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {jobTypes.map((type) => (
            <label key={type} className="flex items-center">
              <input
                type="checkbox"
                checked={formData.preferredJobTypes.includes(type)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setFormData(prev => ({
                      ...prev,
                      preferredJobTypes: [...prev.preferredJobTypes, type]
                    }));
                  } else {
                    setFormData(prev => ({
                      ...prev,
                      preferredJobTypes: prev.preferredJobTypes.filter(t => t !== type)
                    }));
                  }
                }}
                className="h-4 w-4 text-primary-red focus:ring-primary-red border-neutral-light rounded"
              />
              <span className="ml-2 text-sm font-body text-charcoal/80">{type}</span>
            </label>
          ))}
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-body font-medium text-charcoal mb-3">
          Preferred Industries *
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {industries.map((industry) => (
            <label key={industry} className="flex items-center">
              <input
                type="checkbox"
                checked={formData.preferredIndustries.includes(industry)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setFormData(prev => ({
                      ...prev,
                      preferredIndustries: [...prev.preferredIndustries, industry]
                    }));
                  } else {
                    setFormData(prev => ({
                      ...prev,
                      preferredIndustries: prev.preferredIndustries.filter(i => i !== industry)
                    }));
                  }
                }}
                className="h-4 w-4 text-primary-red focus:ring-primary-red border-neutral-light rounded"
              />
              <span className="ml-2 text-sm font-body text-charcoal/80">{industry}</span>
            </label>
          ))}
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-body font-medium text-charcoal mb-2">
          Remote Work Preference
        </label>
        <select
          value={formData.remoteWorkPreference}
          onChange={(e) => setFormData(prev => ({ ...prev, remoteWorkPreference: e.target.value }))}
          className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
        >
          <option value="">Select preference</option>
          {remoteOptions.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-body font-medium text-charcoal mb-2">
            Maximum Commute Distance (miles)
          </label>
          <input
            type="number"
            value={formData.maxCommuteDistance}
            onChange={(e) => setFormData(prev => ({ ...prev, maxCommuteDistance: e.target.value }))}
            placeholder="25"
            className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
          />
        </div>
        
        <div className="flex items-center pt-8">
          <input
            type="checkbox"
            id="willingToRelocate"
            checked={formData.willingToRelocate}
            onChange={(e) => setFormData(prev => ({ ...prev, willingToRelocate: e.target.checked }))}
            className="h-4 w-4 text-primary-red focus:ring-primary-red border-neutral-light rounded"
          />
          <label htmlFor="willingToRelocate" className="ml-2 text-sm font-body text-charcoal/80">
            Willing to relocate for the right opportunity
          </label>
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <Clock className="mx-auto h-12 w-12 text-accent-teal mb-4" />
        <h2 className="text-2xl font-heading font-bold text-charcoal mb-2">Availability</h2>
        <p className="text-charcoal/60 font-body">When can you start and interview?</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-body font-medium text-charcoal mb-2">
            Notice Period *
          </label>
          <select
            required
            value={formData.noticePeriod}
            onChange={(e) => setFormData(prev => ({ ...prev, noticePeriod: e.target.value }))}
            className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
          >
            <option value="">Select notice period</option>
            {noticePeriods.map((period) => (
              <option key={period} value={period}>{period}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-body font-medium text-charcoal mb-2">
            Available Start Date
          </label>
          <input
            type="date"
            value={formData.availableStartDate}
            onChange={(e) => setFormData(prev => ({ ...prev, availableStartDate: e.target.value }))}
            className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
          />
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-body font-medium text-charcoal mb-2">
          Interview Availability
        </label>
        <textarea
          rows={3}
          value={formData.interviewAvailability}
          onChange={(e) => setFormData(prev => ({ ...prev, interviewAvailability: e.target.value }))}
          placeholder="e.g., Weekdays after 5pm, weekends, flexible during notice period..."
          className="w-full px-4 py-3 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
        />
      </div>
    </div>
  );

  const renderStep5 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <Briefcase className="mx-auto h-12 w-12 text-accent-teal mb-4" />
        <h2 className="text-2xl font-heading font-bold text-charcoal mb-2">Employment History</h2>
        <p className="text-charcoal/60 font-body">Tell us about your work experience and references</p>
      </div>
      
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-heading font-semibold text-charcoal">Work Experience</h3>
        <button
          type="button"
          onClick={addEmploymentHistory}
          className="flex items-center px-4 py-2 bg-accent-teal text-white rounded-lg font-body text-sm hover:bg-accent-teal/90 transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Position
        </button>
      </div>
      
      {formData.employmentHistory.length === 0 && (
        <div className="text-center py-8 text-charcoal/50 font-body">
          <Briefcase className="mx-auto h-12 w-12 text-charcoal/20 mb-4" />
          <p>No employment history added yet. Click &quot;Add Position&quot; to get started.</p>
        </div>
      )}
      
      {formData.employmentHistory.map((job, index) => (
        <div key={job.id} className="border border-neutral-light rounded-lg p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-lg font-heading font-medium text-charcoal">Position {index + 1}</h4>
            <button
              type="button"
              onClick={() => removeEmploymentHistory(job.id)}
              className="text-red-600 hover:text-red-800"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-body font-medium text-charcoal mb-2">Company *</label>
              <input
                type="text"
                required
                value={job.company}
                onChange={(e) => updateEmploymentHistory(job.id, 'company', e.target.value)}
                className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
              />
            </div>
            
            <div>
              <label className="block text-sm font-body font-medium text-charcoal mb-2">Position *</label>
              <input
                type="text"
                required
                value={job.position}
                onChange={(e) => updateEmploymentHistory(job.id, 'position', e.target.value)}
                className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
              />
            </div>
            
            <div>
              <label className="block text-sm font-body font-medium text-charcoal mb-2">Start Date *</label>
              <input
                type="date"
                required
                value={job.startDate}
                onChange={(e) => updateEmploymentHistory(job.id, 'startDate', e.target.value)}
                className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
              />
            </div>
            
            <div>
              <label className="block text-sm font-body font-medium text-charcoal mb-2">End Date</label>
              <input
                type="date"
                value={job.endDate}
                onChange={(e) => updateEmploymentHistory(job.id, 'endDate', e.target.value)}
                disabled={job.current}
                className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body disabled:bg-neutral-light/50"
              />
            </div>
          </div>
          
          <div className="flex items-center">
            <input
              type="checkbox"
              id={`current-${job.id}`}
              checked={job.current}
              onChange={(e) => updateEmploymentHistory(job.id, 'current', e.target.checked)}
              className="h-4 w-4 text-primary-red focus:ring-primary-red border-neutral-light rounded"
            />
            <label htmlFor={`current-${job.id}`} className="ml-2 text-sm font-body text-charcoal/80">
              This is my current position
            </label>
          </div>
          
          <div>
            <label className="block text-sm font-body font-medium text-charcoal mb-2">Key Responsibilities</label>
            <textarea
              rows={3}
              value={job.responsibilities}
              onChange={(e) => updateEmploymentHistory(job.id, 'responsibilities', e.target.value)}
              className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
            />
          </div>
          
          <div>
            <label className="block text-sm font-body font-medium text-charcoal mb-2">Key Achievements</label>
            <textarea
              rows={2}
              value={job.achievements}
              onChange={(e) => updateEmploymentHistory(job.id, 'achievements', e.target.value)}
              className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-body font-medium text-charcoal mb-2">Salary (£)</label>
              <input
                type="text"
                value={job.salary}
                onChange={(e) => updateEmploymentHistory(job.id, 'salary', e.target.value)}
                placeholder="45000"
                className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
              />
            </div>
            
            <div>
              <label className="block text-sm font-body font-medium text-charcoal mb-2">Reason for Leaving</label>
              <input
                type="text"
                value={job.reasonForLeaving}
                onChange={(e) => updateEmploymentHistory(job.id, 'reasonForLeaving', e.target.value)}
                className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
              />
            </div>
          </div>
          
          <div className="border-t pt-4">
            <h5 className="font-heading font-medium text-charcoal mb-3">Reference Contact</h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-body font-medium text-charcoal mb-2">Contact Name</label>
                <input
                  type="text"
                  value={job.referenceContact}
                  onChange={(e) => updateEmploymentHistory(job.id, 'referenceContact', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
                />
              </div>
              
              <div>
                <label className="block text-sm font-body font-medium text-charcoal mb-2">Phone</label>
                <input
                  type="tel"
                  value={job.referencePhone}
                  onChange={(e) => updateEmploymentHistory(job.id, 'referencePhone', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
                />
              </div>
              
              <div>
                <label className="block text-sm font-body font-medium text-charcoal mb-2">Email</label>
                <input
                  type="email"
                  value={job.referenceEmail}
                  onChange={(e) => updateEmploymentHistory(job.id, 'referenceEmail', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
                />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderStep6 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <GraduationCap className="mx-auto h-12 w-12 text-accent-teal mb-4" />
        <h2 className="text-2xl font-heading font-bold text-charcoal mb-2">Education & Qualifications</h2>
        <p className="text-charcoal/60 font-body">Tell us about your educational background and certifications</p>
      </div>
      
      {/* Education Section */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-heading font-semibold text-charcoal">Education</h3>
          <button
            type="button"
            onClick={addEducation}
            className="flex items-center px-4 py-2 bg-accent-teal text-white rounded-lg font-body text-sm hover:bg-accent-teal/90 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Education
          </button>
        </div>
        
        {formData.education.map((edu, index) => (
          <div key={edu.id} className="border border-neutral-light rounded-lg p-4 mb-4">
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-heading font-medium text-charcoal">Education {index + 1}</h4>
              <button
                type="button"
                onClick={() => removeEducation(edu.id)}
                className="text-red-600 hover:text-red-800"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-body font-medium text-charcoal mb-2">Institution</label>
                <input
                  type="text"
                  value={edu.institution}
                  onChange={(e) => updateEducation(edu.id, 'institution', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
                />
              </div>
              
              <div>
                <label className="block text-sm font-body font-medium text-charcoal mb-2">Qualification</label>
                <input
                  type="text"
                  value={edu.qualification}
                  onChange={(e) => updateEducation(edu.id, 'qualification', e.target.value)}
                  placeholder="e.g., Bachelor's Degree, A-Levels"
                  className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
                />
              </div>
              
              <div>
                <label className="block text-sm font-body font-medium text-charcoal mb-2">Subject</label>
                <input
                  type="text"
                  value={edu.subject}
                  onChange={(e) => updateEducation(edu.id, 'subject', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
                />
              </div>
              
              <div>
                <label className="block text-sm font-body font-medium text-charcoal mb-2">Grade</label>
                <input
                  type="text"
                  value={edu.grade}
                  onChange={(e) => updateEducation(edu.id, 'grade', e.target.value)}
                  placeholder="e.g., 2:1, A*AA"
                  className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
                />
              </div>
              
              <div>
                <label className="block text-sm font-body font-medium text-charcoal mb-2">Start Date</label>
                <input
                  type="date"
                  value={edu.startDate}
                  onChange={(e) => updateEducation(edu.id, 'startDate', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
                />
              </div>
              
              <div>
                <label className="block text-sm font-body font-medium text-charcoal mb-2">End Date</label>
                <input
                  type="date"
                  value={edu.endDate}
                  onChange={(e) => updateEducation(edu.id, 'endDate', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Professional Qualifications Section */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-heading font-semibold text-charcoal">Professional Qualifications</h3>
          <button
            type="button"
            onClick={addProfessionalQualification}
            className="flex items-center px-4 py-2 bg-accent-teal text-white rounded-lg font-body text-sm hover:bg-accent-teal/90 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Qualification
          </button>
        </div>
        
        {formData.professionalQualifications.map((qual, index) => (
          <div key={qual.id} className="border border-neutral-light rounded-lg p-4 mb-4">
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-heading font-medium text-charcoal">Qualification {index + 1}</h4>
              <button
                type="button"
                onClick={() => removeProfessionalQualification(qual.id)}
                className="text-red-600 hover:text-red-800"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-body font-medium text-charcoal mb-2">Qualification Name</label>
                <input
                  type="text"
                  value={qual.name}
                  onChange={(e) => updateProfessionalQualification(qual.id, 'name', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
                />
              </div>
              
              <div>
                <label className="block text-sm font-body font-medium text-charcoal mb-2">Issuing Body</label>
                <input
                  type="text"
                  value={qual.issuingBody}
                  onChange={(e) => updateProfessionalQualification(qual.id, 'issuingBody', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
                />
              </div>
              
              <div>
                <label className="block text-sm font-body font-medium text-charcoal mb-2">Date Obtained</label>
                <input
                  type="date"
                  value={qual.dateObtained}
                  onChange={(e) => updateProfessionalQualification(qual.id, 'dateObtained', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
                />
              </div>
              
              <div>
                <label className="block text-sm font-body font-medium text-charcoal mb-2">Expiry Date (if applicable)</label>
                <input
                  type="date"
                  value={qual.expiryDate}
                  onChange={(e) => updateProfessionalQualification(qual.id, 'expiryDate', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-body font-medium text-charcoal mb-2">Certificate Number</label>
                <input
                  type="text"
                  value={qual.certificateNumber}
                  onChange={(e) => updateProfessionalQualification(qual.id, 'certificateNumber', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-light rounded-lg focus:ring-2 focus:ring-primary-red/40 focus:border-primary-red font-body"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* CV Upload */}
      <div>
        <label className="block text-sm font-body font-medium text-charcoal mb-2">
          Upload CV (PDF, DOC, DOCX)
        </label>
        <div className="border-2 border-dashed border-neutral-light rounded-lg p-6 text-center">
          <Upload className="mx-auto h-12 w-12 text-charcoal/30 mb-4" />
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={(e) => setCvFile(e.target.files?.[0] || null)}
            className="hidden"
            id="cv-upload"
          />
          <label
            htmlFor="cv-upload"
            className="cursor-pointer text-primary-red hover:text-primary-red/80 font-body font-medium"
          >
            Click to upload your CV
          </label>
          {cvFile && (
            <p className="mt-2 text-sm text-charcoal/60 font-body">
              Selected: {cvFile.name}
            </p>
          )}
        </div>
      </div>
    </div>
  );

  const renderStep7 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <Home className="mx-auto h-12 w-12 text-accent-teal mb-4" />
        <h2 className="text-2xl font-heading font-bold text-charcoal mb-2">Review & Submit</h2>
        <p className="text-charcoal/60 font-body">Please review your information before submitting</p>
      </div>
      
      <div className="bg-neutral-light/30 rounded-lg p-6 space-y-4 border border-neutral-light">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-body font-semibold text-charcoal/70">Name:</span>
            <span className="ml-2 font-body text-charcoal">{formData.firstName} {formData.lastName}</span>
          </div>
          <div>
            <span className="font-body font-semibold text-charcoal/70">Email:</span>
            <span className="ml-2 font-body text-charcoal">{formData.email}</span>
          </div>
          <div>
            <span className="font-body font-semibold text-charcoal/70">Phone:</span>
            <span className="ml-2 font-body text-charcoal">{formData.phone}</span>
          </div>
          <div>
            <span className="font-body font-semibold text-charcoal/70">Expected Salary:</span>
            <span className="ml-2 font-body text-charcoal">£{formData.expectedSalary}</span>
          </div>
          <div>
            <span className="font-body font-semibold text-charcoal/70">Notice Period:</span>
            <span className="ml-2 font-body text-charcoal">{formData.noticePeriod}</span>
          </div>
          <div>
            <span className="font-body font-semibold text-charcoal/70">Employment History:</span>
            <span className="ml-2 font-body text-charcoal">{formData.employmentHistory.length} positions</span>
          </div>
        </div>
        
        {formData.preferredJobTypes.length > 0 && (
          <div>
            <span className="font-body font-semibold text-charcoal/70">Preferred Job Types:</span>
            <span className="ml-2 font-body text-charcoal">{formData.preferredJobTypes.join(', ')}</span>
          </div>
        )}
        
        {formData.preferredIndustries.length > 0 && (
          <div>
            <span className="font-body font-semibold text-charcoal/70">Preferred Industries:</span>
            <span className="ml-2 font-body text-charcoal">{formData.preferredIndustries.join(', ')}</span>
          </div>
        )}
        
        {cvFile && (
          <div>
            <span className="font-body font-semibold text-charcoal/70">CV:</span>
            <span className="ml-2 font-body text-charcoal">{cvFile.name}</span>
          </div>
        )}
      </div>
      
      <label htmlFor="rightToRepresent" className="flex items-start gap-3 bg-neutral-light/30 border border-neutral-light rounded-lg p-4 cursor-pointer">
        <input
          type="checkbox"
          id="rightToRepresent"
          checked={formData.rightToRepresent}
          onChange={(e) => setFormData(prev => ({ ...prev, rightToRepresent: e.target.checked }))}
          className="mt-1 h-4 w-4 rounded border-neutral-light text-primary-red focus:ring-primary-red"
        />
        <span className="font-body text-sm text-charcoal/80">
          <span className="font-medium text-charcoal">Permission to represent.</span> I authorise Dame Recruitment to represent me and to share my profile with potential employers for suitable permanent roles. I understand I can withdraw this permission at any time.
        </span>
      </label>

      <div className="bg-accent-teal/10 border border-accent-teal/20 rounded-lg p-4">
        <h3 className="font-heading font-semibold text-charcoal mb-2">What happens next?</h3>
        <ul className="text-sm font-body text-charcoal/70 space-y-1">
          <li>• We&apos;ll review your application within 24 hours</li>
          <li>• A consultant will contact you to discuss opportunities</li>
          <li>• We&apos;ll match you with suitable permanent positions</li>
          <li>• Interview preparation and career guidance provided</li>
        </ul>
      </div>
    </div>
  );

  return (
    <div>
      <PageBanner
        eyebrow="Permanent roles"
        title="Join our permanent talent network."
        subtitle="Tell us what you are looking for and we will match you with carefully selected permanent opportunities."
      />

      <div className="py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <p className="text-base md:text-lg text-[color:var(--dame-muted)]">
              This permanent registration is a little more detailed than the temporary form because it helps us understand your career goals, salary expectations, and ideal next move.
            </p>
          </div>

          {linkStatus === 'loaded' && submitStatus === 'idle' && (
            <div className="form-feedback form-feedback--success mb-8" role="status" aria-live="polite">
              <CheckCircle className="form-feedback__icon h-5 w-5" aria-hidden="true" />
              <div className="flex-1">
                <p className="font-medium text-[color:var(--dame-ink)]">We&apos;ve filled in the details we already have</p>
                <p className="text-sm text-[color:var(--dame-muted)] mt-0.5">Check them, add anything missing, and submit to update your registration.</p>
              </div>
            </div>
          )}

          {linkStatus === 'invalid' && submitStatus === 'idle' && (
            <div className="form-feedback form-feedback--error mb-8" role="alert" aria-live="polite">
              <XCircle className="form-feedback__icon h-5 w-5" aria-hidden="true" />
              <div className="flex-1">
                <p className="font-medium text-[color:var(--dame-ink)]">This link has expired</p>
                <p className="text-sm text-[color:var(--dame-muted)] mt-0.5">You can still register below, or ask your consultant for a new link.</p>
              </div>
            </div>
          )}

          {submitStatus === 'success' && (
            <div className="form-feedback form-feedback--success mb-8" role="alert" aria-live="polite">
              <CheckCircle className="form-feedback__icon h-5 w-5" aria-hidden="true" />
              <div className="flex-1">
                <p className="font-medium text-[color:var(--dame-ink)]">Registration submitted</p>
                <p className="text-sm text-[color:var(--dame-muted)] mt-0.5">
                  {submitMessage}
                </p>
              </div>
            </div>
          )}

          {submitStatus === 'error' && (
            <div className="form-feedback form-feedback--error mb-8" role="alert" aria-live="polite">
              <XCircle className="form-feedback__icon h-5 w-5" aria-hidden="true" />
              <div className="flex-1">
                <p className="font-medium text-[color:var(--dame-ink)]">We could not submit that yet</p>
                <p className="text-sm text-[color:var(--dame-muted)] mt-0.5">
                  {submitMessage}
                </p>
              </div>
            </div>
          )}

          {/* Progress */}
          <div className="mb-8 form-section py-4 md:py-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-[color:var(--dame-ink)]">
                <span className="dame-eyebrow mr-2">Step {currentStep}/7</span>
                {stepTitles[currentStep - 1]}
              </span>
              <span className="text-sm text-[color:var(--dame-muted)]">
                {Math.round((currentStep / 7) * 100)}% complete
              </span>
            </div>
            <div className="relative w-full h-1.5 rounded-full bg-[color:var(--dame-line)] overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 rounded-full transition-all duration-300"
                style={{ width: `${(currentStep / 7) * 100}%`, background: 'var(--dame-gradient)' }}
              />
            </div>
          </div>

          {/* Form Content */}
          <div className="form-section">
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
            {currentStep === 4 && renderStep4()}
            {currentStep === 5 && renderStep5()}
            {currentStep === 6 && renderStep6()}
            {currentStep === 7 && renderStep7()}

            {/* Navigation */}
            <div className="flex justify-between gap-3 mt-8 pt-6 border-t border-[color:var(--dame-line)]">
              <button
                type="button"
                onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                disabled={currentStep === 1}
                className="dame-button-secondary btn-lift disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Previous
              </button>
              
              {currentStep < 7 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep(Math.min(7, currentStep + 1))}
                className="dame-button-primary btn-lift"
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-2" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                className="dame-button-primary btn-lift disabled:opacity-50 disabled:cursor-wait"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Registration'}
                </button>
              )}
            </div>
          </div>
      </div>
    </div>
    </div>
  );
}
