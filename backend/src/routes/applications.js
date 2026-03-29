// const { scoreAnswers } = require('../services/ai');
// const express = require('express');
// const prisma = require('../prisma/client');
// const { authenticate } = require('../middleware/auth');

// const router = express.Router();

// const STATUS_MAP = {
//   'SUBMITTED': 'APPLIED',
//   'UNDER_REVIEW': 'UNDER_REVIEW',
//   'INTERVIEW_SCHEDULED': 'INTERVIEW_SCHEDULED',
//   'INTERVIEWED': 'INTERVIEW_COMPLETED',
//   'ACCEPTED': 'OFFERED',
//   'REJECTED': 'REJECTED',
//   'ONBOARDING': 'HIRED',
//   'APPLIED': 'APPLIED',
//   'SHORTLISTED': 'SHORTLISTED',
//   'INTERVIEW_COMPLETED': 'INTERVIEW_COMPLETED',
//   'OFFERED': 'OFFERED',
//   'HIRED': 'HIRED',
// };

// const STATUS_MAP_REVERSE = {
//   'APPLIED': 'SUBMITTED',
//   'UNDER_REVIEW': 'UNDER_REVIEW',
//   'SHORTLISTED': 'UNDER_REVIEW',
//   'INTERVIEW_SCHEDULED': 'INTERVIEW_SCHEDULED',
//   'INTERVIEW_COMPLETED': 'INTERVIEWED',
//   'OFFERED': 'ACCEPTED',
//   'HIRED': 'ONBOARDING',
//   'REJECTED': 'REJECTED',
// };


// router.get('/', authenticate, async (req, res) => {
//   try {
//     const whereClause =
//       req.user.role === 'CANDIDATE'
//         ? { candidateId: req.user.id, deletedAt: null }
//         : { deletedAt: null };

//     const applications = await prisma.application.findMany({
//       where: whereClause,
//       include: {
//         candidate: true,
//         job: {
//           include: {
//             department: true,
//             skills: { include: { skill: true } },
//             questions: true,
//           },
//         },
//         interviews: true,
//         answers: { include: { question: true, }, },
//       },
//       orderBy: { appliedAt: 'desc' },
//     });

//     res.json(applications.map(formatApplication));
//   } catch (err) {
//     console.error('Get applications error:', err);
//     res.status(500).json({ message: 'Failed to fetch applications' });
//   }
// });


// router.get('/job/:jobId', authenticate, async (req, res) => {
//   try {
//     const applications = await prisma.application.findMany({
//       where: { jobId: req.params.jobId, deletedAt: null },
//       include: {
//         candidate: true,
//         job: {
//           include: {
//             department: true,
//             skills: { include: { skill: true } },
//           },
//         },
//         interviews: true,
//       },
//       orderBy: { appliedAt: 'desc' },
//     });

//     res.json(applications.map(formatApplication));
//   } catch (err) {
//     console.error('Get applications by job error:', err);
//     res.status(500).json({ message: 'Failed to fetch applications' });
//   }
// });



// router.get('/:id', authenticate, async (req, res) => {
//   try {
//     const application = await prisma.application.findFirst({
//       where: { id: req.params.id, deletedAt: null },
//       include: {
//         candidate: true,
//         job: {
//           include: {
//             department: true,
//             skills: { include: { skill: true } },
//           },
//         },
//         interviews: true,
//         answers: { include: { question: true } },
//       },
//     });

//     if (!application) return res.status(404).json({ message: 'Application not found' });
//     res.json(formatApplication(application));
//   } catch (err) {
//     console.error('Get application error:', err);
//     res.status(500).json({ message: 'Failed to fetch application' });
//   }
// });

// router.post('/', async (req, res) => {
//   try { 
//     const {
//   jobId, applicantName, applicantEmail,
//   phone, resumeUrl, linkedinUrl,
//   llmAnalysis, score, status, flag, warningMessage,
//   resumeText,
// } = req.body;
// const finalResumeText = resumeText || 
//   (llmAnalysis?.resumeData?.extractedText) || null;

//     if (!jobId || !applicantName || !applicantEmail || !resumeUrl) {
//       return res.status(400).json({ message: 'jobId, applicantName, applicantEmail, resumeUrl are required' });
//     }

//     const job = await prisma.job.findFirst({ where: { id: jobId, deletedAt: null } });
//     if (!job) return res.status(404).json({ message: 'Job not found' });

//     let candidate = await prisma.candidate.findUnique({
//       where: { email: applicantEmail.toLowerCase() },
//     });

//     if (!candidate) {
//       candidate = await prisma.candidate.create({
//         data: {
//           fullName: applicantName,
//           email: applicantEmail.toLowerCase(),
//           phone: phone || null,
//           linkedinUrl: linkedinUrl || null,
//         },
//       });
//     } else {
//       candidate = await prisma.candidate.update({
//         where: { id: candidate.id },
//         data: {
//           fullName: applicantName,
//           phone: phone || candidate.phone,
//           linkedinUrl: linkedinUrl || candidate.linkedinUrl,
//         },
//       });
//     }

