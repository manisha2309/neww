
// import api, { type Application, type Job, type Interview } from './api';

// const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

// // ─── Transform localStorage → API format ─────────────────────────────────────
// function transformToApiFormat(localStorageApp: any): any {
//   // Resume text can live in several places depending on when it was set
//   const resumeText =
//     localStorageApp.resumeText ||
//     localStorageApp.resumeData?.extractedText ||
//     localStorageApp.llmAnalysis?.resumeData?.extractedText ||
//     null;

//   return {
//     jobId: localStorageApp.jobId || localStorageApp.id || 'default-job-id',
//     applicantName: localStorageApp.applicantName,
//     applicantEmail: localStorageApp.email,
//     phone: localStorageApp.phone || 'N/A',
//     resumeUrl: localStorageApp.resume || localStorageApp.resumeUrl || '',
//     linkedinUrl: localStorageApp.linkedin || null,
//     // TOP-LEVEL resumeText — backend reads this first
//     resumeText,
//     llmAnalysis: {
//       analysis: localStorageApp.aiAnalysis || null,
//       ragDetections: localStorageApp.ragDetections || null,
//       githubVerification: localStorageApp.githubVerification || null,
//       resumeData: localStorageApp.resumeData || null,
//       // Also nest it here as fallback
//       resumeText: resumeText || null,
//     },
//     score: localStorageApp.aiScore || null,
//     status: mapStatus(localStorageApp.status),
//     flag: mapFlag(localStorageApp),
//     warningMessage: localStorageApp.warningMessage || null,
//   };
// }

// // ─── Transform API format → localStorage format ───────────────────────────────
// function transformToLocalFormat(apiApp: Application): any {
//   const llmAnalysis = apiApp.llmAnalysis as any;
//   return {
//     id: apiApp.id,                          // ← Real PostgreSQL UUID — use this for withdraw
//     applicantName: apiApp.applicant?.name || '',
//     email: apiApp.applicant?.email || '',
//     phone: apiApp.applicant?.phone || '',
//     jobTitle: apiApp.job?.title || '',
//     jobId: apiApp.jobId,
//     resume: apiApp.applicant?.resumeUrl || '',
//     resumeUrl: apiApp.applicant?.resumeUrl || '',
//     linkedin: apiApp.applicant?.linkedinUrl || null,
//     skills: '',
//     experience: '',
//     education: '',
//     aiAnalysis: llmAnalysis?.analysis || null,
//     aiScore: apiApp.score || null,
//     status: mapStatusToLocal(apiApp.status as Application['status']),
//     appliedDate: apiApp.submittedAt,
//     aiAnalyzedDate: apiApp.updatedAt,
//     answers: apiApp.answers || [],
//     answerScore: llmAnalysis?.overallAnswerScore ?? null,
//     answerSummary: llmAnalysis?.answerSummary || null,
//     answerScores: llmAnalysis?.answerScores || null,
//     resumeData: llmAnalysis?.resumeData || null,
//     resumeText: (apiApp as any).resumeText || llmAnalysis?.resumeData?.extractedText || null,
//     ragDetections: llmAnalysis?.ragDetections || null,
//     githubVerification: llmAnalysis?.githubVerification || null,
//     warningMessage: apiApp.warningMessage || null,
//     // Pass through full llmAnalysis for admin view
//     llmAnalysis: llmAnalysis || null,
//   };
// }

// function mapStatus(localStatus: string): Application['status'] {
//   const statusMap: Record<string, Application['status']> = {
//     'New Application': 'SUBMITTED',
//     'Under Review': 'UNDER_REVIEW',
//     'Interview Scheduled': 'INTERVIEW_SCHEDULED',
//     'Interviewed': 'INTERVIEWED',
//     'Shortlisted': 'UNDER_REVIEW',
//     'Offer Extended': 'ACCEPTED',
//     'Hired': 'ONBOARDING',
//     'Rejected': 'REJECTED',
//   };
//   return statusMap[localStatus] || 'SUBMITTED';
// }

