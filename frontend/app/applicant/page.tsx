// "use client";
// import api from "@/lib/api";
// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import Link from "next/link";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Briefcase, MapPin, Clock, DollarSign, Search,
//   Filter, LogOut, Upload, CheckCircle, FileText, Loader2
// } from "lucide-react";
// import storageService from "@/lib/storage";

// // PDF text extraction helper
// const extractTextFromPDF = async (file: File): Promise<string> => {
//   try {
//     console.log('🔄 Starting PDF text extraction...');
//     const pdfjsLib = await import('pdfjs-dist');
//     pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
//     const arrayBuffer = await file.arrayBuffer();
//     const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer, verbosity: 0 });
//     const pdf = await loadingTask.promise;
//     let fullText = '';
//     for (let i = 1; i <= pdf.numPages; i++) {
//       const page = await pdf.getPage(i);
//       const textContent = await page.getTextContent();
//       const pageText = textContent.items.map((item: any) => item.str).join(' ');
//       fullText += pageText + '\n';
//     }
//     console.log('✅ Extracted', fullText.trim().length, 'characters');
//     return fullText.trim();
//   } catch (error) {
//     console.error('❌ PDF extraction failed:', error);
//     return '';
//   }
// };

// export default function ApplicantPage() {
//   const router = useRouter();
//   const [jobs, setJobs] = useState<any[]>([]);
//   const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false);
//   const [selectedJob, setSelectedJob] = useState<any>(null);
//   const [showSuccess, setShowSuccess] = useState(false);
//   const [expandedDescriptions, setExpandedDescriptions] = useState<Set<string>>(new Set());
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [appliedJobIds, setAppliedJobIds] = useState<Set<string>>(new Set());

//   const [criResult, setCriResult] = useState<{
//     color: 'GREEN' | 'YELLOW' | 'RED' | null;
//     score?: number | null;
//     totalPoints?: number;
//     maxPoints?: number;
//     breakdown?: Record<string, { points: number; reason: string }>;
//     summary?: string;
//     strengths?: string[];
//     weaknesses?: string[];
//   } | null>(null);
//   const [criLoading, setCriLoading] = useState(false);
//   const [criChecked, setCriChecked] = useState(false);
//   const [submitAnyway, setSubmitAnyway] = useState(false);

//   const [resumeText, setResumeText] = useState('');

//   const [jobQuestions, setJobQuestions] = useState<any[]>([]);
//   const [questionAnswers, setQuestionAnswers] = useState<Record<string, string>>({});

//   const [applicationForm, setApplicationForm] = useState({
//     fullName: "",
//     email: "",
//     phone: "",
//     resume: "",
//     resumeFile: null as File | null,
//     coverLetter: "",
//     experience: "",
//     currentLocation: "",
//   });

//   useEffect(() => {
//     (async () => {
//       const userType = localStorage.getItem("userType");
//       if (userType !== "applicant") {
//         router.push("/login");
//         return;
//       }

//       try {
//         const apiJobs = await api.jobs.getAll(false);
//         const formatted = apiJobs.map((job: any) => ({
//           id: job.id,
//           postingTitle: job.title,
//           departmentName: job.department,
//           location: job.location,
//           jobType: job.type === 'FULL_TIME' ? 'Full time' : job.type,
//           numPositions: job.numberOfPositions || 1,
//           jobDescription: job.fullDescription,
//           requiredSkills: job.requirements?.skills?.join(', ') || '',
//           salary: job.ctcRange || 'None',
//           isActive: job.isActive,
//           scoringCriteria: job.scoringCriteria,
//         }));
//         setJobs(formatted);
//         // Load applied job IDs from DB
// try {
//   const token = localStorage.getItem("token");
//   if (token && token !== "admin-token-bypass") {
//     const appsRes = await fetch("http://localhost:3001/api/applications", {
//       headers: { Authorization: `Bearer ${token}` },
//     });
//     if (appsRes.ok) {
//       const allApps = await appsRes.json();
//       setAppliedJobIds(new Set(allApps.map((a: any) => a.jobId)));
//     }
//   }
// } catch (err) {
//   console.warn("Could not load applied jobs");
// }
//       } catch (err) {
//         console.error('Failed to load jobs from API:', err);
//         const savedJobs = localStorage.getItem("jobOpenings");
//         if (savedJobs) {
//           setJobs(JSON.parse(savedJobs).filter((j: any) => j.isActive !== false));
//         }
//       }
//     })();
//   }, [router]);

//   const handleLogout = () => {
//     localStorage.removeItem("userType");
//     router.push("/login");
//   };

//   const handleApplyClick = async (job: any) => {
//   // ── 1. Check already applied FIRST from DB ──────────────────────────
//   const loggedInEmail = localStorage.getItem("registeredEmail") || "";
  
//   try {
//     const token = localStorage.getItem("token");
//     if (token && token !== "admin-token-bypass") {
//       const appsRes = await fetch("http://localhost:3001/api/applications", {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       if (appsRes.ok) {
//         const allApps = await appsRes.json();
//         const alreadyApplied = allApps.some((a: any) => a.jobId === job.id);
//         if (alreadyApplied) {
//           alert("⚠️ You have already applied to this job!");
//           return;
//         }
//       }
//     }
//   } catch (err) {
//     console.warn("Could not check existing applications:", err);
//   }

//   // ── 2. Set selected job ─────────────────────────────────────────────
//   setSelectedJob(job);

//   // ── 3. Fill form from profile / localStorage ────────────────────────
//   const profileKey = loggedInEmail ? `userProfile_${loggedInEmail}` : "userProfile";
//   const savedProfile = localStorage.getItem(profileKey) || localStorage.getItem("userProfile");
//   const regName = localStorage.getItem("registeredName") || "";
//   const regPhone = localStorage.getItem("registeredPhone") || "";

//   let fillData = {
//     fullName: regName,
//     email: loggedInEmail,
//     phone: regPhone,
//     resume: "",
//     experience: "",
//     currentLocation: "",
//   };

//   if (savedProfile) {
//     const p = JSON.parse(savedProfile);
//     fillData = {
//       fullName: p.fullName || regName,
//       email: p.email || loggedInEmail,
//       phone: p.phone || regPhone,
//       resume: p.resume || "",
//       experience: p.yearsOfExperience || "",
//       currentLocation: p.location || "",
//     };
//   } else {
//     try {
//       const token = localStorage.getItem("token");
//       if (token && token !== "admin-token-bypass") {
//         const meRes = await fetch("http://localhost:3001/api/auth/me", {
//           headers: { Authorization: `Bearer ${token}` },
//         });
//         if (meRes.ok) {
//           const me = await meRes.json();
//           fillData.fullName = me.fullName || regName;
//           fillData.email = me.email || loggedInEmail;
//           fillData.phone = me.phone || regPhone;
//         }
//       }
//     } catch (err) {
//       console.warn("Could not fetch profile from backend");
//     }
//   }

//   // ── 4. Reset state first ────────────────────────────────────────────
//   resetApplicationState();
//   setJobQuestions([]);
//   setQuestionAnswers({});

//   // ── 5. Fill form ────────────────────────────────────────────────────
//   setApplicationForm({
//     fullName: fillData.fullName,
//     email: fillData.email,
//     phone: fillData.phone,
//     resume: fillData.resume,
//     resumeFile: null,
//     coverLetter: "",
//     experience: fillData.experience,
//     currentLocation: fillData.currentLocation,
//   });