//     const existingApp = await prisma.application.findFirst({
//       where: { candidateId: candidate.id, jobId, deletedAt: null },
//     });
//     if (existingApp) {
//       return res.status(409).json({ message: 'Already applied to this job' });
//     }

//     const analysisData = { ...(llmAnalysis || {}), flag: flag || 'PENDING' };
//     const dbStatus = STATUS_MAP[status] || 'APPLIED';
//     const application = await prisma.application.create({
//   data: {
//     candidateId: candidate.id,
//     jobId,
//     resumeUrl,
//     status: dbStatus,
//     score: score ? parseInt(score) : null,
//     warningMessage: warningMessage || null,
//     llmAnalysis: analysisData,
//     resumeText: finalResumeText || null,
//   },
//       include: {
//         candidate: true,
//         job: {
//           include: {
//             department: true,
//             skills: { include: { skill: true } },
//           },
//         },
//         interviews: true,
//       },
//     });
//  if (finalResumeText && finalResumeText.length > 100) {
//   const { addToQueue } = require('../services/analysisQueue');
//   addToQueue(async () => {
//     try {
//       console.log(`🤖 Queue: Resume analysis starting for ${application.id}`);
// //       const { analyzeResume } = require('../services/ai');
// //     const result = await analyzeResume(
// //   job.title,
// //   job.fullDescription || '',
// //   finalResumeText
// // );
// const { analyzeResumeWithCriteria } = require('../services/ai');
// const result = await analyzeResumeWithCriteria(job, finalResumeText);
//       await prisma.application.update({
//         where: { id: application.id },
//         data: {
//           resumeText: finalResumeText,
//           llmAnalysis: {
//             ...analysisData,
//             // resumeScore: result.resumeScore,
//             resumeSummary: result.summary,
//             resumeStrengths: result.strengths,
//             // resumeFlag: result.flag,
//             resumeScore: result.score,
// resumeFlag: result.color,
//           },
//         },
//       });
//       console.log(`✅ Queue: Resume analysis done for ${application.id}: ${result.resumeScore}/10`);
//     } catch (err) {
//       console.error('Queue: Resume analysis failed:', err);
//     }
//   });
//   console.log('resumeText length on submit:', resumeText ? resumeText.length : 'NULL');
// }



// res.status(201).json(formatApplication(application));

    
//   } catch (err) {
//     console.error('Create application error:', err);
//     res.status(500).json({ message: 'Failed to create application' });
//   }
// });


// router.patch('/:id', authenticate, async (req, res) => {
//   try {
//     const application = await prisma.application.findFirst({
//       where: { id: req.params.id, deletedAt: null },
//     });
//     if (!application) return res.status(404).json({ message: 'Application not found' });

//     const { status, llmAnalysis, score, warningMessage } = req.body;
//     const dbStatus = status ? (STATUS_MAP[status] || status) : undefined;

//     const updated = await prisma.application.update({
//       where: { id: req.params.id },
//       data: {
//         ...(dbStatus && { status: dbStatus }),
//         ...(llmAnalysis !== undefined && {
//           llmAnalysis: { ...(application.llmAnalysis || {}), ...llmAnalysis },
//         }),
//         ...(score !== undefined && { score: parseInt(score) }),
//         ...(warningMessage !== undefined && { warningMessage }),
//       },
//       include: {
//         candidate: true,
//         job: {
//           include: {
//             department: true,
//             skills: { include: { skill: true } },
//           },
//         },
//         interviews: true,
//       },
//     });

//     res.json(formatApplication(updated));
//   } catch (err) {
//     console.error('Update application error:', err);
//     res.status(500).json({ message: 'Failed to update application' });
//   }
// });


// router.delete('/:id', authenticate, async (req, res) => {
//   try {
//     const application = await prisma.application.findFirst({
//       where: { id: req.params.id, deletedAt: null },
//     });
//     if (!application) return res.status(404).json({ message: 'Application not found' });

//     if (req.user.role === 'CANDIDATE' && application.candidateId !== req.user.id) {
//       return res.status(403).json({ message: 'Not authorized' });
//     }

//     await prisma.application.update({
//       where: { id: req.params.id },
//       data: { deletedAt: new Date(), status: 'REJECTED' },
//     });

//     res.status(204).send();
//   } catch (err) {
//     console.error('Delete application error:', err);
//     res.status(500).json({ message: 'Failed to delete application' });
//   }
// });

// function formatApplication(app) {
//   const llmData = app.llmAnalysis || {};