// function mapStatusToLocal(apiStatus: Application['status']): string {
//   const statusMap: Record<Application['status'], string> = {
//     'SUBMITTED': 'New Application',
//     'UNDER_REVIEW': 'Under Review',
//     'INTERVIEW_SCHEDULED': 'Interview Scheduled',
//     'INTERVIEWED': 'Interviewed',
//     'ACCEPTED': 'Offer Extended',
//     'REJECTED': 'Rejected',
//     'ONBOARDING': 'Hired',
//   };
//   return statusMap[apiStatus] || 'Under Review';
// }

// function mapFlag(localApp: any): Application['flag'] {
//   if (localApp.aiScore >= 8) return 'GREEN';
//   if (localApp.aiScore >= 6) return 'YELLOW';
//   if (localApp.aiScore > 0) return 'RED';
//   return 'PENDING';
// }

// export const storageService = {
//   // ─── Load applications — API first, localStorage fallback ─────────────────
//   async loadApplications(): Promise<any[]> {
//     try {
//       console.log('📡 Loading applications from PostgreSQL API...');
//       const apiApps = await api.applications.getAll();
//       const localApps = apiApps.map(transformToLocalFormat);
//       localStorage.setItem('applications', JSON.stringify(localApps));
//       console.log(`✅ Loaded ${apiApps.length} applications from PostgreSQL`);
//       return localApps;
//     } catch (error) {
//       console.warn('⚠️ API loading failed, falling back to localStorage:', error);
//       const saved = localStorage.getItem('applications');
//       return saved ? JSON.parse(saved) : [];
//     }
//   },

//   // ─── Save a new application to the API ───────────────────────────────────
//   // Throws { code: 'ALREADY_APPLIED' } on duplicate (409).
//   // Throws Error for other failures.
//   async saveApplication(app: any): Promise<any> {
//     const apiData = transformToApiFormat(app);

//     if (!apiData.jobId || apiData.jobId === 'default-job-id') {
//       throw new Error('Invalid jobId — cannot save application without a valid job');
//     }

//     console.log('📤 Submitting application to API...');
//     console.log(`📄 resumeText length in payload: ${apiData.resumeText ? apiData.resumeText.length : 'NULL'}`);

//     const response = await fetch(`${BACKEND}/api/applications`, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify(apiData),
//     });

//     if (response.status === 409) {
//       throw { code: 'ALREADY_APPLIED' };
//     }

//     if (!response.ok) {
//       const body = await response.json().catch(() => ({}));
//       throw new Error(body.message || `Server error ${response.status}`);
//     }

//     const saved = await response.json();
//     console.log('✅ Application saved to database with ID:', saved.id);
//     return saved;
//   },

//   // ─── Legacy bulk save — kept for compatibility ────────────────────────────
//   async saveApplications(applications: any[]): Promise<void> {
//     localStorage.setItem('applications', JSON.stringify(applications));
//   },

//   // ─── Withdraw (soft delete) an application by DB UUID ────────────────────
//   // IMPORTANT: applicationId must be the PostgreSQL UUID from the DB,
//   // not a localStorage numeric ID.
//   // Applications loaded via loadApplications() will have the correct UUID in `.id`.
//   async withdrawApplication(applicationId: string): Promise<void> {
//     if (!applicationId) {
//       throw new Error('Cannot withdraw: applicationId is missing');
//     }

//     const token = localStorage.getItem('token');
//     if (!token) {
//       throw new Error('Not authenticated — please log in again');
//     }

//     console.log(`🗑️ Withdrawing application: ${applicationId}`);

//     const response = await fetch(`${BACKEND}/api/applications/${applicationId}`, {
//       method: 'DELETE',
//       headers: {
//         'Authorization': `Bearer ${token}`,
//         'Content-Type': 'application/json',
//       },
//     });

//     // 204 = success (no content), also accept 200
//     if (response.status === 204 || response.status === 200) {
//       console.log(`✅ Application ${applicationId} withdrawn successfully`);
//       return;
//     }

//     if (!response.ok) {
//       const body = await response.json().catch(() => ({}));
//       throw new Error(body.message || `Failed to withdraw application: HTTP ${response.status}`);
//     }
//   },