//   // ── 6. Load profile resume text AFTER reset ─────────────────────────
//   if (savedProfile) {
//     const p = JSON.parse(savedProfile);
//     if (p.resumeData?.extractedText && p.resumeData.extractedText.length > 100) {
//       setResumeText(p.resumeData.extractedText);
//       console.log("✅ Loaded resume text from profile:", p.resumeData.extractedText.length, "chars");
//     }
//   }

//   // ── 7. Fetch questions from DB ──────────────────────────────────────
//   try {
//     const token = localStorage.getItem("token");
//     const headers: any = { "Content-Type": "application/json" };
//     if (token && token !== "admin-token-bypass") {
//       headers["Authorization"] = `Bearer ${token}`;
//     }
//     const res = await fetch(`http://localhost:3001/api/jobs/${job.id}/questions`, { headers });
//     if (res.ok) {
//       const questions = await res.json();
//       console.log(`✅ Loaded ${questions.length} questions for job ${job.id}`);
//       setJobQuestions(questions);
//     } else {
//       console.warn("Questions fetch failed:", res.status);
//       setJobQuestions([]);
//     }
//   } catch (err) {
//     console.warn("Could not load job questions:", err);
//     setJobQuestions([]);
//   }

//   // ── 8. Open dialog ──────────────────────────────────────────────────
//   setIsApplyDialogOpen(true);
// };

//   const resetApplicationState = () => {
//     setCriResult(null);
//     setCriChecked(false);
//     setSubmitAnyway(false);
//     setIsSubmitting(false);
//     setResumeText('');
//   };

//   const handleCheckResume = async () => {
//     if (!resumeText || resumeText.length < 100) {
//       alert('Please upload a readable PDF resume first.');
//       return;
//     }
//     if (!selectedJob?.id) {
//       alert('No job selected.');
//       return;
//     }

//     setCriLoading(true);
//     setCriResult(null);
//     setCriChecked(false);
//     setSubmitAnyway(false);

//     try {
//       const response = await fetch('http://localhost:3001/api/applications/precheck-resume', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           jobId: selectedJob.id,
//           resumeText: resumeText,
//         }),
//       });

//       const data = await response.json();

//       setCriResult({
//         color: data.color || 'YELLOW',
//         score: data.score ?? null,
//         totalPoints: data.totalPoints || 0,
//         maxPoints: data.maxPoints || 100,
//         breakdown: data.breakdown || {},
//       });
//       setCriChecked(true);
//     } catch (err) {
//       console.error('CRI check failed:', err);
//       setCriResult({
//         color: 'YELLOW',
//         summary: 'Resume check failed. You can still submit your application.',
//         strengths: [],
//         weaknesses: [],
//       });
//       setCriChecked(true);
//     } finally {
//       setCriLoading(false);
//     }
//   };

// // Allow submit if: CRI checked and passed, OR no resume text available (non-PDF or profile resume)
// const hasNoExtractableText = !resumeText || resumeText.length < 100;
// const canSubmit = (hasNoExtractableText && (applicationForm.resumeFile || applicationForm.resume)) ||
//   (criChecked && (
//     criResult?.color === 'GREEN' ||
//     ((criResult?.color === 'YELLOW' || criResult?.color === 'RED') && submitAnyway)
//   ));

//   const handleSubmitApplication = async () => {
//     if (!applicationForm.fullName || !applicationForm.email || !applicationForm.phone) {
//       alert("Please fill in all required fields (Name, Email, Phone)");
//       return;
//     }

//     setIsSubmitting(true);

//     try {
//       let resumeData: any = null;
//       let resumeTextToSave = resumeText;
//       let resumeUrl = '';

//       if (applicationForm.resumeFile) {
//         try {
//           const formData = new FormData();
//           formData.append('resume', applicationForm.resumeFile);
//           const uploadResponse = await fetch('http://localhost:3001/api/upload/resume', {
//             method: 'POST',
//             body: formData,
//           });
//           if (!uploadResponse.ok) throw new Error('Upload failed');
//           const uploadResult = await uploadResponse.json();
//           resumeUrl = uploadResult.url || '';

//           resumeData = {
//             name: applicationForm.resumeFile.name,
//             type: applicationForm.resumeFile.type,
//             size: applicationForm.resumeFile.size,
//             url: resumeUrl,
//             extractedText: resumeTextToSave,
//             uploadedDate: new Date().toISOString(),
//           };
//         } catch (error) {
//           console.error('❌ Resume upload error:', error);
//           alert("Error uploading resume. Please try again.");
//           setIsSubmitting(false);
//           return;
//         }
//       } else {
//         const userProfile = localStorage.getItem("userProfile");
//         if (userProfile) {
//           const profile = JSON.parse(userProfile);
//           if (profile.resumeData) {
//             resumeData = profile.resumeData;
//             resumeTextToSave = resumeData.extractedText || '';
//             resumeUrl = resumeData.url || applicationForm.resume || '';
//           }
//         }
//         resumeUrl = resumeUrl || applicationForm.resume || '';
//       }

//       if (!resumeUrl) {
//         alert("Please upload a resume before submitting.");
//         setIsSubmitting(false);
//         return;
//       }

//       console.log(`📤 Submitting application | resumeText length: ${resumeTextToSave.length}`);

//       const applicationToSave = {
//         jobId: selectedJob.id,
//         applicantName: applicationForm.fullName,
//         email: applicationForm.email,
//         phone: applicationForm.phone,
//         resume: resumeUrl,
//         resumeUrl: resumeUrl,
//         resumeText: resumeTextToSave,
//         resumeData: resumeData ? {
//           name: resumeData.name,
//           type: resumeData.type,
//           size: resumeData.size,
//           extractedText: resumeData.extractedText,
//           uploadedDate: resumeData.uploadedDate,
//         } : null,
//         coverLetter: applicationForm.coverLetter,
//         currentLocation: applicationForm.currentLocation,
//         experience: applicationForm.experience,
//         jobTitle: selectedJob.postingTitle,
//         department: selectedJob.departmentName,
//         location: selectedJob.location,
//         jobType: selectedJob.jobType,
//         salary: selectedJob.salary,
//         appliedDate: new Date().toISOString().split("T")[0],
//         status: "Under Review",
//         aiResumeQuality: criResult?.color?.toLowerCase() || 'yellow',
//       };

//       try {
//         await storageService.saveApplication(applicationToSave);
//       } catch (err: any) {
//         if (err?.code === 'ALREADY_APPLIED') {
//           setIsApplyDialogOpen(false);
//           alert('⚠️ You have already applied to this job!');
//           return;
//         }
//         throw err;
//       }

//       if (jobQuestions.length > 0 && Object.keys(questionAnswers).length > 0) {
//         const answers = jobQuestions
//           .filter(q => questionAnswers[q.id])
//           .map(q => ({ questionId: q.id, answerText: questionAnswers[q.id] }));

//         if (answers.length > 0) {
//           storageService.loadApplications().then(allApps => {
//             const savedApp = allApps.find(
//               (a: any) => a.email === applicationForm.email && a.jobId === selectedJob.id
//             );
//             if (savedApp?.id) {
//               fetch(`http://localhost:3001/api/applications/${savedApp.id}/answers`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify({ answers }),
//               })
//                 .then(r => r.ok
//                   ? console.log('✅ Answers submitted for scoring')
//                   : console.error('❌ Answer scoring failed:', r.status))
//                 .catch(err => console.error('Answer scoring error:', err));
//             }
//           }).catch(err => console.error('Could not load apps to find ID:', err));
//         }
//       }