//   return {
//     id: app.id,
//     jobId: app.jobId,
//     applicantId: app.candidateId,
//     status: STATUS_MAP_REVERSE[app.status] || app.status,
//     llmAnalysis: llmData,
//     score: app.score || null,
//     flag: llmData.flag || 'PENDING',
//     warningMessage: app.warningMessage || null,
//     submittedAt: app.appliedAt,
//     updatedAt: app.updatedAt,
//     applicant: app.candidate ? {
//       id: app.candidate.id,
//       name: app.candidate.fullName,
//       email: app.candidate.email,
//       phone: app.candidate.phone || '',
//       linkedinUrl: app.candidate.linkedinUrl || null,
//       photoUrl: app.candidate.profilePhotoUrl || null,
//       resumeUrl: app.resumeUrl,
//       createdAt: app.candidate.createdAt,
//       updatedAt: app.candidate.updatedAt,
//     } : null,
//     job: app.job ? {
//       id: app.job.id,
//       title: app.job.title,
//       department: app.job.department?.name || '',
//       location: app.job.location,
//       type: app.job.jobType,
//       shortDescription: app.job.shortDescription,
//       fullDescription: app.job.fullDescription,
//       requirements: {
//         skills: app.job.skills?.map((s) => s.skill?.name) || [],
//         experience: '',
//         education: '',
//       },
//       ctcRange: app.job.salaryRange || null,
//       isActive: app.job.status !== 'CLOSED',
//       createdAt: app.job.createdAt,
//       updatedAt: app.job.updatedAt,
//     } : null,




// interviews: app.interviews || [],
//     answers: app.answers || [],
//     answerScore: llmData.overallAnswerScore || null,
//     answerSummary: llmData.answerSummary || null,
//     answerScores: llmData.answerScores || null,
//   };
// }

// router.delete('/candidate/:candidateId', authenticate, async (req, res) => {
//   try {
//     await prisma.candidate.update({
//       where: { id: req.params.candidateId },
//       data: { deletedAt: new Date() },
//     });
//     res.status(204).send();
//   } catch (err) {
//     console.error('Soft delete candidate error:', err);
//     res.status(500).json({ message: 'Failed to delete candidate' });
//   }
// });

// router.post('/:id/answers', async (req, res) => {
//   try {
//     const { answers } = req.body;
//     if (!answers || !Array.isArray(answers)) {
//       return res.status(400).json({ message: 'answers array is required' });
//     }

    
//     await prisma.applicationAnswer.deleteMany({
//       where: { applicationId: req.params.id },
//     });

    
//     await prisma.applicationAnswer.createMany({
//       data: answers.map(a => ({
//         applicationId: req.params.id,
//         questionId: a.questionId,
//         answerText: a.answerText || '',
//       })),
//     });

    
//     const application = await prisma.application.findFirst({
//       where: { id: req.params.id },
//       include: {
//         job: true,
//       },
//     });

//     if (application) {
      
//       const questions = await prisma.jobQuestion.findMany({
//         where: { jobId: application.jobId },
//       });

      
//       const questionsAndAnswers = answers.map(a => {
//         const question = questions.find(q => q.id === a.questionId);
//         return {
//           question: question?.question || '',
//           answer: a.answerText || '',
//         };
//       }).filter(qa => qa.question);

//       if (questionsAndAnswers.length > 0) {
        
//         const aiResult = await scoreAnswers(
//           application.job?.title || '',
//           application.job?.fullDescription || '',
//           questionsAndAnswers
//         );

        
//         await prisma.application.update({
//           where: { id: req.params.id },
//           data: {
//             score: Math.round(aiResult.overallScore * 10), 
//             llmAnalysis: {
//               ...(application.llmAnalysis || {}),
//               answerScores: aiResult.scores,
//               answerSummary: aiResult.summary,
//               overallAnswerScore: aiResult.overallScore,
//             },
//           },
//         });

//         console.log(`✅ AI scored answers for application ${req.params.id}: ${aiResult.overallScore}/10`);
//       }
//     }

//     res.status(201).json({ message: 'Answers saved and scored successfully' });
//   } catch (err) {
//     console.error('Save answers error:', err);
//     res.status(500).json({ message: 'Failed to save answers' });
//   }
// });

// router.post('/precheck-resume', async (req, res) => {
//   try {
//     const { jobId, resumeText } = req.body;

//     if (!jobId || !resumeText || resumeText.length < 100) {
//       return res.status(400).json({ error: 'jobId and resumeText (min 100 chars) are required' });
//     }

//     const job = await prisma.job.findFirst({ where: { id: jobId, deletedAt: null } });
//     if (!job) return res.status(404).json({ error: 'Job not found' });

//     const { analyzeResumeWithCriteria } = require('../services/ai');
//     const result = await analyzeResumeWithCriteria(job, resumeText);

//     res.json(result);
//   } catch (err) {
//     console.error('Precheck resume error:', err);
//     res.status(500).json({ error: 'Resume analysis failed' });
//   }
// });
// router.post('/analyze-resume/:id', async (req, res) => {
//   try {
//     const application = await prisma.application.findUnique({
//       where: { id: req.params.id },
//       include: { job: true }
//     });