//   // ─── Load jobs ────────────────────────────────────────────────────────────
//   async loadJobs(): Promise<any[]> {
//     try {
//       const apiJobs = await api.jobs.getAll();
//       const localJobs = apiJobs.map(job => ({
//         id: job.id,
//         jobTitle: job.title,
//         department: job.department,
//         location: job.location,
//         type: job.type,
//         description: job.fullDescription,
//         jobDescription: job.fullDescription,
//         shortDescription: job.shortDescription,
//         requiredSkills: job.requirements.skills?.join(', ') || '',
//         requirements: job.requirements,
//         ctc: job.ctcRange || '',
//         postedDate: job.createdAt,
//         isActive: job.isActive,
//       }));
//       localStorage.setItem('jobOpenings', JSON.stringify(localJobs));
//       return localJobs;
//     } catch (error) {
//       console.warn('Failed to load jobs from API, using localStorage:', error);
//       const saved = localStorage.getItem('jobOpenings');
//       return saved ? JSON.parse(saved) : [];
//     }
//   },

//   // ─── Load interviews ──────────────────────────────────────────────────────
//   async loadInterviews(): Promise<any[]> {
//     try {
//       const apiInterviews = await api.interviews.getAll();
//       const localInterviews = apiInterviews.map(interview => ({
//         id: interview.id,
//         candidateName: interview.application?.applicant?.name || '',
//         candidateEmail: interview.application?.applicant?.email || '',
//         jobTitle: interview.application?.job?.title || '',
//         date: interview.scheduledAt || '',
//         time: interview.scheduledAt ? new Date(interview.scheduledAt).toLocaleTimeString() : '',
//         interviewer: interview.interviewer?.name || '',
//         location: interview.meetingLink || 'TBD',
//         status: interview.status,
//         applicationId: interview.applicationId,
//       }));
//       localStorage.setItem('interviews', JSON.stringify(localInterviews));
//       return localInterviews;
//     } catch (error) {
//       console.warn('Failed to load interviews from API, using localStorage:', error);
//       const saved = localStorage.getItem('interviews');
//       return saved ? JSON.parse(saved) : [];
//     }
//   },

//   // ─── Save interview ───────────────────────────────────────────────────────
//   async saveInterview(interview: any): Promise<void> {
//     const saved = localStorage.getItem('interviews');
//     const interviews = saved ? JSON.parse(saved) : [];
//     interviews.push(interview);
//     localStorage.setItem('interviews', JSON.stringify(interviews));

//     try {
//       await api.interviews.create({
//         applicationId: interview.applicationId,
//         scheduledAt: interview.date ? new Date(interview.date).toISOString() : undefined,
//         meetingLink: interview.location,
//         interviewerId: 'default-interviewer-id',
//         status: 'SCHEDULED',
//       });
//     } catch (error) {
//       console.error('Failed to sync interview to API:', error);
//     }
//   },
// };

// export default storageService;

import api, { type Application, type Job, type Interview } from './api';

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

// ─── Transform localStorage → API format ─────────────────────────────────────
function transformToApiFormat(localStorageApp: any): any {
  const resumeText =
    localStorageApp.resumeText ||
    localStorageApp.resumeData?.extractedText ||
    localStorageApp.llmAnalysis?.resumeData?.extractedText ||
    null;

  return {
    jobId: localStorageApp.jobId || localStorageApp.id || 'default-job-id',
    applicantName: localStorageApp.applicantName,
    applicantEmail: localStorageApp.email,
    phone: localStorageApp.phone || 'N/A',
    resumeUrl: localStorageApp.resume || localStorageApp.resumeUrl || '',
    linkedinUrl: localStorageApp.linkedin || null,
    resumeText,
    llmAnalysis: {
      analysis: localStorageApp.aiAnalysis || null,
      ragDetections: localStorageApp.ragDetections || null,
      githubVerification: localStorageApp.githubVerification || null,
      resumeData: localStorageApp.resumeData || null,
      resumeText: resumeText || null,
    },
    score: localStorageApp.aiScore || null,
    status: mapStatus(localStorageApp.status),
    flag: mapFlag(localStorageApp),
    warningMessage: localStorageApp.warningMessage || null,
  };
}