//       setIsApplyDialogOpen(false);
//       setShowSuccess(true);
//       setAppliedJobIds(prev => new Set([...prev, selectedJob.id]));
//       setTimeout(() => setShowSuccess(false), 4000);

//       setApplicationForm({
//         fullName: "", email: "", phone: "", resume: "",
//         resumeFile: null, coverLetter: "", experience: "", currentLocation: "",
//       });
//       resetApplicationState();
//       setJobQuestions([]);
//       setQuestionAnswers({});

//     } catch (err) {
//       console.error('Submission error:', err);
//       alert('Failed to submit application. Please try again.');
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const filteredJobs = jobs.filter(job => {
//     if (!searchQuery.trim()) return true;
//     const q = searchQuery.toLowerCase();
//     return (
//       job.postingTitle?.toLowerCase().includes(q) ||
//       job.departmentName?.toLowerCase().includes(q) ||
//       job.requiredSkills?.toLowerCase().includes(q) ||
//       job.location?.toLowerCase().includes(q) ||
//       job.jobDescription?.toLowerCase().includes(q)
//     );
//   });

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Navbar */}
//       <nav className="bg-white border-b shadow-sm sticky top-0 z-50">
//         <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
//           <div className="flex items-center space-x-2">
//             <img src="/pristine-forests.jpg" alt="Pristine Forests" className="h-8 w-8 rounded object-cover" />
//             <span className="font-bold text-xl text-gray-900">Pristine Forests Recruit</span>
//           </div>
//           <div className="flex items-center space-x-6">
//             <Link href="/applicant" className="text-sm font-medium text-gray-900">Browse Jobs</Link>
//             <Link href="/applicant/applications" className="text-sm font-medium text-gray-600 hover:text-gray-900">My Applications</Link>
//             <Link href="/applicant/profile" className="text-sm font-medium text-gray-600 hover:text-gray-900">Profile</Link>
//             <div className="relative group">
//               <button onClick={handleLogout} className="p-2 hover:bg-gray-100 rounded-full">
//                 <LogOut className="h-5 w-5 text-gray-700" />
//               </button>
//               <div className="absolute right-0 top-full mt-1 bg-gray-900 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap">
//                 Logout
//               </div>
//             </div>
//           </div>
//         </div>
//       </nav>

//       <main className="max-w-7xl mx-auto px-6 py-8">
//         <div className="mb-8">
//           <h1 className="text-3xl font-bold text-gray-900 mb-2">Find Your Dream Job</h1>
//           <p className="text-gray-600">Discover opportunities that match your skills and interests</p>
//         </div>

//         {/* Search */}
//         <Card className="mb-8 shadow-sm">
//           <CardContent className="p-6">
//             <div className="flex gap-4">
//               <div className="flex-1 relative">
//                 <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
//                 <input
//                   type="text"
//                   placeholder="Search jobs by title, department, or skills..."
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//               </div>
//               <Button size="lg" className="px-8">
//                 <Filter className="h-5 w-5 mr-2" />
//                 Filters
//               </Button>
//             </div>
//           </CardContent>
//         </Card>

//         {/* Job Listings */}
//         <div className="space-y-4">
//           {filteredJobs.length === 0 ? (
//             <Card>
//               <CardContent className="p-12 text-center">
//                 <Briefcase className="h-16 w-16 mx-auto text-gray-300 mb-4" />
//                 <h3 className="text-xl font-semibold text-gray-900 mb-2">
//                   {searchQuery ? `No jobs found for "${searchQuery}"` : 'No Job Openings Available'}
//                 </h3>
//                 <p className="text-gray-600">
//                   {searchQuery ? 'Try a different search term.' : 'Check back later for new opportunities!'}
//                 </p>
//               </CardContent>
//             </Card>
//           ) : (
//             filteredJobs.map((job) => (
//               <Card key={job.id} className="hover:shadow-md transition-all duration-300">
//                 <CardContent className="p-6">
//                   <div className="flex items-start gap-4">
//                     <div className="h-12 w-12 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
//                       <Briefcase className="h-6 w-6 text-teal-600" />
//                     </div>
//                     <div className="flex-1">
//                       <h3 className="text-xl font-semibold text-gray-900 mb-1">{job.postingTitle}</h3>
//                       <p className="text-gray-600 font-medium mb-3">{job.departmentName}</p>
//                       <div className="flex flex-wrap gap-4 mb-3">
//                         <div className="flex items-center text-sm text-gray-600">
//                           <MapPin className="h-4 w-4 mr-1" />{job.location}
//                         </div>
//                         <div className="flex items-center text-sm text-gray-600">
//                           <Clock className="h-4 w-4 mr-1" />{job.jobType}
//                         </div>
//                         {job.salary !== "None" && (
//                           <div className="flex items-center text-sm text-gray-600">
//                             <DollarSign className="h-4 w-4 mr-1" />{job.salary}
//                           </div>
//                         )}
//                       </div>
//                       {job.jobDescription && (
//                         <div className="mb-4">
//                           <p className={`text-gray-600 whitespace-pre-wrap ${expandedDescriptions.has(job.id) ? '' : 'line-clamp-3'}`}>
//                             {job.jobDescription}
//                           </p>
//                           {job.jobDescription.length > 150 && (
//                             <button
//                               onClick={() => setExpandedDescriptions(prev => {
//                                 const s = new Set(prev);
//                                 s.has(job.id) ? s.delete(job.id) : s.add(job.id);
//                                 return s;
//                               })}
//                               className="text-teal-600 text-sm font-medium mt-1"
//                             >
//                               {expandedDescriptions.has(job.id) ? 'Show less' : 'Read more'}
//                             </button>
//                           )}
//                         </div>
//                       )}
//                       <div className="flex items-center justify-between">
//                         <div className="flex gap-2">
//                           <Badge variant="outline" className="text-xs">
//                             {job.numPositions} {job.numPositions === 1 ? "Position" : "Positions"}
//                           </Badge>
//                           {job.requiredSkills && (
//                             <Badge variant="outline" className="text-xs bg-teal-50 text-teal-700 border-teal-200">
//                               Skills: {job.requiredSkills.split(',')[0]}...
//                             </Badge>
//                           )}
//                         </div>
//                         <Button
//   className={appliedJobIds.has(job.id)
//     ? "bg-gray-400 cursor-not-allowed"
//     : "bg-teal-600 hover:bg-teal-700"}
//   onClick={() => !appliedJobIds.has(job.id) && handleApplyClick(job)}
//   disabled={appliedJobIds.has(job.id)}
// >
//   {appliedJobIds.has(job.id) ? "✓ Applied" : "Apply Now"}
// </Button>
//                       </div>
//                     </div>
//                   </div>
//                 </CardContent>
//               </Card>
//             ))
//           )}
//         </div>

//         {/* Success toast */}
//         {showSuccess && (
//           <div className="fixed bottom-4 right-4 bg-teal-600 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 z-50">
//             <CheckCircle className="h-5 w-5" />
//             <div>
//               <p className="font-semibold">Application Submitted!</p>
//               <p className="text-sm text-teal-100">Your application has been sent successfully</p>
//             </div>
//           </div>
//         )}
//       </main>

//       {/* Apply Dialog */}
//       <Dialog open={isApplyDialogOpen} onOpenChange={(open) => {
//         if (!open) resetApplicationState();
//         setIsApplyDialogOpen(open);
//       }}>
//         <DialogContent className="max-w-2xl bg-white text-gray-900 max-h-[90vh] overflow-y-auto">
//           <DialogHeader>
//             <DialogTitle className="text-xl text-gray-900">Apply for {selectedJob?.postingTitle}</DialogTitle>
//             <p className="text-sm text-gray-600 mt-1">{selectedJob?.departmentName} • {selectedJob?.location}</p>
//           </DialogHeader>

//           <div className="space-y-4 mt-4">
//             {/* Name + Email */}
//             <div className="grid grid-cols-2 gap-4">
//               <div>
//                 <Label className="text-gray-900">Full Name *</Label>
//                 <Input
//                   value={applicationForm.fullName}
//                   onChange={e => setApplicationForm({ ...applicationForm, fullName: e.target.value })}
//                   className="bg-white text-gray-900"
//                   placeholder="Enter your full name"
//                 />
//               </div>
//               <div>
//                 <Label className="text-gray-900">Email *</Label>
//                 <Input
//                   type="email"
//                   value={applicationForm.email}
//                   onChange={e => setApplicationForm({ ...applicationForm, email: e.target.value })}
//                   className="bg-white text-gray-900"
//                   placeholder="your.email@example.com"
//                 />
//               </div>
//             </div>

//             {/* Phone + Location */}
//             <div className="grid grid-cols-2 gap-4">
//               <div>
//                 <Label className="text-gray-900">Phone Number *</Label>
//                 <Input
//                   type="tel"
//                   value={applicationForm.phone}
//                   onChange={e => setApplicationForm({ ...applicationForm, phone: e.target.value })}
//                   className="bg-white text-gray-900"
//                   placeholder="+91 98765 43210"
//                 />
//               </div>
//               <div>
//                 <Label className="text-gray-900">Current Location</Label>
//                 <Input
//                   value={applicationForm.currentLocation}
//                   onChange={e => setApplicationForm({ ...applicationForm, currentLocation: e.target.value })}
//                   className="bg-white text-gray-900"
//                   placeholder="City, State"
//                 />
//               </div>
//             </div>

//             {/* Experience */}
//             <div>
//               <Label className="text-gray-900">Years of Experience</Label>
//               <select
//                 value={applicationForm.experience}
//                 onChange={e => setApplicationForm({ ...applicationForm, experience: e.target.value })}
//                 className="flex h-10 w-full rounded-md border border-input bg-white text-gray-900 px-3 py-2 text-sm"
//               >
//                 <option value="">Select experience</option>
//                 <option value="0-1 years">0-1 years</option>
//                 <option value="1-3 years">1-3 years</option>
//                 <option value="3-5 years">3-5 years</option>
//                 <option value="5-10 years">5-10 years</option>
//                 <option value="10+ years">10+ years</option>
//               </select>
//             </div>

//             {/* Resume Upload */}
//             <div>
//               <Label className="text-gray-900">Resume/CV</Label>
//               {!applicationForm.resumeFile && applicationForm.resume && (
//                 <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
//                   <div className="flex items-center gap-2 text-blue-700">
//                     <FileText className="h-4 w-4" />
//                     <span className="text-sm font-medium">Profile resume: {applicationForm.resume}</span>
//                   </div>
//                   <p className="text-xs text-blue-600 mt-1">Upload a different file to replace, or leave as-is.</p>
//                 </div>
//               )}
//               <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-teal-500 transition-colors">
//                 <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
//                 <p className="text-sm text-gray-600 mb-1">Click to upload or drag and drop</p>
//                 <p className="text-xs text-gray-500">PDF, DOC, DOCX (Max 5MB)</p>
//                 <Input
//                   type="file"
//                   accept=".pdf,.doc,.docx"
//                   onChange={async (e) => {
//                     const file = e.target.files?.[0];
//                     if (file) {
//                       if (file.size > 5 * 1024 * 1024) { alert("File must be < 5MB"); return; }
//                       setApplicationForm({ ...applicationForm, resume: file.name, resumeFile: file });
//                       setCriResult(null);
//                       setCriChecked(false);
//                       setSubmitAnyway(false);
//                       if (file.type === 'application/pdf') {
//                         const text = await extractTextFromPDF(file);
//                         setResumeText(text);
//                       } else {
//                         setResumeText('');
//                       }
//                     }
//                   }}
//                   className="hidden"
//                   id="resume-upload"
//                 />
//                 <label htmlFor="resume-upload" className="cursor-pointer">
//                   <Button type="button" variant="outline" className="mt-3"
//                     onClick={() => document.getElementById("resume-upload")?.click()}>
//                     Choose File
//                   </Button>
//                 </label>

//                 {applicationForm.resumeFile && (
//                   <div className="mt-3 p-2 bg-teal-50 rounded flex items-center justify-between">
//                     <p className="text-sm text-teal-600 font-medium">✓ {applicationForm.resume}</p>
//                     <button
//                       onClick={() => {
//                         setApplicationForm({ ...applicationForm, resume: "", resumeFile: null });
//                         setCriResult(null);
//                         setCriChecked(false);
//                         setSubmitAnyway(false);
//                         setResumeText('');
//                       }}
//                       className="text-red-500 hover:text-red-700 text-sm"
//                     >
//                       Remove
//                     </button>
//                   </div>
//                 )}

//                 {/* CRI Check Button */}
//                 {(applicationForm.resumeFile || applicationForm.resume) && (
//                   <div className="mt-3">
//                     <Button
//                       type="button"
//                       variant="outline"
//                       className="w-full border-blue-400 text-blue-600 hover:bg-blue-50"
//                       onClick={handleCheckResume}
//                       disabled={criLoading}
//                     >
//                       {criLoading ? (
//                         <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Analyzing resume...</>
//                       ) : (
//                         '🔍 Check My Resume Before Applying'
//                       )}
//                     </Button>
//                   </div>
//                 )}

//                 {/* CRI Result display */}
//                 {criChecked && criResult && (
//                   <div className={`rounded-lg border p-4 mt-4 text-left ${
//                     criResult.color === 'GREEN' ? 'bg-green-50 border-green-300'
//                     : criResult.color === 'RED' ? 'bg-red-50 border-red-300'
//                     : 'bg-yellow-50 border-yellow-300'
//                   }`}>
//                     {/* Score header */}
//                     <div className="flex items-center justify-between mb-3">
//                       <span className="font-semibold text-sm">
//                         {criResult.color === 'GREEN' ? '🟢 Strong Match'
//                         : criResult.color === 'RED' ? '🔴 Weak Match'
//                         : '🟡 Partial Match'}
//                         {criResult.score != null && ` — ${criResult.score}/10`}
//                       </span>
//                       {criResult.totalPoints != null && (
//                         <span className="text-xs font-bold px-2 py-1 rounded-full bg-white border">
//                           {criResult.totalPoints}/{criResult.maxPoints} pts
//                         </span>
//                       )}
//                     </div>

//                     {/* Breakdown table */}
//                     {criResult.breakdown && Object.keys(criResult.breakdown).length > 0 && (
//                       <div className="bg-white rounded p-2 border border-gray-200 mb-3">
//                         <p className="text-xs font-semibold text-gray-600 mb-2">📊 Score Breakdown:</p>
//                         {Object.entries(criResult.breakdown).map(([key, val]: any) => (
//                           <div key={key} className="flex justify-between items-center text-xs py-1 border-b border-gray-100 last:border-0">
//                             <span className="capitalize font-medium text-gray-700 w-20">{key}</span>
//                             <span className="text-gray-500 flex-1 mx-2 truncate">{val.reason}</span>
//                             <span className="font-bold text-gray-800">{val.points} pts</span>
//                           </div>
//                         ))}
//                         <div className="flex justify-between text-xs font-bold mt-1 pt-1 border-t border-gray-300">
//                           <span>Total</span>
//                           <span>{criResult.totalPoints}/{criResult.maxPoints} → {criResult.score}/10</span>
//                         </div>
//                       </div>
//                     )}

//                     {/* Submit anyway */}
//                     {(criResult.color === 'YELLOW' || criResult.color === 'RED') && !submitAnyway && (
//                       <div className="mt-2 flex items-center gap-3">
//                         <p className="text-xs text-gray-600">
//                           {criResult.color === 'RED'
//                             ? 'Your resume has significant gaps for this role.'
//                             : 'Some gaps found. You can still apply.'}
//                         </p>
//                         <button
//                           onClick={() => setSubmitAnyway(true)}
//                           className="text-xs bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded font-medium whitespace-nowrap"
//                         >
//                           Submit Anyway
//                         </button>
//                       </div>
//                     )}
//                     {(criResult.color === 'YELLOW' || criResult.color === 'RED') && submitAnyway && (
//                       <p className="text-xs text-green-700 mt-2 font-medium">✅ You can now submit.</p>
//                     )}
//                   </div>
//                 )}
//               </div>
//             </div>

//             {/* Cover Letter */}
//             <div>
//               <Label className="text-gray-900">Cover Letter (Optional)</Label>
//               <textarea
//                 value={applicationForm.coverLetter}
//                 onChange={e => setApplicationForm({ ...applicationForm, coverLetter: e.target.value })}
//                 className="flex min-h-[100px] w-full rounded-md border border-input bg-white text-gray-900 px-3 py-2 text-sm"
//                 placeholder="Tell us why you're a great fit..."
//               />
//             </div>

//             {/* Job Questions */}
//             {jobQuestions.length > 0 && (
//               <div className="space-y-4 pt-2 border-t">
//                 <h3 className="font-semibold text-gray-900 mt-3">Application Questions</h3>
//                 {jobQuestions.map((q: any) => (
//                   <div key={q.id} className="space-y-1">
//                     <Label className="text-gray-900">
//                       {q.question}
//                       {q.isRequired && <span className="text-red-500 ml-1">*</span>}
//                     </Label>
//                     {q.questionType === 'YES_NO' ? (
//                       <select
//                         value={questionAnswers[q.id] || ''}
//                         onChange={e => setQuestionAnswers({ ...questionAnswers, [q.id]: e.target.value })}
//                         className="w-full h-10 px-3 border rounded-md bg-white text-gray-900 text-sm"
//                       >
//                         <option value="">Select an answer</option>
//                         <option value="Yes">Yes</option>
//                         <option value="No">No</option>
//                       </select>
//                     ) : (
//                       <textarea
//                         value={questionAnswers[q.id] || ''}
//                         onChange={e => setQuestionAnswers({ ...questionAnswers, [q.id]: e.target.value })}
//                         className="w-full min-h-[80px] px-3 py-2 border rounded-md bg-white text-gray-900 text-sm"
//                         placeholder="Type your answer here..."
//                       />
//                     )}
//                   </div>
//                 ))}
//               </div>
//             )}

//             {/* Submit button with CRI gate */}
//             <div className="flex justify-end gap-3 pt-4 border-t">
//               <Button variant="outline" onClick={() => {
//                 resetApplicationState();
//                 setIsApplyDialogOpen(false);
//               }}>
//                 Cancel
//               </Button>
//               <button
//                 onClick={handleSubmitApplication}
//                 disabled={!canSubmit || isSubmitting}
//                 className={`px-4 py-2 rounded font-medium transition-colors ${
//                   canSubmit && !isSubmitting
//                     ? 'bg-teal-600 hover:bg-teal-700 text-white'
//                     : 'bg-gray-300 text-gray-500 cursor-not-allowed'
//                 }`}
//               >
//                 {isSubmitting ? (
//                   <span className="flex items-center gap-2">
//                     <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
//                   </span>
//                 ) : (!criChecked && !hasNoExtractableText) ? (
//   'Check Your Resume First'
// ) : (
//                   'Submit Application'
//                 )}
//               </button>
//             </div>
//           </div>
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// }

"use client";
import api from "@/lib/api";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Briefcase, MapPin, Clock, DollarSign, Search,
  Filter, LogOut, Upload, CheckCircle, FileText, Loader2
} from "lucide-react";
import storageService from "@/lib/storage";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