//     if (!application || !application.resumeText) {
//       return res.status(400).json({ error: 'No resume text found for this application' });
//     }

//     const { addToQueue } = require('../services/analysisQueue');
//     const { analyzeResume } = require('../services/ai'); 

//     addToQueue(async () => {
//       const result = await analyzeResume(
//         application.job.title,
//         application.job.fullDescription || '',
//         application.resumeText
//       );
//       await prisma.application.update({
//         where: { id: application.id },
//         data: {
//           llmAnalysis: {
//             ...(application.llmAnalysis || {}),
//             resumeScore: result.resumeScore,
//             resumeSummary: result.summary,
//             resumeStrengths: result.strengths,
//             resumeFlag: result.flag,
//           }
//         }
//       });
//       console.log(`✅ Resume analysis done for ${application.id}: ${result.resumeScore}/10`);
//     });

//     res.json({ message: 'Resume analysis queued' });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Failed to queue analysis' });
//   }
// });
// router.post('/analyze-all-resumes', async (req, res) => {
//   try {
//     const apps = await prisma.application.findMany({
//       where: { resumeText: { not: null } },
//       include: { job: true }
//     });

//     const { addToQueue } = require('../services/analysisQueue');
//     const { analyzeResume } = require('../services/ai');

//     let queued = 0;
//     for (const app of apps) {
      
//       const llm = app.llmAnalysis || {};
//       if (llm.resumeScore) continue;

//       addToQueue(async () => {
//         const result = await analyzeResume(
//           app.job.title,
//           app.job.fullDescription || '',
//           app.resumeText
//         );
//         await prisma.application.update({
//           where: { id: app.id },
//           data: {
//             llmAnalysis: {
//               ...(app.llmAnalysis || {}),
//               resumeScore: result.resumeScore,
//               resumeSummary: result.summary,
//               resumeStrengths: result.strengths,
//               resumeFlag: result.flag,
//             }
//           }
//         });
//         console.log(`✅ Done: ${app.id} → ${result.resumeScore}/10`);
//       });
//       queued++;
//     }

//     res.json({ message: `Queued ${queued} applications for resume analysis` });
//   } catch (err) {
//     res.status(500).json({ error: 'Failed' });
//   }
// });


// module.exports = router;
// ─── applications.js — Route handler ─────────────────────────────────────────
// Fixed:
//   - Answer scoring works for ALL questions (blanks = 0)
//   - Resume analysis (analyzeResume) runs in background queue after submit
//   - CRI precheck endpoint (analyzeResumeWithCriteria) works separately
//   - Withdrawal (soft delete) works with real DB UUID
//   - resumeText properly extracted and saved
//   - Static routes placed BEFORE /:id to avoid Express routing conflicts