// ─── Transform API format → local format ─────────────────────────────────────
function transformToLocalFormat(apiApp: Application): any {
  const llmAnalysis = apiApp.llmAnalysis as any;
  return {
    id: apiApp.id,
    applicantName: apiApp.applicant?.name || '',
    email: apiApp.applicant?.email || '',
    phone: apiApp.applicant?.phone || '',
    jobTitle: apiApp.job?.title || '',
    jobId: apiApp.jobId,
    resume: apiApp.applicant?.resumeUrl || '',
    resumeUrl: apiApp.applicant?.resumeUrl || '',
    linkedin: apiApp.applicant?.linkedinUrl || null,
    skills: '',
    experience: '',
    education: '',
    aiAnalysis: llmAnalysis?.analysis || null,
    aiScore: apiApp.score || null,
    status: mapStatusToLocal(apiApp.status as Application['status']),
    appliedDate: apiApp.submittedAt,
    aiAnalyzedDate: apiApp.updatedAt,
    answers: apiApp.answers || [],
    answerScore: llmAnalysis?.overallAnswerScore ?? null,
    answerSummary: llmAnalysis?.answerSummary || null,
    answerScores: llmAnalysis?.answerScores || null,
    resumeData: llmAnalysis?.resumeData || null,
    resumeText: (apiApp as any).resumeText || llmAnalysis?.resumeData?.extractedText || null,
    ragDetections: llmAnalysis?.ragDetections || null,
    githubVerification: llmAnalysis?.githubVerification || null,
    warningMessage: apiApp.warningMessage || null,
    llmAnalysis: llmAnalysis || null,
  };
}

function mapStatus(localStatus: string): Application['status'] {
  const statusMap: Record<string, Application['status']> = {
    'New Application': 'SUBMITTED',
    'Under Review': 'UNDER_REVIEW',
    'Interview Scheduled': 'INTERVIEW_SCHEDULED',
    'Interviewed': 'INTERVIEWED',
    'Shortlisted': 'UNDER_REVIEW',
    'Offer Extended': 'ACCEPTED',
    'Hired': 'ONBOARDING',
    'Rejected': 'REJECTED',
  };
  return statusMap[localStatus] || 'SUBMITTED';
}

function mapStatusToLocal(apiStatus: Application['status']): string {
  const statusMap: Record<Application['status'], string> = {
    'SUBMITTED': 'New Application',
    'UNDER_REVIEW': 'Under Review',
    'INTERVIEW_SCHEDULED': 'Interview Scheduled',
    'INTERVIEWED': 'Interviewed',
    'ACCEPTED': 'Offer Extended',
    'REJECTED': 'Rejected',
    'ONBOARDING': 'Hired',
  };
  return statusMap[apiStatus] || 'Under Review';
}

function mapFlag(localApp: any): Application['flag'] {
  if (localApp.aiScore >= 8) return 'GREEN';
  if (localApp.aiScore >= 6) return 'YELLOW';
  if (localApp.aiScore > 0) return 'RED';
  return 'PENDING';
}