// ── PDF text extraction ────────────────────────────────────────────────────────
const extractTextFromPDF = async (file: File): Promise<string> => {
  try {
    const pdfjsLib = await import('pdfjs-dist');
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer, verbosity: 0 });
    const pdf = await loadingTask.promise;
    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      fullText += textContent.items.map((item: any) => item.str).join(' ') + '\n';
    }
    console.log('✅ Extracted', fullText.trim().length, 'characters');
    return fullText.trim();
  } catch (error) {
    console.error('❌ PDF extraction failed:', error);
    return '';
  }
};

export default function ApplicantPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<any[]>([]);
  const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [expandedDescriptions, setExpandedDescriptions] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedJobIds, setAppliedJobIds] = useState<Set<string>>(new Set());

  // ── CRI state ──────────────────────────────────────────────────────────────
  const [criResult, setCriResult] = useState<{
    color: 'GREEN' | 'YELLOW' | 'RED' | null;
    score?: number | null;
    totalPoints?: number;
    maxPoints?: number;
    breakdown?: Record<string, { points: number; reason: string }>;
    summary?: string;
    strengths?: string[];
    weaknesses?: string[];
  } | null>(null);
  const [criLoading, setCriLoading] = useState(false);
  const [criChecked, setCriChecked] = useState(false);
  const [submitAnyway, setSubmitAnyway] = useState(false);

  const [resumeText, setResumeText] = useState('');
  const [jobQuestions, setJobQuestions] = useState<any[]>([]);
  const [questionAnswers, setQuestionAnswers] = useState<Record<string, string>>({});

  const [applicationForm, setApplicationForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    resume: "",
    resumeFile: null as File | null,
    coverLetter: "",
    experience: "",
    currentLocation: "",
  });

  // ── On mount: load jobs + applied job IDs from DB ──────────────────────────
  useEffect(() => {
    (async () => {
      const userType = localStorage.getItem("userType");
      if (userType !== "applicant") {
        router.push("/login");
        return;
      }

      try {
        const apiJobs = await api.jobs.getAll(false);
        setJobs(apiJobs.map((job: any) => ({
          id: job.id,
          postingTitle: job.title,
          departmentName: job.department,
          location: job.location,
          jobType: job.type === 'FULL_TIME' ? 'Full time' : job.type,
          numPositions: job.numberOfPositions || 1,
          jobDescription: job.fullDescription,
          requiredSkills: job.requirements?.skills?.join(', ') || '',
          salary: job.ctcRange || 'None',
          isActive: job.isActive,
          scoringCriteria: job.scoringCriteria,
        })));
      } catch (err) {
        console.error('Failed to load jobs from API:', err);
      }

      // Load applied job IDs from DB
      try {
        const token = localStorage.getItem("token");
        if (token && token !== "admin-token-bypass") {
          const appsRes = await fetch(`${BACKEND}/api/applications`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (appsRes.ok) {
            const allApps = await appsRes.json();
            setAppliedJobIds(new Set(allApps.map((a: any) => a.jobId)));
          }
        }
      } catch (err) {
        console.warn("Could not load applied jobs from DB");
      }
    })();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("userType");
    router.push("/login");
  };

  // ── Open apply dialog — loads profile from DB ──────────────────────────────
  const handleApplyClick = async (job: any) => {
    // 1. Check already applied from DB
    try {
      const token = localStorage.getItem("token");
      if (token && token !== "admin-token-bypass") {
        const appsRes = await fetch(`${BACKEND}/api/applications`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (appsRes.ok) {
          const allApps = await appsRes.json();
          if (allApps.some((a: any) => a.jobId === job.id)) {
            alert("⚠️ You have already applied to this job!");
            return;
          }
        }
      }
    } catch (err) {
      console.warn("Could not check existing applications:", err);
    }

    setSelectedJob(job);
    resetApplicationState();
    setJobQuestions([]);
    setQuestionAnswers({});

    // 2. Load profile from DB (not localStorage)
    try {
      const token = localStorage.getItem("token");
      if (token && token !== "admin-token-bypass") {
        const meRes = await fetch(`${BACKEND}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (meRes.ok) {
          const me = await meRes.json();
          setApplicationForm({
            fullName: me.fullName || "",
            email: me.email || "",
            phone: me.phone || "",
            resume: me.resumeFilename || "",
            resumeFile: null,
            coverLetter: "",
            experience: me.yearsOfExperience || "",
            currentLocation: me.location || "",
          });

          // Load resume text from DB profile
          if (me.resumeText && me.resumeText.length > 100) {
            setResumeText(me.resumeText);
            console.log("✅ Loaded resume text from DB:", me.resumeText.length, "chars");
          }
        }
      }
    } catch (err) {
      console.warn("Could not fetch profile from backend:", err);
      // fallback to localStorage minimal info
      setApplicationForm({
        fullName: localStorage.getItem("registeredName") || "",
        email: localStorage.getItem("registeredEmail") || "",
        phone: "",
        resume: "",
        resumeFile: null,
        coverLetter: "",
        experience: "",
        currentLocation: "",
      });
    }

    // 3. Fetch job questions from DB
    try {
      const token = localStorage.getItem("token");
      const headers: any = { "Content-Type": "application/json" };
      if (token && token !== "admin-token-bypass") headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch(`${BACKEND}/api/jobs/${job.id}/questions`, { headers });
      if (res.ok) {
        const questions = await res.json();
        setJobQuestions(questions);
      }
    } catch (err) {
      console.warn("Could not load job questions:", err);
      setJobQuestions([]);
    }

    setIsApplyDialogOpen(true);
  };

  const resetApplicationState = () => {
    setCriResult(null);
    setCriChecked(false);
    setSubmitAnyway(false);
    setIsSubmitting(false);
    setResumeText('');
  };

  const handleCheckResume = async () => {
    if (!resumeText || resumeText.length < 100) {
      alert('Please upload a readable PDF resume first.');
      return;
    }
    if (!selectedJob?.id) return;

    setCriLoading(true);
    setCriResult(null);
    setCriChecked(false);
    setSubmitAnyway(false);

    try {
      const response = await fetch(`${BACKEND}/api/applications/precheck-resume`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: selectedJob.id, resumeText }),
      });
      const data = await response.json();
      setCriResult({
        color: data.color || 'YELLOW',
        score: data.score ?? null,
        totalPoints: data.totalPoints || 0,
        maxPoints: data.maxPoints || 100,
        breakdown: data.breakdown || {},
      });
      setCriChecked(true);
    } catch (err) {
      setCriResult({ color: 'YELLOW', summary: 'Resume check failed. You can still submit.', strengths: [], weaknesses: [] });
      setCriChecked(true);
    } finally {
      setCriLoading(false);
    }
  };

  const hasNoExtractableText = !resumeText || resumeText.length < 100;
  const canSubmit =
    (hasNoExtractableText && (applicationForm.resumeFile || applicationForm.resume)) ||
    (criChecked && (
      criResult?.color === 'GREEN' ||
      ((criResult?.color === 'YELLOW' || criResult?.color === 'RED') && submitAnyway)
    ));

  // ── Submit application ─────────────────────────────────────────────────────
  const handleSubmitApplication = async () => {
    if (!applicationForm.fullName || !applicationForm.email || !applicationForm.phone) {
      alert("Please fill in all required fields (Name, Email, Phone)");
      return;
    }

    setIsSubmitting(true);

    try {
      let resumeUrl = '';
      let resumeTextToSave = resumeText;

      if (applicationForm.resumeFile) {
        // Upload new resume file
        try {
          const formData = new FormData();
          formData.append('resume', applicationForm.resumeFile);
          const uploadResponse = await fetch(`${BACKEND}/api/upload/resume`, {
            method: 'POST',
            body: formData,
          });
          if (!uploadResponse.ok) throw new Error('Upload failed');
          const uploadResult = await uploadResponse.json();
          resumeUrl = uploadResult.url || '';
        } catch (error) {
          console.error('❌ Resume upload error:', error);
          alert("Error uploading resume. Please try again.");
          setIsSubmitting(false);
          return;
        }
      } else if (applicationForm.resume) {
        // Use resume filename from profile (already saved in DB)
        resumeUrl = applicationForm.resume;
      }

      if (!resumeUrl) {
        alert("Please upload a resume before submitting.");
        setIsSubmitting(false);
        return;
      }

      console.log(`📤 Submitting | resumeText length: ${resumeTextToSave.length}`);

      const applicationToSave = {
        jobId: selectedJob.id,
        applicantName: applicationForm.fullName,
        email: applicationForm.email,
        phone: applicationForm.phone,
        resume: resumeUrl,
        resumeUrl: resumeUrl,
        resumeText: resumeTextToSave,
        coverLetter: applicationForm.coverLetter,
        currentLocation: applicationForm.currentLocation,
        experience: applicationForm.experience,
        jobTitle: selectedJob.postingTitle,
        department: selectedJob.departmentName,
        location: selectedJob.location,
        jobType: selectedJob.jobType,
        salary: selectedJob.salary,
        appliedDate: new Date().toISOString().split("T")[0],
        status: "Under Review",
        aiResumeQuality: criResult?.color?.toLowerCase() || 'yellow',
      };

      // Save application to DB via storageService
      try {
        await storageService.saveApplication(applicationToSave);
      } catch (err: any) {
        if (err?.code === 'ALREADY_APPLIED') {
          setIsApplyDialogOpen(false);
          alert('⚠️ You have already applied to this job!');
          return;
        }
        throw err;
      }

      // Submit answers (fire and forget)
      if (jobQuestions.length > 0 && Object.keys(questionAnswers).length > 0) {
        const answers = jobQuestions
          .filter(q => questionAnswers[q.id])
          .map(q => ({ questionId: q.id, answerText: questionAnswers[q.id] }));

        if (answers.length > 0) {
          storageService.loadApplications().then(allApps => {
            const savedApp = allApps.find(
              (a: any) => a.email === applicationForm.email && a.jobId === selectedJob.id
            );
            if (savedApp?.id) {
              fetch(`${BACKEND}/api/applications/${savedApp.id}/answers`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ answers }),
              }).catch(err => console.error('Answer scoring error:', err));
            }
          }).catch(() => {});
        }
      }

      setIsApplyDialogOpen(false);
      setShowSuccess(true);
      setAppliedJobIds(prev => new Set([...prev, selectedJob.id]));
      setTimeout(() => setShowSuccess(false), 4000);

      setApplicationForm({
        fullName: "", email: "", phone: "", resume: "",
        resumeFile: null, coverLetter: "", experience: "", currentLocation: "",
      });
      resetApplicationState();
      setJobQuestions([]);
      setQuestionAnswers({});

    } catch (err) {
      console.error('Submission error:', err);
      alert('Failed to submit application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredJobs = jobs.filter(job => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      job.postingTitle?.toLowerCase().includes(q) ||
      job.departmentName?.toLowerCase().includes(q) ||
      job.requiredSkills?.toLowerCase().includes(q) ||
      job.location?.toLowerCase().includes(q) ||
      job.jobDescription?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <img src="/pristine-forests.jpg" alt="Pristine Forests" className="h-8 w-8 rounded object-cover" />
            <span className="font-bold text-xl text-gray-900">Pristine Forests Recruit</span>
          </div>
          <div className="flex items-center space-x-6">
            <Link href="/applicant" className="text-sm font-medium text-gray-900">Browse Jobs</Link>
            <Link href="/applicant/applications" className="text-sm font-medium text-gray-600 hover:text-gray-900">My Applications</Link>
            <Link href="/applicant/profile" className="text-sm font-medium text-gray-600 hover:text-gray-900">Profile</Link>
            <div className="relative group">
              <button onClick={handleLogout} className="p-2 hover:bg-gray-100 rounded-full">
                <LogOut className="h-5 w-5 text-gray-700" />
              </button>
              <div className="absolute right-0 top-full mt-1 bg-gray-900 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap">
                Logout
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Find Your Dream Job</h1>
          <p className="text-gray-600">Discover opportunities that match your skills and interests</p>
        </div>

        {/* Search */}
        <Card className="mb-8 shadow-sm">
          <CardContent className="p-6">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search jobs by title, department, or skills..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <Button size="lg" className="px-8">
                <Filter className="h-5 w-5 mr-2" />Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Job Listings */}
        <div className="space-y-4">
          {filteredJobs.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Briefcase className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {searchQuery ? `No jobs found for "${searchQuery}"` : 'No Job Openings Available'}
                </h3>
                <p className="text-gray-600">
                  {searchQuery ? 'Try a different search term.' : 'Check back later for new opportunities!'}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredJobs.map((job) => (
              <Card key={job.id} className="hover:shadow-md transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Briefcase className="h-6 w-6 text-teal-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900 mb-1">{job.postingTitle}</h3>
                      <p className="text-gray-600 font-medium mb-3">{job.departmentName}</p>
                      <div className="flex flex-wrap gap-4 mb-3">
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="h-4 w-4 mr-1" />{job.location}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Clock className="h-4 w-4 mr-1" />{job.jobType}
                        </div>
                        {job.salary !== "None" && (
                          <div className="flex items-center text-sm text-gray-600">
                            <DollarSign className="h-4 w-4 mr-1" />{job.salary}
                          </div>
                        )}
                      </div>
                      {job.jobDescription && (
                        <div className="mb-4">
                          <p className={`text-gray-600 whitespace-pre-wrap ${expandedDescriptions.has(job.id) ? '' : 'line-clamp-3'}`}>
                            {job.jobDescription}
                          </p>
                          {job.jobDescription.length > 150 && (
                            <button
                              onClick={() => setExpandedDescriptions(prev => {
                                const s = new Set(prev);
                                s.has(job.id) ? s.delete(job.id) : s.add(job.id);
                                return s;
                              })}
                              className="text-teal-600 text-sm font-medium mt-1"
                            >
                              {expandedDescriptions.has(job.id) ? 'Show less' : 'Read more'}
                            </button>
                          )}
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <div className="flex gap-2">
                          <Badge variant="outline" className="text-xs">
                            {job.numPositions} {job.numPositions === 1 ? "Position" : "Positions"}
                          </Badge>
                          {job.requiredSkills && (
                            <Badge variant="outline" className="text-xs bg-teal-50 text-teal-700 border-teal-200">
                              Skills: {job.requiredSkills.split(',')[0]}...
                            </Badge>
                          )}
                        </div>
                        <Button
                          className={appliedJobIds.has(job.id) ? "bg-gray-400 cursor-not-allowed" : "bg-teal-600 hover:bg-teal-700"}
                          onClick={() => !appliedJobIds.has(job.id) && handleApplyClick(job)}
                          disabled={appliedJobIds.has(job.id)}
                        >
                          {appliedJobIds.has(job.id) ? "✓ Applied" : "Apply Now"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Success toast */}
        {showSuccess && (
          <div className="fixed bottom-4 right-4 bg-teal-600 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 z-50">
            <CheckCircle className="h-5 w-5" />
            <div>
              <p className="font-semibold">Application Submitted!</p>
              <p className="text-sm text-teal-100">Your application has been sent successfully</p>
            </div>
          </div>
        )}
      </main>

      {/* Apply Dialog */}
      <Dialog open={isApplyDialogOpen} onOpenChange={(open) => {
        if (!open) resetApplicationState();
        setIsApplyDialogOpen(open);
      }}>
        <DialogContent className="max-w-2xl bg-white text-gray-900 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl text-gray-900">Apply for {selectedJob?.postingTitle}</DialogTitle>
            <p className="text-sm text-gray-600 mt-1">{selectedJob?.departmentName} • {selectedJob?.location}</p>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {/* Name + Email */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Full Name *</Label>
                <Input value={applicationForm.fullName} onChange={e => setApplicationForm({ ...applicationForm, fullName: e.target.value })} placeholder="Your full name" />
              </div>
              <div>
                <Label>Email *</Label>
                <Input type="email" value={applicationForm.email} onChange={e => setApplicationForm({ ...applicationForm, email: e.target.value })} placeholder="your@email.com" />
              </div>
            </div>

            {/* Phone + Location */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Phone Number *</Label>
                <Input type="tel" value={applicationForm.phone} onChange={e => setApplicationForm({ ...applicationForm, phone: e.target.value })} placeholder="+91 98765 43210" />
              </div>
              <div>
                <Label>Current Location</Label>
                <Input value={applicationForm.currentLocation} onChange={e => setApplicationForm({ ...applicationForm, currentLocation: e.target.value })} placeholder="City, State" />
              </div>
            </div>

            {/* Experience */}
            <div>
              <Label>Years of Experience</Label>
              <select
                value={applicationForm.experience}
                onChange={e => setApplicationForm({ ...applicationForm, experience: e.target.value })}
                className="flex h-10 w-full rounded-md border border-input bg-white text-gray-900 px-3 py-2 text-sm"
              >
                <option value="">Select experience</option>
                <option value="0-1 years">0-1 years</option>
                <option value="1-3 years">1-3 years</option>
                <option value="3-5 years">3-5 years</option>
                <option value="5-10 years">5-10 years</option>
                <option value="10+ years">10+ years</option>
              </select>
            </div>

            {/* Resume Upload */}
            <div>
              <Label>Resume/CV</Label>
              {/* Show DB resume if no new file selected */}
              {!applicationForm.resumeFile && applicationForm.resume && (
                <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center gap-2 text-blue-700">
                    <FileText className="h-4 w-4" />
                    <span className="text-sm font-medium">Resume from profile: {applicationForm.resume}</span>
                    {resumeText && <span className="text-xs text-green-600">✅ AI-ready</span>}
                  </div>
                  <p className="text-xs text-blue-600 mt-1">Upload a different file to replace, or leave as-is.</p>
                </div>
              )}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-teal-500 transition-colors">
                <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-gray-600 mb-1">Click to upload or drag and drop</p>
                <p className="text-xs text-gray-500">PDF, DOC, DOCX (Max 5MB)</p>
                <Input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.size > 5 * 1024 * 1024) { alert("File must be < 5MB"); return; }
                      setApplicationForm({ ...applicationForm, resume: file.name, resumeFile: file });
                      setCriResult(null); setCriChecked(false); setSubmitAnyway(false);
                      if (file.type === 'application/pdf') {
                        const text = await extractTextFromPDF(file);
                        setResumeText(text);
                      } else {
                        setResumeText('');
                      }
                    }
                  }}
                  className="hidden"
                  id="resume-upload"
                />
                <label htmlFor="resume-upload" className="cursor-pointer">
                  <Button type="button" variant="outline" className="mt-3"
                    onClick={() => document.getElementById("resume-upload")?.click()}>
                    Choose File
                  </Button>
                </label>

                {applicationForm.resumeFile && (
                  <div className="mt-3 p-2 bg-teal-50 rounded flex items-center justify-between">
                    <p className="text-sm text-teal-600 font-medium">✓ {applicationForm.resume}</p>
                    <button
                      onClick={() => {
                        setApplicationForm({ ...applicationForm, resume: "", resumeFile: null });
                        setCriResult(null); setCriChecked(false); setSubmitAnyway(false); setResumeText('');
                      }}
                      className="text-red-500 hover:text-red-700 text-sm"
                    >Remove</button>
                  </div>
                )}

                {/* CRI Check Button */}
                {(applicationForm.resumeFile || applicationForm.resume) && (
                  <div className="mt-3">
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full border-blue-400 text-blue-600 hover:bg-blue-50"
                      onClick={handleCheckResume}
                      disabled={criLoading}
                    >
                      {criLoading
                        ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Analyzing resume...</>
                        : '🔍 Check My Resume Before Applying'}
                    </Button>
                  </div>
                )}

                {/* CRI Result */}
                {criChecked && criResult && (
                  <div className={`rounded-lg border p-4 mt-4 text-left ${
                    criResult.color === 'GREEN' ? 'bg-green-50 border-green-300'
                    : criResult.color === 'RED' ? 'bg-red-50 border-red-300'
                    : 'bg-yellow-50 border-yellow-300'
                  }`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold text-sm">
                        {criResult.color === 'GREEN' ? '🟢 Strong Match'
                        : criResult.color === 'RED' ? '🔴 Weak Match'
                        : '🟡 Partial Match'}
                        {criResult.score != null && ` — ${criResult.score}/10`}
                      </span>
                      {criResult.totalPoints != null && (
                        <span className="text-xs font-bold px-2 py-1 rounded-full bg-white border">
                          {criResult.totalPoints}/{criResult.maxPoints} pts
                        </span>
                      )}
                    </div>
                    {criResult.breakdown && Object.keys(criResult.breakdown).length > 0 && (
                      <div className="bg-white rounded p-2 border border-gray-200 mb-3">
                        <p className="text-xs font-semibold text-gray-600 mb-2">📊 Score Breakdown:</p>
                        {Object.entries(criResult.breakdown).map(([key, val]: any) => (
                          <div key={key} className="flex justify-between items-center text-xs py-1 border-b border-gray-100 last:border-0">
                            <span className="capitalize font-medium text-gray-700 w-20">{key}</span>
                            <span className="text-gray-500 flex-1 mx-2 truncate">{val.reason}</span>
                            <span className="font-bold text-gray-800">{val.points} pts</span>
                          </div>
                        ))}
                        <div className="flex justify-between text-xs font-bold mt-1 pt-1 border-t border-gray-300">
                          <span>Total</span>
                          <span>{criResult.totalPoints}/{criResult.maxPoints} → {criResult.score}/10</span>
                        </div>
                      </div>
                    )}
                    {(criResult.color === 'YELLOW' || criResult.color === 'RED') && !submitAnyway && (
                      <div className="mt-2 flex items-center gap-3">
                        <p className="text-xs text-gray-600">
                          {criResult.color === 'RED' ? 'Your resume has significant gaps for this role.' : 'Some gaps found. You can still apply.'}
                        </p>
                        <button onClick={() => setSubmitAnyway(true)} className="text-xs bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded font-medium whitespace-nowrap">
                          Submit Anyway
                        </button>
                      </div>
                    )}
                    {(criResult.color === 'YELLOW' || criResult.color === 'RED') && submitAnyway && (
                      <p className="text-xs text-green-700 mt-2 font-medium">✅ You can now submit.</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Cover Letter */}
            <div>
              <Label>Cover Letter (Optional)</Label>
              <textarea
                value={applicationForm.coverLetter}
                onChange={e => setApplicationForm({ ...applicationForm, coverLetter: e.target.value })}
                className="flex min-h-[100px] w-full rounded-md border border-input bg-white text-gray-900 px-3 py-2 text-sm"
                placeholder="Tell us why you're a great fit..."
              />
            </div>

            {/* Job Questions */}
            {jobQuestions.length > 0 && (
              <div className="space-y-4 pt-2 border-t">
                <h3 className="font-semibold text-gray-900 mt-3">Application Questions</h3>
                {jobQuestions.map((q: any) => (
                  <div key={q.id} className="space-y-1">
                    <Label>{q.question}{q.isRequired && <span className="text-red-500 ml-1">*</span>}</Label>
                    {q.questionType === 'YES_NO' ? (
                      <select
                        value={questionAnswers[q.id] || ''}
                        onChange={e => setQuestionAnswers({ ...questionAnswers, [q.id]: e.target.value })}
                        className="w-full h-10 px-3 border rounded-md bg-white text-gray-900 text-sm"
                      >
                        <option value="">Select an answer</option>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                    ) : (
                      <textarea
                        value={questionAnswers[q.id] || ''}
                        onChange={e => setQuestionAnswers({ ...questionAnswers, [q.id]: e.target.value })}
                        className="w-full min-h-[80px] px-3 py-2 border rounded-md bg-white text-gray-900 text-sm"
                        placeholder="Type your answer here..."
                      />
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Submit */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="outline" onClick={() => { resetApplicationState(); setIsApplyDialogOpen(false); }}>
                Cancel
              </Button>
              <button
                onClick={handleSubmitApplication}
                disabled={!canSubmit || isSubmitting}
                className={`px-4 py-2 rounded font-medium transition-colors ${
                  canSubmit && !isSubmitting
                    ? 'bg-teal-600 hover:bg-teal-700 text-white'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Submitting...</span>
                ) : (!criChecked && !hasNoExtractableText) ? 'Check Your Resume First' : 'Submit Application'}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}