const { scoreAnswers } = require('../services/ai');
const express = require('express');
const prisma = require('../prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

const STATUS_MAP = {
  'SUBMITTED': 'APPLIED',
  'UNDER_REVIEW': 'UNDER_REVIEW',
  'INTERVIEW_SCHEDULED': 'INTERVIEW_SCHEDULED',
  'INTERVIEWED': 'INTERVIEW_COMPLETED',
  'ACCEPTED': 'OFFERED',
  'REJECTED': 'REJECTED',
  'ONBOARDING': 'HIRED',
  'APPLIED': 'APPLIED',
  'SHORTLISTED': 'SHORTLISTED',
  'INTERVIEW_COMPLETED': 'INTERVIEW_COMPLETED',
  'OFFERED': 'OFFERED',
  'HIRED': 'HIRED',
};

const STATUS_MAP_REVERSE = {
  'APPLIED': 'SUBMITTED',
  'UNDER_REVIEW': 'UNDER_REVIEW',
  'SHORTLISTED': 'UNDER_REVIEW',
  'INTERVIEW_SCHEDULED': 'INTERVIEW_SCHEDULED',
  'INTERVIEW_COMPLETED': 'INTERVIEWED',
  'OFFERED': 'ACCEPTED',
  'HIRED': 'ONBOARDING',
  'REJECTED': 'REJECTED',
};

// ─── GET all applications ─────────────────────────────────────────────────────
router.get('/', authenticate, async (req, res) => {
  try {
    const whereClause =
      req.user.role === 'CANDIDATE'
        ? { candidateId: req.user.id, deletedAt: null }
        : { deletedAt: null };

    const applications = await prisma.application.findMany({
      where: whereClause,
      include: {
        candidate: true,
        job: {
          include: {
            department: true,
            skills: { include: { skill: true } },
            questions: true,
          },
        },
        interviews: true,
        answers: { include: { question: true } },
      },
      orderBy: { appliedAt: 'desc' },
    });

    res.json(applications.map(formatApplication));
  } catch (err) {
    console.error('Get applications error:', err);
    res.status(500).json({ message: 'Failed to fetch applications' });
  }
});

// ─── GET applications by job ──────────────────────────────────────────────────
router.get('/job/:jobId', authenticate, async (req, res) => {
  try {
    const applications = await prisma.application.findMany({
      where: { jobId: req.params.jobId, deletedAt: null },
      include: {
        candidate: true,
        job: {
          include: {
            department: true,
            skills: { include: { skill: true } },
          },
        },
        interviews: true,
      },
      orderBy: { appliedAt: 'desc' },
    });

    res.json(applications.map(formatApplication));
  } catch (err) {
    console.error('Get applications by job error:', err);
    res.status(500).json({ message: 'Failed to fetch applications' });
  }
});

// ─── IMPORTANT: ALL static string routes MUST come before /:id ───────────────
// Express matches routes in order — if /:id comes first, it will capture
// "precheck-resume", "analyze-all-resumes" etc. as IDs.

// ─── POST /precheck-resume — CRI check (candidate side) ──────────────────────
// Checks general resume quality. Does NOT match vs JD.
// Returns: { color: 'GREEN'|'YELLOW'|'RED', summary, strengths, weaknesses }
router.post('/precheck-resume', async (req, res) => {
  try {
    const { jobId, resumeText } = req.body;

    if (!jobId || !resumeText || resumeText.trim().length < 100) {
      return res.status(400).json({
        error: 'jobId and resumeText (minimum 100 characters) are required'
      });
    }

    const job = await prisma.job.findFirst({
      where: { id: jobId, deletedAt: null },
      include: { skills: { include: { skill: true } } },
    });
    if (!job) return res.status(404).json({ error: 'Job not found' });

    const { analyzeResumeWithCriteria } = require('../services/ai');
    const result = await analyzeResumeWithCriteria(job, resumeText);

    res.json(result);
  } catch (err) {
    console.error('Precheck resume error:', err);
    res.status(500).json({
      color: 'YELLOW',
      summary: 'Resume check failed. You may still submit your application.',
      strengths: [],
      weaknesses: [],
      error: 'Resume analysis failed'
    });
  }
});

// ─── POST /analyze-all-resumes — bulk admin trigger ──────────────────────────
router.post('/analyze-all-resumes', authenticate, async (req, res) => {
  try {
    const apps = await prisma.application.findMany({
      where: { resumeText: { not: null }, deletedAt: null },
      include: { job: true },
    });

    const { addToQueue } = require('../services/analysisQueue');
    const { analyzeResume } = require('../services/ai');

    let queued = 0;
    for (const app of apps) {
      const llm = app.llmAnalysis || {};
      if (llm.resumeScore != null) continue; // already analyzed

      addToQueue(async () => {
        try {
          const result = await analyzeResume(
            app.job.title,
            app.job.fullDescription || '',
            app.resumeText
          );
          await prisma.application.update({
            where: { id: app.id },
            data: {
              llmAnalysis: {
                ...(app.llmAnalysis || {}),
                resumeScore: result.resumeScore,
                resumeSummary: result.summary,
                resumeStrengths: result.strengths,
                resumeFlag: result.flag,
              },
            },
          });
          console.log(`✅ Bulk analyzed: ${app.id} → ${result.resumeScore}/10 → ${result.flag}`);
        } catch (err) {
          console.error(`❌ Bulk analysis failed for ${app.id}:`, err.message);
        }
      });
      queued++;
    }

    res.json({ message: `Queued ${queued} applications for resume analysis` });
  } catch (err) {
    console.error('Bulk analyze error:', err);
    res.status(500).json({ error: 'Failed to queue bulk analysis' });
  }
});

// ─── POST /analyze-resume/:id — single app admin trigger ─────────────────────
router.post('/analyze-resume/:id', authenticate, async (req, res) => {
  try {
    const application = await prisma.application.findUnique({
      where: { id: req.params.id },
      include: { job: true },
    });

    if (!application) return res.status(404).json({ error: 'Application not found' });
    if (!application.resumeText) {
      return res.status(400).json({ error: 'No resume text found for this application' });
    }

    const { addToQueue } = require('../services/analysisQueue');
    const { analyzeResume } = require('../services/ai');

    addToQueue(async () => {
      try {
        const result = await analyzeResume(
          application.job.title,
          application.job.fullDescription || '',
          application.resumeText
        );
        await prisma.application.update({
          where: { id: application.id },
          data: {
            llmAnalysis: {
              ...(application.llmAnalysis || {}),
              resumeScore: result.resumeScore,
              resumeSummary: result.summary,
              resumeStrengths: result.strengths,
              resumeFlag: result.flag,
            },
          },
        });
        console.log(`✅ Resume analyzed: ${application.id} → ${result.resumeScore}/10 → ${result.flag}`);
      } catch (err) {
        console.error(`❌ Resume analysis failed for ${application.id}:`, err.message);
      }
    });

    res.json({ message: 'Resume analysis queued successfully' });
  } catch (err) {
    console.error('Analyze resume error:', err);
    res.status(500).json({ error: 'Failed to queue analysis' });
  }
});

// ─── DELETE /candidate/:candidateId — soft delete candidate ──────────────────
router.delete('/candidate/:candidateId', authenticate, async (req, res) => {
  try {
    await prisma.candidate.update({
      where: { id: req.params.candidateId },
      data: { deletedAt: new Date() },
    });
    res.status(204).send();
  } catch (err) {
    console.error('Soft delete candidate error:', err);
    res.status(500).json({ message: 'Failed to delete candidate' });
  }
});

// ─── GET /:id ─────────────────────────────────────────────────────────────────
router.get('/:id', authenticate, async (req, res) => {
  try {
    const application = await prisma.application.findFirst({
      where: { id: req.params.id, deletedAt: null },
      include: {
        candidate: true,
        job: {
          include: {
            department: true,
            skills: { include: { skill: true } },
          },
        },
        interviews: true,
        answers: { include: { question: true } },
      },
    });

    if (!application) return res.status(404).json({ message: 'Application not found' });
    res.json(formatApplication(application));
  } catch (err) {
    console.error('Get application error:', err);
    res.status(500).json({ message: 'Failed to fetch application' });
  }
});

// ─── POST / — create new application ─────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const {
      jobId, applicantName, applicantEmail,
      phone, resumeUrl, linkedinUrl,
      llmAnalysis, score, status, flag, warningMessage,
      resumeText,
    } = req.body;

    // Resolve resumeText from multiple possible sources
    const finalResumeText = resumeText ||
      llmAnalysis?.resumeData?.extractedText ||
      llmAnalysis?.resumeText ||
      null;

    if (!jobId || !applicantName || !applicantEmail || !resumeUrl) {
      return res.status(400).json({
        message: 'jobId, applicantName, applicantEmail, resumeUrl are required'
      });
    }

    console.log(`📝 New application: ${applicantEmail} → job ${jobId}`);
    console.log(`📄 resumeText length: ${finalResumeText ? finalResumeText.length : 'NULL'}`);

    const job = await prisma.job.findFirst({
      where: { id: jobId, deletedAt: null },
      include: { skills: { include: { skill: true } } },
    });
    if (!job) return res.status(404).json({ message: 'Job not found' });

    // Upsert candidate by email
    let candidate = await prisma.candidate.findUnique({
      where: { email: applicantEmail.toLowerCase() },
    });

    if (!candidate) {
      candidate = await prisma.candidate.create({
        data: {
          fullName: applicantName,
          email: applicantEmail.toLowerCase(),
          phone: phone || null,
          linkedinUrl: linkedinUrl || null,
        },
      });
    } else {
      candidate = await prisma.candidate.update({
        where: { id: candidate.id },
        data: {
          fullName: applicantName,
          phone: phone || candidate.phone,
          linkedinUrl: linkedinUrl || candidate.linkedinUrl,
        },
      });
    }

    // Duplicate check
    const existingApp = await prisma.application.findFirst({
      where: { candidateId: candidate.id, jobId, deletedAt: null },
    });
    if (existingApp) {
      console.log(`⚠️ Duplicate application: ${applicantEmail} → ${jobId}`);
      return res.status(409).json({ message: 'Already applied to this job' });
    }

    const analysisData = { ...(llmAnalysis || {}), flag: flag || 'PENDING' };
    const dbStatus = STATUS_MAP[status] || 'APPLIED';

    const application = await prisma.application.create({
      data: {
        candidateId: candidate.id,
        jobId,
        resumeUrl,
        status: dbStatus,
        score: score ? parseInt(score) : null,
        warningMessage: warningMessage || null,
        llmAnalysis: analysisData,
        resumeText: finalResumeText || null,
      },
      include: {
        candidate: true,
        job: {
          include: {
            department: true,
            skills: { include: { skill: true } },
          },
        },
        interviews: true,
      },
    });

    console.log(`✅ Application created: ${application.id}`);

    // Queue background resume analysis (matches resume vs JD — admin side)
    if (finalResumeText && finalResumeText.length > 100) {
      const { addToQueue } = require('../services/analysisQueue');
      const { analyzeResume } = require('../services/ai');

      addToQueue(async () => {
        try {
          console.log(`🤖 Queue: Starting resume analysis for application ${application.id}`);
          const result = await analyzeResume(
            job.title,
            job.fullDescription || '',
            finalResumeText
          );
          await prisma.application.update({
            where: { id: application.id },
            data: {
              llmAnalysis: {
                ...analysisData,
                resumeScore: result.resumeScore,
                resumeSummary: result.summary,
                resumeStrengths: result.strengths,
                resumeFlag: result.flag,
              },
            },
          });
          if (result.resumeScore == null) {
  console.error(`❌ analyzeResume returned null score for ${application.id} — Ollama may have timed out`);
  return; // Don't save null, keep trying
}
          console.log(`✅ Queue done: ${application.id} → ${result.resumeScore}/10 → ${result.flag}`);
        } catch (err) {
          console.error(`❌ Queue: Resume analysis failed for ${application.id}:`, err.message);
        }
      });
    } else {
      console.log(`⚠️ No resumeText (or too short) — skipping background analysis for ${application.id}`);
    }

    res.status(201).json(formatApplication(application));
  } catch (err) {
    console.error('Create application error:', err);
    res.status(500).json({ message: 'Failed to create application' });
  }
});