export const storageService = {
  // ─── Load applications — API first, localStorage fallback ─────────────────
  async loadApplications(): Promise<any[]> {
    try {
      console.log('📡 Loading applications from PostgreSQL API...');
      const apiApps = await api.applications.getAll();
      const localApps = apiApps.map(transformToLocalFormat);
      // Keep localStorage in sync as a cache only
      localStorage.setItem('applications', JSON.stringify(localApps));
      console.log(`✅ Loaded ${apiApps.length} applications from PostgreSQL`);
      return localApps;
    } catch (error) {
      console.warn('⚠️ API loading failed, falling back to localStorage:', error);
      const saved = localStorage.getItem('applications');
      return saved ? JSON.parse(saved) : [];
    }
  },

  // ─── Save a new application to the API ───────────────────────────────────
  async saveApplication(app: any): Promise<any> {
    const apiData = transformToApiFormat(app);

    if (!apiData.jobId || apiData.jobId === 'default-job-id') {
      throw new Error('Invalid jobId — cannot save application without a valid job');
    }

    console.log('📤 Submitting application to API...');
    console.log(`📄 resumeText length in payload: ${apiData.resumeText ? apiData.resumeText.length : 'NULL'}`);

    const response = await fetch(`${BACKEND}/api/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(apiData),
    });

    if (response.status === 409) {
      throw { code: 'ALREADY_APPLIED' };
    }

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.message || `Server error ${response.status}`);
    }

    const saved = await response.json();
    console.log('✅ Application saved to database with ID:', saved.id);
    return saved;
  },

  // ─── Update application status in DB ─────────────────────────────────────
  // Used by candidates page for status changes, reject, etc.
  async updateApplicationStatus(applicationId: string, newStatus: string): Promise<void> {
    const token = localStorage.getItem('token');
    const apiStatus = mapStatus(newStatus);
    const response = await fetch(`${BACKEND}/api/applications/${applicationId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ status: apiStatus }),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.message || `Failed to update status: HTTP ${response.status}`);
    }
    console.log(`✅ Application ${applicationId} status updated to ${apiStatus}`);
  },

  // ─── Legacy bulk save — now only updates localStorage cache ──────────────
  // Still called in a few places; keeps the local cache in sync.
  // Does NOT write authoritative data — DB is the source of truth.
  async saveApplications(applications: any[]): Promise<void> {
    localStorage.setItem('applications', JSON.stringify(applications));
  },

  // ─── Withdraw (soft delete) an application by DB UUID ────────────────────
  async withdrawApplication(applicationId: string): Promise<void> {
    if (!applicationId) {
      throw new Error('Cannot withdraw: applicationId is missing');
    }

    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Not authenticated — please log in again');
    }

    console.log(`🗑️ Withdrawing application: ${applicationId}`);

    const response = await fetch(`${BACKEND}/api/applications/${applicationId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (response.status === 204 || response.status === 200) {
      console.log(`✅ Application ${applicationId} withdrawn successfully`);
      return;
    }

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.message || `Failed to withdraw application: HTTP ${response.status}`);
    }
  },

  // ─── Load jobs ────────────────────────────────────────────────────────────
  async loadJobs(): Promise<any[]> {
    try {
      const apiJobs = await api.jobs.getAll();
      const localJobs = apiJobs.map(job => ({
        id: job.id,
        jobTitle: job.title,
        department: job.department,
        location: job.location,
        type: job.type,
        description: job.fullDescription,
        jobDescription: job.fullDescription,
        shortDescription: job.shortDescription,
        requiredSkills: job.requirements.skills?.join(', ') || '',
        requirements: job.requirements,
        ctc: job.ctcRange || '',
        postedDate: job.createdAt,
        isActive: job.isActive,
      }));
      localStorage.setItem('jobOpenings', JSON.stringify(localJobs));
      return localJobs;
    } catch (error) {
      console.warn('Failed to load jobs from API, using localStorage:', error);
      const saved = localStorage.getItem('jobOpenings');
      return saved ? JSON.parse(saved) : [];
    }
  },

  // ─── Load interviews ──────────────────────────────────────────────────────
  async loadInterviews(): Promise<any[]> {
    try {
      const apiInterviews = await api.interviews.getAll();
      const localInterviews = apiInterviews.map(interview => ({
        id: interview.id,
        candidateName: interview.application?.applicant?.name || '',
        candidateEmail: interview.application?.applicant?.email || '',
        jobTitle: interview.application?.job?.title || '',
        date: interview.scheduledAt || '',
        time: interview.scheduledAt ? new Date(interview.scheduledAt).toLocaleTimeString() : '',
        interviewer: interview.interviewer?.name || '',
        location: interview.meetingLink || 'TBD',
        status: interview.status,
        applicationId: interview.applicationId,
      }));
      localStorage.setItem('interviews', JSON.stringify(localInterviews));
      return localInterviews;
    } catch (error) {
      console.warn('Failed to load interviews from API, using localStorage:', error);
      const saved = localStorage.getItem('interviews');
      return saved ? JSON.parse(saved) : [];
    }
  },

  // ─── Save interview — API first, localStorage as cache ───────────────────
  async saveInterview(interview: any): Promise<void> {
    try {
      await api.interviews.create({
        applicationId: interview.applicationId,
        scheduledAt: interview.date ? new Date(interview.date).toISOString() : undefined,
        meetingLink: interview.location,
        interviewerId: 'default-interviewer-id',
        status: 'SCHEDULED',
      });
      console.log('✅ Interview saved to database');
    } catch (error) {
      console.error('Failed to save interview to API:', error);
      throw error;
    }
    // Update local cache after successful API save
    const saved = localStorage.getItem('interviews');
    const interviews = saved ? JSON.parse(saved) : [];
    interviews.push(interview);
    localStorage.setItem('interviews', JSON.stringify(interviews));
  },
};

export default storageService;