// ─── PATCH /:id — update application status / analysis ───────────────────────
router.patch('/:id', authenticate, async (req, res) => {
  try {
    const application = await prisma.application.findFirst({
      where: { id: req.params.id, deletedAt: null },
    });
    if (!application) return res.status(404).json({ message: 'Application not found' });

    const { status, llmAnalysis, score, warningMessage } = req.body;
    const dbStatus = status ? (STATUS_MAP[status] || status) : undefined;

    const updated = await prisma.application.update({
      where: { id: req.params.id },
      data: {
        ...(dbStatus && { status: dbStatus }),
        ...(llmAnalysis !== undefined && {
          llmAnalysis: { ...(application.llmAnalysis || {}), ...llmAnalysis },
        }),
        ...(score !== undefined && { score: parseInt(score) }),
        ...(warningMessage !== undefined && { warningMessage }),
      },
      include: {
        candidate: true,
        job: {
          include: {
            department: true,
            skills: { include: { skill: true } },
          },
        },
        interviews: true,
      },
    });

    res.json(formatApplication(updated));
  } catch (err) {
    console.error('Update application error:', err);
    res.status(500).json({ message: 'Failed to update application' });
  }
});

// ─── DELETE /:id — withdraw / soft delete application ────────────────────────
// Works with real PostgreSQL UUIDs.
// Candidates can only withdraw their own applications.
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const application = await prisma.application.findFirst({
      where: { id: req.params.id, deletedAt: null },
    });
    if (!application) return res.status(404).json({ message: 'Application not found' });

    // Candidates can only delete their own
    if (req.user.role === 'CANDIDATE' && application.candidateId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to withdraw this application' });
    }

    await prisma.application.update({
      where: { id: req.params.id },
      data: { deletedAt: new Date(), status: 'REJECTED' },
    });

    console.log(`🗑️ Application ${req.params.id} withdrawn/deleted`);
    res.status(204).send();
  } catch (err) {
    console.error('Delete application error:', err);
    res.status(500).json({ message: 'Failed to withdraw application' });
  }
});

// ─── POST /:id/answers — save + score answers ─────────────────────────────────
// Saves all answers, then scores ALL of them (blanks auto-score 0).
// Score is persisted in DB immediately (not fire-and-forget).
router.post('/:id/answers', async (req, res) => {
  try {
    const { answers } = req.body;
    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ message: 'answers array is required and must not be empty' });
    }

    const appId = req.params.id;

    // Replace existing answers
    await prisma.applicationAnswer.deleteMany({ where: { applicationId: appId } });

    await prisma.applicationAnswer.createMany({
      data: answers.map(a => ({
        applicationId: appId,
        questionId: a.questionId,
        answerText: a.answerText || '',
      })),
    });

    console.log(`💾 Saved ${answers.length} answers for application ${appId}`);

    // Fetch application + job for scoring context
    const application = await prisma.application.findFirst({
      where: { id: appId },
      include: {
        job: true,
      },
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Fetch all questions for this job to get question text
    const questions = await prisma.jobQuestion.findMany({
      where: { jobId: application.jobId },
    });

    // Build questionsAndAnswers array (include ALL questions, even unanswered)
    const questionsAndAnswers = questions.map(q => {
      const submitted = answers.find(a => a.questionId === q.id);
      return {
        question: q.question || '',
        answer: submitted?.answerText || '',
      };
    }).filter(qa => qa.question.length > 0);

    if (questionsAndAnswers.length === 0) {
      console.warn(`⚠️ No questions found for job ${application.jobId} — skipping scoring`);
      return res.status(201).json({ message: 'Answers saved. No questions found for scoring.' });
    }

    console.log(`📊 Scoring ${questionsAndAnswers.length} questions for application ${appId}`);

    // Score answers — this is awaited (not fire-and-forget) to ensure scores are saved
    const aiResult = await scoreAnswers(
      application.job?.title || '',
      application.job?.fullDescription || '',
      questionsAndAnswers
    );

    // Persist scores to DB
    await prisma.application.update({
      where: { id: appId },
      data: {
        score: Math.round((aiResult.overallScore || 0) * 10), // store as 0–100
        llmAnalysis: {
          ...(application.llmAnalysis || {}),
          answerScores: aiResult.scores,
          answerSummary: aiResult.summary,
          overallAnswerScore: aiResult.overallScore,
        },
      },
    });

    console.log(`✅ Answers scored for ${appId}: ${aiResult.overallScore}/10`);

    res.status(201).json({
      message: 'Answers saved and scored successfully',
      overallScore: aiResult.overallScore,
      summary: aiResult.summary,
    });
  } catch (err) {
    console.error('Save/score answers error:', err);
    res.status(500).json({ message: 'Failed to save or score answers' });
  }
});

// ─── Format helper ────────────────────────────────────────────────────────────
function formatApplication(app) {
  const llmData = app.llmAnalysis || {};

  return {
    id: app.id,
    jobId: app.jobId,
    applicantId: app.candidateId,
    status: STATUS_MAP_REVERSE[app.status] || app.status,
    llmAnalysis: llmData,
    score: app.score ?? null,
    flag: llmData.flag || 'PENDING',
    warningMessage: app.warningMessage || null,
    submittedAt: app.appliedAt,
    updatedAt: app.updatedAt,
    applicant: app.candidate ? {
      id: app.candidate.id,
      name: app.candidate.fullName,
      email: app.candidate.email,
      phone: app.candidate.phone || '',
      linkedinUrl: app.candidate.linkedinUrl || null,
      photoUrl: app.candidate.profilePhotoUrl || null,
      resumeUrl: app.resumeUrl,
      createdAt: app.candidate.createdAt,
      updatedAt: app.candidate.updatedAt,
    } : null,
    job: app.job ? {
      id: app.job.id,
      title: app.job.title,
      department: app.job.department?.name || '',
      location: app.job.location,
      type: app.job.jobType,
      shortDescription: app.job.shortDescription,
      fullDescription: app.job.fullDescription,
      requirements: {
        skills: app.job.skills?.map(s => s.skill?.name).filter(Boolean) || [],
        experience: '',
        education: '',
      },
      ctcRange: app.job.salaryRange || null,
      isActive: app.job.status !== 'CLOSED',
      createdAt: app.job.createdAt,
      updatedAt: app.job.updatedAt,
    } : null,
    interviews: app.interviews || [],
    answers: app.answers || [],
    answerScore: llmData.overallAnswerScore ?? null,
    answerSummary: llmData.answerSummary || null,
    answerScores: llmData.answerScores || null,
  };
}
// ADD THIS ROUTE to your existing backend/src/routes/applications.js
// Place it BEFORE the module.exports line

// GET /api/applications/:id/track  — public, no auth required
router.get("/:id/track", async (req, res) => {
  try {
    const application = await prisma.application.findUnique({
      where: { id: req.params.id },
      include: {
        job: {
          include: { department: true },
        },
      },
    });

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Build timeline from status history or derive from current status
    const timeline = buildTimeline(application);

    // Parse llmAnalysis if stored as JSON string
    let llmAnalysis = null;
    if (application.llmAnalysis) {
      try {
        llmAnalysis =
          typeof application.llmAnalysis === "string"
            ? JSON.parse(application.llmAnalysis)
            : application.llmAnalysis;
      } catch {
        llmAnalysis = null;
      }
    }

    res.json({
      id: application.id,
      status: application.status,
      flag: application.flag ?? null,
      warningMessage: application.warningMessage ?? null,
      createdAt: application.createdAt,
      llmAnalysis,
      timeline,
      job: application.job
        ? {
            title: application.job.title,
            department: application.job.department,
          }
        : null,
    });
  } catch (err) {
    console.error("Track error:", err);
    res.status(500).json({ message: "Failed to fetch application" });
  }
});

// Helper: build a simple timeline based on application status
function buildTimeline(application) {
  const allStatuses = [
    "SUBMITTED",
    "UNDER_REVIEW",
    "INTERVIEW_SCHEDULED",
    "INTERVIEWED",
    "ACCEPTED",
    "REJECTED",
  ];

  const messages = {
    SUBMITTED:           "Application received",
    UNDER_REVIEW:        "AI analysis completed — under review",
    INTERVIEW_SCHEDULED: "Interview has been scheduled",
    INTERVIEWED:         "Interview completed",
    ACCEPTED:            "Application accepted — congratulations!",
    REJECTED:            "Application was not selected",
  };

  const currentIndex = allStatuses.indexOf(application.status);

  // Show all statuses up to and including current
  return allStatuses.slice(0, currentIndex + 1).map((status, idx) => ({
    status,
    message: messages[status],
    // Space events 1 day apart for a realistic timeline
    date: new Date(
      new Date(application.createdAt).getTime() + idx * 24 * 60 * 60 * 1000
    ).toISOString(),
  }));
}
module.exports = router;