// "use client";
// import api from "@/lib/api";
// import { useState, useEffect } from "react";
// import type { ReactElement } from "react";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Badge } from "@/components/ui/badge";
// import { Label } from "@/components/ui/label";
// import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
// import { Navbar } from "@/components/layout/Navbar";
// import { Search, Filter, Mail, Phone, MapPin, Download, Eye, Star, Briefcase, Calendar, User, FileText, Award, Trash2, Sparkles, Loader2, Database } from "lucide-react";
// import storageService from "@/lib/storage";

// const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

// const getStatusColor = (status: string) => {
//   switch (status) {
//     case "New Application": return "bg-purple-100 text-purple-700";
//     case "Under Review": return "bg-yellow-100 text-yellow-700";
//     case "Review Completed": return "bg-blue-100 text-blue-700";
//     case "Shortlisted": return "bg-green-100 text-green-700";
//     case "Interview Scheduled": return "bg-blue-100 text-blue-700";
//     case "Offer Extended": return "bg-green-100 text-green-700";
//     case "Hired": return "bg-emerald-100 text-emerald-700";
//     case "Rejected": return "bg-red-100 text-red-700";
//     default: return "bg-gray-100 text-gray-700";
//   }
// };

// export default function CandidatesPage() {
//   const [candidates, setCandidates] = useState<any[]>([]);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [selectedStatus, setSelectedStatus] = useState("All");
//   const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);
//   const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
//   const [selectedCandidate, setSelectedCandidate] = useState<any>(null);
//   const [isAnalyzing, setIsAnalyzing] = useState(false);
//   const [userRole, setUserRole] = useState("ADMIN");
//   const [interviewFormData, setInterviewFormData] = useState({
//     date: "", time: "", interviewer: "", location: "",
//   });

//   // ── per-profile state ──────────────────────────────────────────────────────
//   const [answerScore, setAnswerScore] = useState<number | null>(null);
//   const [answerSummary, setAnswerSummary] = useState<string | null>(null);
//   const [answerScores, setAnswerScores] = useState<any[]>([]);
//   const [answers, setAnswers] = useState<any[]>([]);
//   const [resumeScore, setResumeScore] = useState<number | null>(null);
//   const [resumeSummary, setResumeSummary] = useState<string | null>(null);
//   const [resumeStrengths, setResumeStrengths] = useState<string[]>([]);
//   const [resumeFlag, setResumeFlag] = useState<string | null>(null);
//   const [combinedScore, setCombinedScore] = useState<number | null>(null);
//   const [currentAppId, setCurrentAppId] = useState<string | null>(null);

//   useEffect(() => {
//     async function loadData() {
//       try {
//         const role = localStorage.getItem("userRole") || "ADMIN";
//         setUserRole(role);

//         const cachedApps = localStorage.getItem('applications');
//         if (cachedApps) {
//           const cached = JSON.parse(cachedApps);
//           setCandidates([...cached].sort((a, b) => {
//             const scoreA = a.score ?? a.aiScore ?? -1;
//             const scoreB = b.score ?? b.aiScore ?? -1;
//             return scoreB - scoreA;
//           }));
//         }

//         const [applications, interviews] = await Promise.all([
//           storageService.loadApplications(),
//           storageService.loadInterviews()
//         ]);

//         const candidatesWithInterviews = new Set(interviews.map((i: any) => i.candidateName));
//         let needsUpdate = false;
//         const cleanedApps = applications.map((app: any) => {
//           if (app.status === "Interview Scheduled" && !candidatesWithInterviews.has(app.applicantName)) {
//             needsUpdate = true;
//             return { ...app, status: "Under Review" };
//           }
//           return app;
//         });

//         // Only update localStorage cache, not DB (these are already correct in DB)
//         if (needsUpdate) await storageService.saveApplications(cleanedApps);

//         setCandidates([...cleanedApps].sort((a, b) => {
//           const scoreA = a.score ?? a.aiScore ?? -1;
//           const scoreB = b.score ?? b.aiScore ?? -1;
//           return scoreB - scoreA;
//         }));
//       } catch (error) {
//         console.error('❌ Failed to load data:', error);
//         if (!localStorage.getItem('applications')) {
//           alert('⚠️ Unable to connect to database. Please check if Docker containers are running.');
//         }
//       }
//     }
//     loadData();
//   }, []);

//   const filteredCandidates = candidates.filter(candidate => {
//     const matchesSearch =
//       candidate.applicantName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       candidate.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       candidate.jobTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       (candidate.skills && candidate.skills.toLowerCase().includes(searchQuery.toLowerCase()));
//     const activeCandidate = candidate.status === "Under Review" || candidate.status === "Review Completed";
//     return matchesSearch && (selectedStatus === "All" ? activeCandidate : candidate.status === selectedStatus);
//   });

//   // ── handleViewProfile ──────────────────────────────────────────────────────
//   const handleViewProfile = async (candidate: any) => {
//     setSelectedCandidate(candidate);
//     setIsProfileDialogOpen(true);

//     setAnswerScore(null);
//     setAnswerSummary(null);
//     setAnswerScores([]);
//     setAnswers([]);
//     setResumeScore(null);
//     setResumeSummary(null);
//     setResumeStrengths([]);
//     setResumeFlag(null);
//     setCombinedScore(null);
//     setCurrentAppId(null);
//     setIsAnalyzing(false);

//     try {
//       const allApps = await api.applications.getAll();

//       const realApp =
//         allApps.find((a: any) =>
//           a.applicant?.email === candidate.email &&
//           a.job?.title?.toLowerCase() === candidate.jobTitle?.toLowerCase()
//         ) ||
//         allApps.find((a: any) =>
//           a.applicant?.email === candidate.email &&
//           a.jobId === candidate.jobId
//         ) ||
//         allApps.find((a: any) => a.applicant?.email === candidate.email);

//       if (!realApp) {
//         console.warn('No application found in DB for this candidate');
//         return;
//       }

//       setCurrentAppId(realApp.id);
//       console.log('🔍 llmAnalysis from DB:', JSON.stringify(realApp.llmAnalysis, null, 2));

//       const llm = realApp.llmAnalysis || {};

//       const aScore = llm.overallAnswerScore ?? null;
//       setAnswerScore(aScore);
//       setAnswerSummary(llm.answerSummary || null);
//       setAnswerScores(llm.answerScores || []);
//       setAnswers(realApp.answers || []);

//       const rScore = llm.resumeScore ?? null;
//       setResumeScore(rScore);
//       setResumeSummary(llm.resumeSummary || null);
//       setResumeStrengths(llm.resumeStrengths || []);
//       setResumeFlag(llm.resumeFlag || null);

//       const combined = aScore != null && rScore != null
//         ? Math.round(((aScore + rScore) / 2) * 10) / 10
//         : aScore ?? rScore ?? null;
//       setCombinedScore(combined);

//       if (rScore == null) {
//         console.log('⏳ Resume not analyzed yet, polling...');
//         setIsAnalyzing(true);
//         let attempts = 0;
//         const poll = setInterval(async () => {
//           if (++attempts > 6) {
//             clearInterval(poll);
//             setIsAnalyzing(false);
//             return;
//           }
//           try {
//             const fresh = await api.applications.getAll();
//             const freshApp = fresh.find((a: any) => a.id === realApp.id);
//             if (freshApp?.llmAnalysis?.resumeScore != null) {
//               clearInterval(poll);
//               setIsAnalyzing(false);
//               const fl = freshApp.llmAnalysis;
//               const fr = fl.resumeScore;
//               const fa = fl.overallAnswerScore ?? aScore;
//               const fc = fa != null && fr != null
//                 ? Math.round(((fa + fr) / 2) * 10) / 10
//                 : fa ?? fr ?? null;
//               setResumeScore(fr);
//               setResumeSummary(fl.resumeSummary || null);
//               setResumeStrengths(fl.resumeStrengths || []);
//               setResumeFlag(fl.resumeFlag || null);
//               setCombinedScore(fc);
//               console.log(`✅ Polled resume score: ${fr}/10`);
//             }
//           } catch { clearInterval(poll); setIsAnalyzing(false); }
//         }, 5000);
//       }

//     } catch (err) {
//       console.error('Failed to load profile:', err);
//     }
//   };

//   // ── Manual re-analyze ─────────────────────────────────────────────────────
//   const handleManualAnalyze = async () => {
//     if (!currentAppId) {
//       alert('Cannot find this application in database. Try refreshing.');
//       return;
//     }

//     setIsAnalyzing(true);
//     setResumeScore(null);
//     setResumeSummary(null);
//     setResumeStrengths([]);
//     setResumeFlag(null);

//     try {
//       const token = localStorage.getItem('token');
//       const res = await fetch(`${BACKEND}/api/applications/analyze-resume/${currentAppId}`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           ...(token ? { Authorization: `Bearer ${token}` } : {}),
//         },
//       });

//       if (!res.ok) {
//         const err = await res.json();
//         alert(err.error || 'Failed to queue resume analysis');
//         setIsAnalyzing(false);
//         return;
//       }

//       console.log('✅ Resume analysis queued, polling...');

//       let attempts = 0;
//       const poll = setInterval(async () => {
//         if (++attempts > 12) {
//           clearInterval(poll);
//           setIsAnalyzing(false);
//           alert('Analysis is taking longer than expected. Please wait a minute and reopen the profile.');
//           return;
//         }
//         try {
//           const fresh = await api.applications.getAll();
//           const freshApp = fresh.find((a: any) => a.id === currentAppId);
//           if (freshApp?.llmAnalysis?.resumeScore != null) {
//             clearInterval(poll);
//             setIsAnalyzing(false);
//             const fl = freshApp.llmAnalysis;
//             setResumeScore(fl.resumeScore);
//             setResumeSummary(fl.resumeSummary || null);
//             setResumeStrengths(fl.resumeStrengths || []);
//             setResumeFlag(fl.resumeFlag || null);
//             const fa = fl.overallAnswerScore ?? answerScore;
//             const fc = fa != null && fl.resumeScore != null
//               ? Math.round(((fa + fl.resumeScore) / 2) * 10) / 10
//               : fa ?? fl.resumeScore ?? null;
//             setCombinedScore(fc);
//             console.log(`✅ Manual analysis done: ${fl.resumeScore}/10`);
//           }
//         } catch { clearInterval(poll); setIsAnalyzing(false); }
//       }, 5000);

//     } catch (err) {
//       console.error('Manual analyze error:', err);
//       setIsAnalyzing(false);
//       alert('Failed to trigger analysis. Check backend is running.');
//     }
//   };

//   const handleScheduleInterview = async () => {
//     if (!interviewFormData.date || !interviewFormData.time || !interviewFormData.interviewer) {
//       alert("Please fill in all required fields");
//       return;
//     }

//     try {
//       const allApps = await api.applications.getAll();
//       const realApp = allApps.find((a: any) =>
//         a.applicant?.email === selectedCandidate.email ||
//         a.applicant?.name === selectedCandidate.applicantName
//       );

//       if (!realApp) {
//         alert("Could not find application in database.");
//         return;
//       }

//       const scheduledAt = new Date(`${interviewFormData.date}T${interviewFormData.time}`).toISOString();
//       await api.interviews.create({
//         applicationId: realApp.id,
//         scheduledAt,
//         meetingLink: interviewFormData.location || 'Virtual',
//         interviewerId: realApp.applicantId || realApp.id,
//         status: 'SCHEDULED',
//         suggestedQuestions: { interviewer: interviewFormData.interviewer },
//       });

//       // Update status in DB
//       await storageService.updateApplicationStatus(realApp.id, 'Interview Scheduled');

//       // Update local UI state
//       const updatedCandidates = candidates.map(c =>
//         c.id === selectedCandidate.id ? { ...c, status: "Interview Scheduled" } : c
//       );
//       setCandidates(updatedCandidates);
//       // Keep cache in sync
//       await storageService.saveApplications(updatedCandidates);

//       setIsScheduleDialogOpen(false);
//       setIsProfileDialogOpen(false);
//       setInterviewFormData({ date: "", time: "", interviewer: "", location: "" });
//       alert("Interview scheduled successfully!");

//     } catch (err) {
//       console.error('Failed to schedule interview:', err);
//       alert("Failed to schedule interview. Please try again.");
//     }
//   };

//   // ── FIXED: Delete application (not the candidate account) ─────────────────
//   // candidateId here is actually the Application UUID (what the candidates list stores)
//   const handleDeleteCandidate = async (candidateId: any) => {
//     if (confirm("Are you sure you want to delete this application?")) {
//       try {
//         const token = localStorage.getItem("token");
//         // Delete the APPLICATION, not the candidate account
//         const res = await fetch(`${BACKEND}/api/applications/${candidateId}`, {
//           method: 'DELETE',
//           headers: { Authorization: `Bearer ${token}` },
//         });
//         if (!res.ok) {
//           const body = await res.json().catch(() => ({}));
//           alert("Failed to delete: " + (body.message || "Unknown error"));
//           return;
//         }
//       } catch (err) {
//         alert("Failed to delete application.");
//         return;
//       }
//       // Remove from UI and keep cache in sync
//       const updated = candidates.filter(c => c.id !== candidateId);
//       setCandidates(updated);
//       localStorage.setItem('applications', JSON.stringify(updated));
//     }
//   };

//   const handleDownloadResume = (candidate: any) => {
//     if (candidate.resumeData?.data) {
//       const link = document.createElement('a');
//       link.href = candidate.resumeData.data;
//       link.download = candidate.resumeData.name;
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//     } else if (candidate.resume) {
//       if (candidate.resume.startsWith('http')) {
//         window.open(candidate.resume, '_blank');
//       } else {
//         const cleanFilename = candidate.resume.replace(/\.+$/, '');
//         window.open(`${BACKEND}/uploads/resumes/${cleanFilename}`, '_blank');
//       }
//     } else {
//       alert("No resume available for download");
//     }
//   };

//   // ── FIXED: Reject candidate — saves to DB, then updates UI ────────────────
//   const handleRejectCandidate = async () => {
//     if (!confirm("Are you sure you want to reject this candidate?")) return;

//     try {
//       // Find the real DB application ID for this candidate
//       const appId = currentAppId || candidates.find(c => c.id === selectedCandidate.id)?.id;
//       if (appId) {
//         await storageService.updateApplicationStatus(appId, 'Rejected');
//         console.log('✅ Rejection saved to database');
//       }
//     } catch (err) {
//       console.error('Failed to save rejection to DB:', err);
//       // Still update UI even if DB call fails
//     }

//     const updated = candidates.map(c =>
//       c.id === selectedCandidate.id ? { ...c, status: "Rejected" } : c
//     );
//     setCandidates(updated);
//     // Keep cache in sync
//     localStorage.setItem('applications', JSON.stringify(updated));
//     setSelectedCandidate({ ...selectedCandidate, status: "Rejected" });
//     setIsProfileDialogOpen(false);
//     alert("Candidate has been rejected.");
//   };

//   // ── FIXED: Status change — saves to DB, then updates UI ───────────────────
//   const handleStatusChange = async (candidateId: any, newStatus: string) => {
//     try {
//       await storageService.updateApplicationStatus(candidateId, newStatus);
//       console.log(`✅ Status updated to ${newStatus} in database`);
//     } catch (err) {
//       console.error('Failed to update status in DB:', err);
//       // Still update UI even if DB call fails
//     }

//     const updated = candidates.map(c =>
//       c.id === candidateId ? { ...c, status: newStatus } : c
//     );
//     setCandidates(updated);
//     // Keep cache in sync
//     localStorage.setItem('applications', JSON.stringify(updated));
//   };

//   // ── Score color helper ─────────────────────────────────────────────────────
//   const scoreColor = (score: number | null) => {
//     if (score == null) return 'bg-gray-100 text-gray-500 border-gray-200';
//     if (score >= 7) return 'bg-green-50 text-green-700 border-green-300';
//     if (score >= 4) return 'bg-yellow-50 text-yellow-700 border-yellow-300';
//     return 'bg-red-50 text-red-700 border-red-300';
//   };

//   const flagColor = (flag: string | null) => {
//     if (flag === 'GREEN') return 'bg-green-500';
//     if (flag === 'YELLOW') return 'bg-yellow-500';
//     if (flag === 'RED') return 'bg-red-500';
//     return 'bg-gray-400';
//   };

//   return (
//     <>
//       <Navbar />
//       <main className="bg-gray-50 min-h-screen p-6">
//         <div className="max-w-7xl mx-auto">
//           <div className="mb-6">
//             <h1 className="text-2xl font-semibold text-gray-900">Candidates</h1>
//             <p className="text-gray-600 mt-1">Manage and review all candidate applications</p>
//           </div>

//           <Card className="mb-6 shadow-sm">
//             <CardContent className="p-4">
//               <div className="flex gap-4">
//                 <div className="flex-1 relative">
//                   <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
//                   <Input
//                     type="text"
//                     placeholder="Search by name, email, position, or skills..."
//                     value={searchQuery}
//                     onChange={(e) => setSearchQuery(e.target.value)}
//                     className="pl-10"
//                   />
//                 </div>
//                 <select
//                   className="px-4 py-2 border rounded-md bg-white"
//                   value={selectedStatus}
//                   onChange={(e) => setSelectedStatus(e.target.value)}
//                 >
//                   <option value="All">All Active</option>
//                   <option value="Under Review">Under Review</option>
//                   <option value="Review Completed">Review Completed</option>
//                   <option value="Interview Scheduled">Interview Scheduled</option>
//                   <option value="Offer Extended">Offer Extended</option>
//                   <option value="Hired">Hired</option>
//                   <option value="Rejected">Rejected</option>
//                 </select>
//                 <Button variant="outline">
//                   <Filter className="h-4 w-4 mr-2" />
//                   More Filters
//                 </Button>
//               </div>
//             </CardContent>
//           </Card>

//           <div className="grid gap-4">
//             {filteredCandidates.length === 0 ? (
//               <Card>
//                 <CardContent className="p-12 text-center">
//                   <Briefcase className="h-16 w-16 mx-auto text-gray-300 mb-4" />
//                   <h3 className="text-xl font-semibold text-gray-900 mb-2">No Candidates Yet</h3>
//                   <p className="text-gray-600">Candidates who apply to job openings will appear here</p>
//                 </CardContent>
//               </Card>
//             ) : (
//               filteredCandidates.map((candidate) => (
//                 <Card key={candidate.id} className="hover:shadow-md transition-all duration-300">
//                   <CardContent className="p-6">
//                     <div className="flex items-start justify-between">
//                       <div className="flex gap-4 flex-1">
//                         {candidate.profilePicture ? (
//                           <div className="h-16 w-16 rounded-full overflow-hidden shrink-0">
//                             <img src={candidate.profilePicture} alt={candidate.applicantName} className="h-full w-full object-cover" />
//                           </div>
//                         ) : (
//                           <div className="h-16 w-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xl font-bold shrink-0">
//                             {candidate.applicantName?.split(" ").map((n: string) => n[0]).join("")}
//                           </div>
//                         )}

//                         <div className="flex-1">
//                           <div className="flex items-start justify-between mb-2">
//                             <div>
//                               <h3 className="text-xl font-semibold text-gray-900">{candidate.applicantName}</h3>
//                               <p className="text-blue-600 font-medium">{candidate.jobTitle || "Job no longer available"}</p>
//                             </div>
//                             <select
//                               value={candidate.status}
//                               onChange={(e) => handleStatusChange(candidate.id, e.target.value)}
//                               className={`px-3 py-1 rounded-full text-xs font-medium border-0 cursor-pointer ${
//                                 candidate.status === "Under Review" ? "bg-yellow-100 text-yellow-700" :
//                                 candidate.status === "Review Completed" ? "bg-blue-100 text-blue-700" :
//                                 "bg-gray-100 text-gray-700"
//                               }`}
//                             >
//                               <option value="Under Review">Under Review</option>
//                               <option value="Review Completed">Review Completed</option>
//                             </select>
//                           </div>

//                           <div className="grid grid-cols-2 gap-3 mb-4">
//                             <div className="flex items-center text-sm text-gray-600"><Mail className="h-4 w-4 mr-2" />{candidate.email}</div>
//                             <div className="flex items-center text-sm text-gray-600"><Phone className="h-4 w-4 mr-2" />{candidate.phone}</div>
//                             <div className="flex items-center text-sm text-gray-600"><MapPin className="h-4 w-4 mr-2" />{candidate.currentLocation || candidate.location}</div>
//                             <div className="text-sm text-gray-600">Experience: <span className="font-medium">{candidate.experience || 'Not specified'}</span></div>
//                           </div>

//                           {candidate.skills && (
//                             <div className="mb-4">
//                               <div className="text-sm text-gray-600 mb-2">Skills:</div>
//                               <div className="flex flex-wrap gap-2">
//                                 {candidate.skills.split(',').map((skill: string, i: number) => (
//                                   <Badge key={i} variant="outline" className="text-xs">{skill.trim()}</Badge>
//                                 ))}
//                               </div>
//                             </div>
//                           )}

//                           <div className="flex items-center justify-between">
//                             <span className="text-sm text-gray-500">
//                               Applied {candidate.appliedDate && candidate.appliedDate !== 'Invalid Date'
//                                 ? new Date(candidate.appliedDate).toLocaleDateString()
//                                 : new Date(candidate.submittedAt || Date.now()).toLocaleDateString()}
//                             </span>
//                             <div className="flex gap-2">
//                               {candidate.resume && (
//                                 <Button variant="outline" size="sm" onClick={() => handleDownloadResume(candidate)}>
//                                   <Download className="h-4 w-4 mr-2" />Resume
//                                 </Button>
//                               )}
//                               <Button size="sm" onClick={() => handleViewProfile(candidate)}>
//                                 <Eye className="h-4 w-4 mr-2" />View Profile
//                               </Button>
//                               {userRole === "ADMIN" && (
//                                 <Button size="sm" variant="ghost" onClick={() => handleDeleteCandidate(candidate.id)}>
//                                   <Trash2 className="h-4 w-4 text-red-500" />
//                                 </Button>
//                               )}
//                             </div>
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                   </CardContent>
//                 </Card>
//               ))
//             )}
//           </div>
//         </div>
//       </main>

//       {/* ── Candidate Profile Dialog ─────────────────────────────────────────── */}
//       <Dialog open={isProfileDialogOpen} onOpenChange={setIsProfileDialogOpen}>
//         <DialogContent className="max-w-4xl bg-white text-gray-900 max-h-[90vh] overflow-y-auto">
//           <DialogHeader>
//             <DialogTitle className="text-2xl text-gray-900 flex items-center gap-3">
//               {selectedCandidate?.profilePicture ? (
//                 <div className="h-12 w-12 rounded-full overflow-hidden">
//                   <img src={selectedCandidate.profilePicture} alt="Profile" className="h-full w-full object-cover" />
//                 </div>
//               ) : (
//                 <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-lg font-bold">
//                   {selectedCandidate?.applicantName?.split(" ").map((n: string) => n[0]).join("")}
//                 </div>
//               )}
//               <div>
//                 <div>{selectedCandidate?.applicantName}</div>
//                 <div className="text-sm font-normal text-gray-600">{selectedCandidate?.jobTitle}</div>
//               </div>
//             </DialogTitle>
//           </DialogHeader>

//           {selectedCandidate && (
//             <div className="space-y-6 mt-4">

//               {/* Status */}
//               <div className="flex items-center justify-between pb-4 border-b">
//                 <Badge className={getStatusColor(selectedCandidate.status) + " text-sm px-4 py-2"}>
//                   {selectedCandidate.status}
//                 </Badge>
//                 <div className="text-sm text-gray-600">
//                   <Calendar className="h-4 w-4 inline mr-1" />
//                   Applied on {new Date(selectedCandidate.appliedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
//                 </div>
//               </div>

//               {/* Contact */}
//               <div>
//                 <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
//                   <Mail className="h-5 w-5 text-teal-600" />Contact Information
//                 </h3>
//                 <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
//                   <div>
//                     <div className="text-xs text-gray-600 mb-1">Email Address</div>
//                     <div className="flex items-center text-sm font-medium text-gray-900"><Mail className="h-4 w-4 mr-2 text-gray-400" />{selectedCandidate.email}</div>
//                   </div>
//                   <div>
//                     <div className="text-xs text-gray-600 mb-1">Phone Number</div>
//                     <div className="flex items-center text-sm font-medium text-gray-900"><Phone className="h-4 w-4 mr-2 text-gray-400" />{selectedCandidate.phone}</div>
//                   </div>
//                   <div>
//                     <div className="text-xs text-gray-600 mb-1">Current Location</div>
//                     <div className="flex items-center text-sm font-medium text-gray-900"><MapPin className="h-4 w-4 mr-2 text-gray-400" />{selectedCandidate.currentLocation || selectedCandidate.location || 'Not specified'}</div>
//                   </div>
//                   <div>
//                     <div className="text-xs text-gray-600 mb-1">Experience</div>
//                     <div className="flex items-center text-sm font-medium text-gray-900"><Award className="h-4 w-4 mr-2 text-gray-400" />{selectedCandidate.experience || 'Not specified'}</div>
//                   </div>
//                 </div>
//               </div>

//               {/* Application Details */}
//               <div>
//                 <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
//                   <Briefcase className="h-5 w-5 text-teal-600" />Application Details
//                 </h3>
//                 <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
//                   <div><div className="text-xs text-gray-600 mb-1">Position Applied</div><div className="text-sm font-medium text-gray-900">{selectedCandidate.jobTitle}</div></div>
//                   <div><div className="text-xs text-gray-600 mb-1">Department</div><div className="text-sm font-medium text-gray-900">{selectedCandidate.department}</div></div>
//                   <div><div className="text-xs text-gray-600 mb-1">Job Location</div><div className="text-sm font-medium text-gray-900">{selectedCandidate.location}</div></div>
//                   <div><div className="text-xs text-gray-600 mb-1">Job Type</div><div className="text-sm font-medium text-gray-900">{selectedCandidate.jobType}</div></div>
//                 </div>
//               </div>

//               {/* Cover Letter */}
//               {selectedCandidate.coverLetter && (
//                 <div>
//                   <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
//                     <FileText className="h-5 w-5 text-teal-600" />Cover Letter
//                   </h3>
//                   <div className="bg-gray-50 rounded-lg p-4">
//                     <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{selectedCandidate.coverLetter}</p>
//                   </div>
//                 </div>
//               )}

//               {/* ── Screening Q&A ──────────────────────────────────────────── */}
//               {answers.length > 0 && (
//                 <div>
//                   <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
//                     <FileText className="h-5 w-5 text-teal-600" />Screening Questions & Answers
//                   </h3>

//                   {answerScore != null && (
//                     <div className={`mb-4 inline-flex items-center gap-2 px-4 py-2 rounded-full font-semibold border-2 ${scoreColor(answerScore)}`}>
//                       <span>AI Answer Score:</span>
//                       <span className="text-xl font-bold">{answerScore.toFixed(1)}</span>
//                       <span className="text-sm opacity-75">/ 10</span>
//                     </div>
//                   )}

//                   {answerSummary && (
//                     <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
//                       <p className="text-sm text-blue-800">{answerSummary}</p>
//                     </div>
//                   )}

//                   <div className="space-y-3">
//                     {answers.map((ans: any, idx: number) => (
//                       <div key={idx} className="bg-gray-50 rounded-lg p-4">
//                         <p className="text-sm font-semibold text-gray-900 mb-2">
//                           Q{idx + 1}: {ans.question?.question || 'Question'}
//                         </p>
//                         <p className="text-sm text-gray-700 bg-white rounded p-2 border">
//                           {ans.answerText || 'No answer provided'}
//                         </p>
//                         {(() => {
//                           const scoreEntry = Array.isArray(answerScores) ? answerScores[idx] : null;
//                           if (!scoreEntry) return null;
//                           const scoreVal = scoreEntry.score ?? null;
//                           const feedbackVal = scoreEntry.feedback || '';
//                           return scoreVal != null ? (
//                             <div className="mt-2 flex items-center gap-2">
//                               <span className={`text-xs font-medium px-2 py-1 rounded-full ${
//                                 scoreVal >= 8 ? 'bg-green-100 text-green-700' :
//                                 scoreVal >= 6 ? 'bg-yellow-100 text-yellow-700' :
//                                 'bg-red-100 text-red-700'
//                               }`}>
//                                 Score: {scoreVal}/10
//                               </span>
//                               {feedbackVal && <span className="text-xs text-gray-500">{feedbackVal}</span>}
//                             </div>
//                           ) : null;
//                         })()}
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}

//               {/* Resume download */}
//               {selectedCandidate.resume && (
//                 <div>
//                   <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
//                     <FileText className="h-5 w-5 text-teal-600" />Resume/CV
//                   </h3>
//                   <div className="bg-gray-50 rounded-lg p-4 flex items-center justify-between">
//                     <div className="flex items-center gap-3">
//                       <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
//                         <FileText className="h-5 w-5 text-blue-600" />
//                       </div>
//                       <div>
//                         <div className="text-sm font-medium text-gray-900">{selectedCandidate.resume}</div>
//                         <div className="text-xs text-gray-600">Resume Document</div>
//                       </div>
//                     </div>
//                     <Button variant="outline" size="sm" onClick={() => handleDownloadResume(selectedCandidate)}>
//                       <Download className="h-4 w-4 mr-2" />Download
//                     </Button>
//                   </div>
//                 </div>
//               )}

//               {/* ── AI Analysis Section ───────────────────────────────────── */}
//               <div className="border-t pt-6">
//                 <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
//                   <Sparkles className="h-5 w-5 text-purple-600" />
//                   AI-Powered Candidate Analysis
//                 </h3>

//                 {/* Score Cards */}
//                 <div className="grid grid-cols-3 gap-4 mb-6">

//                   {/* Answer Score */}
//                   <div className={`rounded-xl border-2 p-4 text-center ${scoreColor(answerScore)}`}>
//                     <div className="text-xs font-semibold uppercase tracking-wide mb-1 opacity-70">Answer Score</div>
//                     {answerScore != null ? (
//                       <>
//                         <div className="text-3xl font-bold">{answerScore.toFixed(1)}</div>
//                         <div className="text-sm opacity-70">/ 10</div>
//                       </>
//                     ) : (
//                       <div className="text-sm text-gray-400 mt-2">Not scored yet</div>
//                     )}
//                   </div>

//                   {/* Resume Score */}
//                   <div className={`rounded-xl border-2 p-4 text-center ${scoreColor(resumeScore)}`}>
//                     <div className="text-xs font-semibold uppercase tracking-wide mb-1 opacity-70">Resume Score</div>
//                     {isAnalyzing && resumeScore == null ? (
//                       <div className="flex flex-col items-center mt-2">
//                         <Loader2 className="h-6 w-6 animate-spin text-purple-500" />
//                         <div className="text-xs mt-1 text-gray-500">Analyzing...</div>
//                       </div>
//                     ) : resumeScore != null ? (
//                       <>
//                         <div className="text-3xl font-bold">{resumeScore.toFixed(1)}</div>
//                         <div className="text-sm opacity-70">/ 10</div>
//                         {resumeFlag && (
//                           <div className="flex items-center justify-center gap-1 mt-1">
//                             <div className={`h-2 w-2 rounded-full ${flagColor(resumeFlag)}`} />
//                             <span className="text-xs font-medium">{resumeFlag}</span>
//                           </div>
//                         )}
//                       </>
//                     ) : (
//                       <div className="text-sm text-gray-400 mt-2">Not analyzed yet</div>
//                     )}
//                   </div>

//                   {/* Combined Score */}
//                   <div className={`rounded-xl border-2 p-4 text-center ${scoreColor(combinedScore)}`}>
//                     <div className="text-xs font-semibold uppercase tracking-wide mb-1 opacity-70">Combined Score</div>
//                     {combinedScore != null ? (
//                       <>
//                         <div className="text-3xl font-bold">{combinedScore.toFixed(1)}</div>
//                         <div className="text-sm opacity-70">/ 10</div>
//                         <div className="text-xs mt-1 opacity-70">
//                           {combinedScore >= 8 ? '🌟 Excellent' : combinedScore >= 6 ? '✅ Good' : combinedScore >= 4 ? '⚠️ Fair' : '❌ Weak'}
//                         </div>
//                       </>
//                     ) : (
//                       <div className="text-sm text-gray-400 mt-2">N/A</div>
//                     )}
//                   </div>
//                 </div>

//                 {/* Resume Analysis Summary */}
//                 {resumeScore != null && (
//                   <div className="bg-white rounded-xl border border-purple-200 p-5 mb-4">
//                     <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
//                       <FileText className="h-4 w-4 text-purple-600" />Resume Analysis
//                       <span className="text-xs text-gray-500 font-normal">(scored against job skills & description)</span>
//                     </h4>

//                     {resumeSummary && (
//                       <div className="mb-4">
//                         <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Summary</p>
//                         <p className="text-sm text-gray-700 leading-relaxed">{resumeSummary}</p>
//                       </div>
//                     )}

//                     {resumeStrengths.length > 0 && (
//                       <div>
//                         <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Key Strengths</p>
//                         <ul className="space-y-1">
//                           {resumeStrengths.map((s, i) => (
//                             <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
//                               <span className="text-green-500 mt-0.5 shrink-0">✓</span>{s}
//                             </li>
//                           ))}
//                         </ul>
//                       </div>
//                     )}
//                   </div>
//                 )}

//                 {isAnalyzing && resumeScore == null && (
//                   <div className="text-center py-8 bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border border-purple-200">
//                     <Loader2 className="h-10 w-10 animate-spin text-purple-600 mx-auto mb-3" />
//                     <p className="text-sm font-medium text-gray-700">Analyzing resume with AI...</p>
//                     <p className="text-xs text-gray-500 mt-1">This may take 20–60 seconds</p>
//                   </div>
//                 )}

//                 {!isAnalyzing && resumeScore == null && (
//                   <div className="text-center py-8 bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border border-purple-200">
//                     <Sparkles className="h-10 w-10 text-purple-400 mx-auto mb-3" />
//                     <p className="text-sm font-medium text-gray-700 mb-1">Resume not analyzed yet</p>
//                     <p className="text-xs text-gray-500 mb-4">
//                       Analysis runs automatically after submission. If it hasn't appeared, click below.
//                     </p>
//                     <Button
//                       onClick={handleManualAnalyze}
//                       className="bg-purple-600 hover:bg-purple-700 text-white"
//                       disabled={!currentAppId}
//                     >
//                       <Sparkles className="h-4 w-4 mr-2" />
//                       Analyze Resume Now
//                     </Button>
//                   </div>
//                 )}
//               </div>

//               {/* Actions */}
//               <div className="flex gap-3 pt-4 border-t">
//                 <Button variant="outline" className="flex-1" onClick={() => setIsProfileDialogOpen(false)}>Close</Button>
//                 {selectedCandidate?.status !== "Hired" && selectedCandidate?.status !== "Rejected" && (
//                   <>
//                     <Button variant="outline" className="flex-1 border-red-600 text-red-600 hover:bg-red-50" onClick={handleRejectCandidate}>
//                       Reject Candidate
//                     </Button>
//                     {(selectedCandidate?.status === "Under Review" || selectedCandidate?.status === "Review Completed") && (
//                       <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => { setIsProfileDialogOpen(false); setIsScheduleDialogOpen(true); }}>
//                         Schedule Interview
//                       </Button>
//                     )}
//                   </>
//                 )}
//               </div>
//             </div>
//           )}
//         </DialogContent>
//       </Dialog>

//       {/* Schedule Interview Dialog */}
//       <Dialog open={isScheduleDialogOpen} onOpenChange={setIsScheduleDialogOpen}>
//         <DialogContent className="max-w-2xl bg-white text-gray-900">
//           <DialogHeader>
//             <DialogTitle className="text-gray-900">Schedule Interview for {selectedCandidate?.applicantName}</DialogTitle>
//             <p className="text-sm text-gray-600 mt-1">{selectedCandidate?.jobTitle}</p>
//           </DialogHeader>
//           <div className="space-y-4 mt-4">
//             <div className="grid grid-cols-2 gap-4">
//               <div>
//                 <Label className="text-gray-900">Interview Date *</Label>
//                 <Input type="date" value={interviewFormData.date} onChange={(e) => setInterviewFormData({ ...interviewFormData, date: e.target.value })} className="bg-white text-gray-900" />
//               </div>
//               <div>
//                 <Label className="text-gray-900">Interview Time *</Label>
//                 <Input type="time" value={interviewFormData.time} onChange={(e) => setInterviewFormData({ ...interviewFormData, time: e.target.value })} className="bg-white text-gray-900" />
//               </div>
//             </div>
//             <div>
//               <Label className="text-gray-900">Interviewer *</Label>
//               <Input value={interviewFormData.interviewer} onChange={(e) => setInterviewFormData({ ...interviewFormData, interviewer: e.target.value })} className="bg-white text-gray-900" placeholder="Interviewer name" />
//             </div>
//             <div>
//               <Label className="text-gray-900">Location/Meeting Link</Label>
//               <Input value={interviewFormData.location} onChange={(e) => setInterviewFormData({ ...interviewFormData, location: e.target.value })} className="bg-white text-gray-900" placeholder="Zoom link, office room, etc." />
//             </div>
//             <div className="flex justify-end gap-3 pt-4">
//               <Button variant="outline" onClick={() => setIsScheduleDialogOpen(false)}>Cancel</Button>
//               <Button onClick={handleScheduleInterview} className="bg-green-600 hover:bg-green-700">Schedule Interview</Button>
//             </div>
//           </div>
//         </DialogContent>
//       </Dialog>
//     </>
//   );
// }

"use client";
import api from "@/lib/api";
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Navbar } from "@/components/layout/Navbar";
import {
  Search, Filter, Mail, Phone, MapPin, Download, Eye, Award,
  Briefcase, Calendar, FileText, Trash2, Sparkles, Loader2
} from "lucide-react";
import storageService from "@/lib/storage";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

const getStatusColor = (status: string) => {
  switch (status) {
    case "New Application": return "bg-purple-100 text-purple-700";
    case "Under Review": case "APPLIED": case "UNDER_REVIEW": return "bg-yellow-100 text-yellow-700";
    case "Review Completed": case "SHORTLISTED": return "bg-blue-100 text-blue-700";
    case "Interview Scheduled": case "INTERVIEW_SCHEDULED": return "bg-blue-100 text-blue-700";
    case "Offer Extended": case "OFFERED": return "bg-green-100 text-green-700";
    case "Hired": case "HIRED": return "bg-emerald-100 text-emerald-700";
    case "Rejected": case "REJECTED": return "bg-red-100 text-red-700";
    default: return "bg-gray-100 text-gray-700";
  }
};

// Normalize DB status enum to display label
const normalizeStatus = (status: string) => {
  const map: Record<string, string> = {
    'APPLIED': 'Under Review',
    'UNDER_REVIEW': 'Under Review',
    'SHORTLISTED': 'Review Completed',
    'INTERVIEW_SCHEDULED': 'Interview Scheduled',
    'INTERVIEW_COMPLETED': 'Review Completed',
    'OFFERED': 'Offer Extended',
    'HIRED': 'Hired',
    'REJECTED': 'Rejected',
  };
  return map[status] || status;
};

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [userRole, setUserRole] = useState("ADMIN");
  const [interviewFormData, setInterviewFormData] = useState({
    date: "", time: "", interviewer: "", location: "",
  });

  // ── per-profile AI score state ─────────────────────────────────────────────
  const [answerScore, setAnswerScore] = useState<number | null>(null);
  const [answerSummary, setAnswerSummary] = useState<string | null>(null);
  const [answerScores, setAnswerScores] = useState<any[]>([]);
  const [answers, setAnswers] = useState<any[]>([]);
  const [resumeScore, setResumeScore] = useState<number | null>(null);
  const [resumeSummary, setResumeSummary] = useState<string | null>(null);
  const [resumeStrengths, setResumeStrengths] = useState<string[]>([]);
  const [resumeFlag, setResumeFlag] = useState<string | null>(null);
  const [combinedScore, setCombinedScore] = useState<number | null>(null);
  const [currentAppId, setCurrentAppId] = useState<string | null>(null);

  // ── Load candidates from DB only ───────────────────────────────────────────
  useEffect(() => {
    const role = localStorage.getItem("userRole") || "ADMIN";
    setUserRole(role);
    loadCandidatesFromDB();
  }, []);

  const loadCandidatesFromDB = async () => {
    setIsLoading(true);
    try {
      const applications = await storageService.loadApplications();
      const sorted = [...applications].sort((a, b) => {
        const scoreA = a.score ?? a.aiScore ?? -1;
        const scoreB = b.score ?? b.aiScore ?? -1;
        return scoreB - scoreA;
      });
      setCandidates(sorted);
      console.log(`✅ Loaded ${sorted.length} candidates from DB`);
    } catch (error) {
      console.error('❌ Failed to load candidates:', error);
    }
    setIsLoading(false);
  };

  const filteredCandidates = candidates.filter(candidate => {
    const matchesSearch =
      candidate.applicantName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidate.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidate.jobTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (candidate.skills && candidate.skills.toLowerCase().includes(searchQuery.toLowerCase()));

    const displayStatus = normalizeStatus(candidate.status);
    const activeCandidate = displayStatus === "Under Review" || displayStatus === "Review Completed";
    return matchesSearch && (selectedStatus === "All" ? activeCandidate : displayStatus === selectedStatus);
  });

  // ── View profile — load scores from DB ────────────────────────────────────
  const handleViewProfile = async (candidate: any) => {
    setSelectedCandidate(candidate);
    setIsProfileDialogOpen(true);

    // Reset score state
    setAnswerScore(null); setAnswerSummary(null); setAnswerScores([]);
    setAnswers([]); setResumeScore(null); setResumeSummary(null);
    setResumeStrengths([]); setResumeFlag(null); setCombinedScore(null);
    setCurrentAppId(null); setIsAnalyzing(false);

    try {
      const allApps = await api.applications.getAll();

      const realApp =
        allApps.find((a: any) =>
          a.applicant?.email === candidate.email &&
          a.job?.title?.toLowerCase() === candidate.jobTitle?.toLowerCase()
        ) ||
        allApps.find((a: any) =>
          a.applicant?.email === candidate.email && a.jobId === candidate.jobId
        ) ||
        allApps.find((a: any) => a.applicant?.email === candidate.email);

      if (!realApp) {
        console.warn('No application found in DB for this candidate');
        return;
      }

      setCurrentAppId(realApp.id);
      const llm = realApp.llmAnalysis || {};

      const aScore = llm.overallAnswerScore ?? null;
      setAnswerScore(aScore);
      setAnswerSummary(llm.answerSummary || null);
      setAnswerScores(llm.answerScores || []);
      setAnswers(realApp.answers || []);

      const rScore = llm.resumeScore ?? null;
      setResumeScore(rScore);
      setResumeSummary(llm.resumeSummary || null);
      setResumeStrengths(llm.resumeStrengths || []);
      setResumeFlag(llm.resumeFlag || null);

      const combined = aScore != null && rScore != null
        ? Math.round(((aScore + rScore) / 2) * 10) / 10
        : aScore ?? rScore ?? null;
      setCombinedScore(combined);

      // Poll if resume not yet analyzed
      if (rScore == null) {
        setIsAnalyzing(true);
        let attempts = 0;
        const poll = setInterval(async () => {
          if (++attempts > 6) { clearInterval(poll); setIsAnalyzing(false); return; }
          try {
            const fresh = await api.applications.getAll();
            const freshApp = fresh.find((a: any) => a.id === realApp.id);
            if (freshApp?.llmAnalysis?.resumeScore != null) {
              clearInterval(poll);
              setIsAnalyzing(false);
              const fl = freshApp.llmAnalysis;
              const fr = fl.resumeScore;
              const fa = fl.overallAnswerScore ?? aScore;
              const fc = fa != null && fr != null ? Math.round(((fa + fr) / 2) * 10) / 10 : fa ?? fr ?? null;
              setResumeScore(fr); setResumeSummary(fl.resumeSummary || null);
              setResumeStrengths(fl.resumeStrengths || []); setResumeFlag(fl.resumeFlag || null);
              setCombinedScore(fc);
            }
          } catch { clearInterval(poll); setIsAnalyzing(false); }
        }, 5000);
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    }
  };

  // ── Manual re-analyze ──────────────────────────────────────────────────────
  const handleManualAnalyze = async () => {
    if (!currentAppId) { alert('Cannot find this application in database.'); return; }
    setIsAnalyzing(true);
    setResumeScore(null); setResumeSummary(null); setResumeStrengths([]); setResumeFlag(null);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${BACKEND}/api/applications/analyze-resume/${currentAppId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
      if (!res.ok) {
        const err = await res.json();
        alert(err.error || 'Failed to queue resume analysis');
        setIsAnalyzing(false);
        return;
      }
      let attempts = 0;
      const poll = setInterval(async () => {
        if (++attempts > 12) { clearInterval(poll); setIsAnalyzing(false); alert('Analysis is taking longer than expected. Please wait and reopen the profile.'); return; }
        try {
          const fresh = await api.applications.getAll();
          const freshApp = fresh.find((a: any) => a.id === currentAppId);
          if (freshApp?.llmAnalysis?.resumeScore != null) {
            clearInterval(poll); setIsAnalyzing(false);
            const fl = freshApp.llmAnalysis;
            setResumeScore(fl.resumeScore); setResumeSummary(fl.resumeSummary || null);
            setResumeStrengths(fl.resumeStrengths || []); setResumeFlag(fl.resumeFlag || null);
            const fa = fl.overallAnswerScore ?? answerScore;
            const fc = fa != null && fl.resumeScore != null ? Math.round(((fa + fl.resumeScore) / 2) * 10) / 10 : fa ?? fl.resumeScore ?? null;
            setCombinedScore(fc);
          }
        } catch { clearInterval(poll); setIsAnalyzing(false); }
      }, 5000);
    } catch (err) {
      setIsAnalyzing(false);
      alert('Failed to trigger analysis. Check backend is running.');
    }
  };

  // ── Schedule interview ─────────────────────────────────────────────────────
  const handleScheduleInterview = async () => {
    if (!interviewFormData.date || !interviewFormData.time || !interviewFormData.interviewer) {
      alert("Please fill in all required fields");
      return;
    }
    try {
      const allApps = await api.applications.getAll();
      const realApp = allApps.find((a: any) =>
        a.applicant?.email === selectedCandidate.email ||
        a.applicant?.name === selectedCandidate.applicantName
      );
      if (!realApp) { alert("Could not find application in database."); return; }

      const scheduledAt = new Date(`${interviewFormData.date}T${interviewFormData.time}`).toISOString();
      await api.interviews.create({
        applicationId: realApp.id,
        scheduledAt,
        meetingLink: interviewFormData.location || 'Virtual',
        interviewerId: realApp.applicantId || realApp.id,
        status: 'SCHEDULED',
        suggestedQuestions: { interviewer: interviewFormData.interviewer },
      });

      // Update status in DB
      await storageService.updateApplicationStatus(realApp.id, 'Interview Scheduled');

      // Update local UI state (no localStorage)
      setCandidates(prev => prev.map(c =>
        c.id === selectedCandidate.id ? { ...c, status: "Interview Scheduled" } : c
      ));

      setIsScheduleDialogOpen(false);
      setIsProfileDialogOpen(false);
      setInterviewFormData({ date: "", time: "", interviewer: "", location: "" });
      alert("Interview scheduled successfully!");
    } catch (err) {
      console.error('Failed to schedule interview:', err);
      alert("Failed to schedule interview. Please try again.");
    }
  };

  // ── Delete application ─────────────────────────────────────────────────────
  const handleDeleteCandidate = async (candidateId: any) => {
    if (!confirm("Are you sure you want to delete this application?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${BACKEND}/api/applications/${candidateId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        alert("Failed to delete: " + (body.message || "Unknown error"));
        return;
      }
      // Remove from UI only (no localStorage update needed)
      setCandidates(prev => prev.filter(c => c.id !== candidateId));
    } catch {
      alert("Failed to delete application.");
    }
  };

  // ── Download resume ────────────────────────────────────────────────────────
  const handleDownloadResume = (candidate: any) => {
    if (candidate.resume) {
      if (candidate.resume.startsWith('http')) {
        window.open(candidate.resume, '_blank');
      } else {
        window.open(`${BACKEND}/uploads/resumes/${candidate.resume.replace(/\.+$/, '')}`, '_blank');
      }
    } else {
      alert("No resume available for download");
    }
  };

  // ── Reject candidate ───────────────────────────────────────────────────────
  const handleRejectCandidate = async () => {
    if (!confirm("Are you sure you want to reject this candidate?")) return;
    try {
      const appId = currentAppId || candidates.find(c => c.id === selectedCandidate.id)?.id;
      if (appId) await storageService.updateApplicationStatus(appId, 'Rejected');
    } catch (err) {
      console.error('Failed to save rejection to DB:', err);
    }
    setCandidates(prev => prev.map(c =>
      c.id === selectedCandidate.id ? { ...c, status: "Rejected" } : c
    ));
    setSelectedCandidate((prev: any) => ({ ...prev, status: "Rejected" }));
    setIsProfileDialogOpen(false);
    alert("Candidate has been rejected.");
  };

  // ── Status change ──────────────────────────────────────────────────────────
  const handleStatusChange = async (candidateId: any, newStatus: string) => {
    try {
      await storageService.updateApplicationStatus(candidateId, newStatus);
    } catch (err) {
      console.error('Failed to update status in DB:', err);
    }
    setCandidates(prev => prev.map(c => c.id === candidateId ? { ...c, status: newStatus } : c));
  };

  const scoreColor = (score: number | null) => {
    if (score == null) return 'bg-gray-100 text-gray-500 border-gray-200';
    if (score >= 7) return 'bg-green-50 text-green-700 border-green-300';
    if (score >= 4) return 'bg-yellow-50 text-yellow-700 border-yellow-300';
    return 'bg-red-50 text-red-700 border-red-300';
  };

  const flagColor = (flag: string | null) => {
    if (flag === 'GREEN') return 'bg-green-500';
    if (flag === 'YELLOW') return 'bg-yellow-500';
    if (flag === 'RED') return 'bg-red-500';
    return 'bg-gray-400';
  };

  return (
    <>
      <Navbar />
      <main className="bg-gray-50 min-h-screen p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Candidates</h1>
              <p className="text-gray-600 mt-1">Manage and review all candidate applications</p>
            </div>
            <Button variant="outline" size="sm" onClick={loadCandidatesFromDB} disabled={isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : '↻ Refresh'}
            </Button>
          </div>

          <Card className="mb-6 shadow-sm">
            <CardContent className="p-4">
              <div className="flex gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Search by name, email, position, or skills..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <select
                  className="px-4 py-2 border rounded-md bg-white"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  <option value="All">All Active</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Review Completed">Review Completed</option>
                  <option value="Interview Scheduled">Interview Scheduled</option>
                  <option value="Offer Extended">Offer Extended</option>
                  <option value="Hired">Hired</option>
                  <option value="Rejected">Rejected</option>
                </select>
                <Button variant="outline"><Filter className="h-4 w-4 mr-2" />More Filters</Button>
              </div>
            </CardContent>
          </Card>

          {/* Candidate list */}
          <div className="grid gap-4">
            {isLoading ? (
              <div className="text-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-teal-600 mx-auto mb-3" />
                <p className="text-gray-500">Loading candidates from database...</p>
              </div>
            ) : filteredCandidates.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Briefcase className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No Candidates Yet</h3>
                  <p className="text-gray-600">Candidates who apply to job openings will appear here</p>
                </CardContent>
              </Card>
            ) : (
              filteredCandidates.map((candidate) => (
                <Card key={candidate.id} className="hover:shadow-md transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex gap-4 flex-1">
                        {candidate.profilePicture ? (
                          <div className="h-16 w-16 rounded-full overflow-hidden shrink-0">
                            <img src={candidate.profilePicture} alt={candidate.applicantName} className="h-full w-full object-cover" />
                          </div>
                        ) : (
                          <div className="h-16 w-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xl font-bold shrink-0">
                            {candidate.applicantName?.split(" ").map((n: string) => n[0]).join("")}
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="text-xl font-semibold text-gray-900">{candidate.applicantName}</h3>
                              <p className="text-blue-600 font-medium">{candidate.jobTitle || "Job no longer available"}</p>
                            </div>
                            <select
                              value={normalizeStatus(candidate.status)}
                              onChange={(e) => handleStatusChange(candidate.id, e.target.value)}
                              className={`px-3 py-1 rounded-full text-xs font-medium border-0 cursor-pointer ${
                                normalizeStatus(candidate.status) === "Under Review" ? "bg-yellow-100 text-yellow-700" :
                                normalizeStatus(candidate.status) === "Review Completed" ? "bg-blue-100 text-blue-700" :
                                "bg-gray-100 text-gray-700"
                              }`}
                            >
                              <option value="Under Review">Under Review</option>
                              <option value="Review Completed">Review Completed</option>
                            </select>
                          </div>

                          <div className="grid grid-cols-2 gap-3 mb-4">
                            <div className="flex items-center text-sm text-gray-600"><Mail className="h-4 w-4 mr-2" />{candidate.email}</div>
                            <div className="flex items-center text-sm text-gray-600"><Phone className="h-4 w-4 mr-2" />{candidate.phone}</div>
                            <div className="flex items-center text-sm text-gray-600"><MapPin className="h-4 w-4 mr-2" />{candidate.currentLocation || candidate.location}</div>
                            <div className="text-sm text-gray-600">Experience: <span className="font-medium">{candidate.experience || 'Not specified'}</span></div>
                          </div>

                          {candidate.skills && (
                            <div className="mb-4">
                              <div className="text-sm text-gray-600 mb-2">Skills:</div>
                              <div className="flex flex-wrap gap-2">
                                {candidate.skills.split(',').map((skill: string, i: number) => (
                                  <Badge key={i} variant="outline" className="text-xs">{skill.trim()}</Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500">
                              Applied {candidate.appliedDate && candidate.appliedDate !== 'Invalid Date'
                                ? new Date(candidate.appliedDate).toLocaleDateString()
                                : new Date(candidate.submittedAt || Date.now()).toLocaleDateString()}
                            </span>
                            <div className="flex gap-2">
                              {candidate.resume && (
                                <Button variant="outline" size="sm" onClick={() => handleDownloadResume(candidate)}>
                                  <Download className="h-4 w-4 mr-2" />Resume
                                </Button>
                              )}
                              <Button size="sm" onClick={() => handleViewProfile(candidate)}>
                                <Eye className="h-4 w-4 mr-2" />View Profile
                              </Button>
                              {userRole === "ADMIN" && (
                                <Button size="sm" variant="ghost" onClick={() => handleDeleteCandidate(candidate.id)}>
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Profile Dialog */}
      <Dialog open={isProfileDialogOpen} onOpenChange={setIsProfileDialogOpen}>
        <DialogContent className="max-w-4xl bg-white text-gray-900 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl text-gray-900 flex items-center gap-3">
              {selectedCandidate?.profilePicture ? (
                <div className="h-12 w-12 rounded-full overflow-hidden">
                  <img src={selectedCandidate.profilePicture} alt="Profile" className="h-full w-full object-cover" />
                </div>
              ) : (
                <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-lg font-bold">
                  {selectedCandidate?.applicantName?.split(" ").map((n: string) => n[0]).join("")}
                </div>
              )}
              <div>
                <div>{selectedCandidate?.applicantName}</div>
                <div className="text-sm font-normal text-gray-600">{selectedCandidate?.jobTitle}</div>
              </div>
            </DialogTitle>
          </DialogHeader>

          {selectedCandidate && (
            <div className="space-y-6 mt-4">
              {/* Status */}
              <div className="flex items-center justify-between pb-4 border-b">
                <Badge className={getStatusColor(selectedCandidate.status) + " text-sm px-4 py-2"}>
                  {normalizeStatus(selectedCandidate.status)}
                </Badge>
                <div className="text-sm text-gray-600">
                  <Calendar className="h-4 w-4 inline mr-1" />
                  Applied on {new Date(selectedCandidate.appliedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </div>
              </div>

              {/* Contact */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Mail className="h-5 w-5 text-teal-600" />Contact Information
                </h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
                  <div><div className="text-xs text-gray-600 mb-1">Email Address</div><div className="flex items-center text-sm font-medium text-gray-900"><Mail className="h-4 w-4 mr-2 text-gray-400" />{selectedCandidate.email}</div></div>
                  <div><div className="text-xs text-gray-600 mb-1">Phone Number</div><div className="flex items-center text-sm font-medium text-gray-900"><Phone className="h-4 w-4 mr-2 text-gray-400" />{selectedCandidate.phone}</div></div>
                  <div><div className="text-xs text-gray-600 mb-1">Current Location</div><div className="flex items-center text-sm font-medium text-gray-900"><MapPin className="h-4 w-4 mr-2 text-gray-400" />{selectedCandidate.currentLocation || selectedCandidate.location || 'Not specified'}</div></div>
                  <div><div className="text-xs text-gray-600 mb-1">Experience</div><div className="flex items-center text-sm font-medium text-gray-900"><Award className="h-4 w-4 mr-2 text-gray-400" />{selectedCandidate.experience || 'Not specified'}</div></div>
                </div>
              </div>

              {/* Application Details */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-teal-600" />Application Details
                </h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
                  <div><div className="text-xs text-gray-600 mb-1">Position Applied</div><div className="text-sm font-medium text-gray-900">{selectedCandidate.jobTitle}</div></div>
                  <div><div className="text-xs text-gray-600 mb-1">Department</div><div className="text-sm font-medium text-gray-900">{selectedCandidate.department}</div></div>
                  <div><div className="text-xs text-gray-600 mb-1">Job Location</div><div className="text-sm font-medium text-gray-900">{selectedCandidate.location}</div></div>
                  <div><div className="text-xs text-gray-600 mb-1">Job Type</div><div className="text-sm font-medium text-gray-900">{selectedCandidate.jobType}</div></div>
                </div>
              </div>

              {/* Cover Letter */}
              {selectedCandidate.coverLetter && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-teal-600" />Cover Letter
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{selectedCandidate.coverLetter}</p>
                  </div>
                </div>
              )}

              {/* Q&A */}
              {answers.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-teal-600" />Screening Questions & Answers
                  </h3>
                  {answerScore != null && (
                    <div className={`mb-4 inline-flex items-center gap-2 px-4 py-2 rounded-full font-semibold border-2 ${scoreColor(answerScore)}`}>
                      <span>AI Answer Score:</span>
                      <span className="text-xl font-bold">{answerScore.toFixed(1)}</span>
                      <span className="text-sm opacity-75">/ 10</span>
                    </div>
                  )}
                  {answerSummary && (
                    <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="text-sm text-blue-800">{answerSummary}</p>
                    </div>
                  )}
                  <div className="space-y-3">
                    {answers.map((ans: any, idx: number) => (
                      <div key={idx} className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm font-semibold text-gray-900 mb-2">Q{idx + 1}: {ans.question?.question || 'Question'}</p>
                        <p className="text-sm text-gray-700 bg-white rounded p-2 border">{ans.answerText || 'No answer provided'}</p>
                        {(() => {
                          const scoreEntry = Array.isArray(answerScores) ? answerScores[idx] : null;
                          if (!scoreEntry) return null;
                          const scoreVal = scoreEntry.score ?? null;
                          return scoreVal != null ? (
                            <div className="mt-2 flex items-center gap-2">
                              <span className={`text-xs font-medium px-2 py-1 rounded-full ${scoreVal >= 8 ? 'bg-green-100 text-green-700' : scoreVal >= 6 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                                Score: {scoreVal}/10
                              </span>
                              {scoreEntry.feedback && <span className="text-xs text-gray-500">{scoreEntry.feedback}</span>}
                            </div>
                          ) : null;
                        })()}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Resume download */}
              {selectedCandidate.resume && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-teal-600" />Resume/CV
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FileText className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{selectedCandidate.resume}</div>
                        <div className="text-xs text-gray-600">Resume Document</div>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => handleDownloadResume(selectedCandidate)}>
                      <Download className="h-4 w-4 mr-2" />Download
                    </Button>
                  </div>
                </div>
              )}

              {/* AI Analysis */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-purple-600" />AI-Powered Candidate Analysis
                </h3>
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {/* Answer Score */}
                  <div className={`rounded-xl border-2 p-4 text-center ${scoreColor(answerScore)}`}>
                    <div className="text-xs font-semibold uppercase tracking-wide mb-1 opacity-70">Answer Score</div>
                    {answerScore != null ? (
                      <><div className="text-3xl font-bold">{answerScore.toFixed(1)}</div><div className="text-sm opacity-70">/ 10</div></>
                    ) : <div className="text-sm text-gray-400 mt-2">Not scored yet</div>}
                  </div>
                  {/* Resume Score */}
                  <div className={`rounded-xl border-2 p-4 text-center ${scoreColor(resumeScore)}`}>
                    <div className="text-xs font-semibold uppercase tracking-wide mb-1 opacity-70">Resume Score</div>
                    {isAnalyzing && resumeScore == null ? (
                      <div className="flex flex-col items-center mt-2"><Loader2 className="h-6 w-6 animate-spin text-purple-500" /><div className="text-xs mt-1 text-gray-500">Analyzing...</div></div>
                    ) : resumeScore != null ? (
                      <>
                        <div className="text-3xl font-bold">{resumeScore.toFixed(1)}</div>
                        <div className="text-sm opacity-70">/ 10</div>
                        {resumeFlag && (
                          <div className="flex items-center justify-center gap-1 mt-1">
                            <div className={`h-2 w-2 rounded-full ${flagColor(resumeFlag)}`} />
                            <span className="text-xs font-medium">{resumeFlag}</span>
                          </div>
                        )}
                      </>
                    ) : <div className="text-sm text-gray-400 mt-2">Not analyzed yet</div>}
                  </div>
                  {/* Combined Score */}
                  <div className={`rounded-xl border-2 p-4 text-center ${scoreColor(combinedScore)}`}>
                    <div className="text-xs font-semibold uppercase tracking-wide mb-1 opacity-70">Combined Score</div>
                    {combinedScore != null ? (
                      <>
                        <div className="text-3xl font-bold">{combinedScore.toFixed(1)}</div>
                        <div className="text-sm opacity-70">/ 10</div>
                        <div className="text-xs mt-1 opacity-70">
                          {combinedScore >= 8 ? '🌟 Excellent' : combinedScore >= 6 ? '✅ Good' : combinedScore >= 4 ? '⚠️ Fair' : '❌ Weak'}
                        </div>
                      </>
                    ) : <div className="text-sm text-gray-400 mt-2">N/A</div>}
                  </div>
                </div>

                {resumeScore != null && (
                  <div className="bg-white rounded-xl border border-purple-200 p-5 mb-4">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-purple-600" />Resume Analysis
                    </h4>
                    {resumeSummary && <p className="text-sm text-gray-700 leading-relaxed mb-4">{resumeSummary}</p>}
                    {resumeStrengths.length > 0 && (
                      <ul className="space-y-1">
                        {resumeStrengths.map((s, i) => (
                          <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                            <span className="text-green-500 mt-0.5 shrink-0">✓</span>{s}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {isAnalyzing && resumeScore == null && (
                  <div className="text-center py-8 bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border border-purple-200">
                    <Loader2 className="h-10 w-10 animate-spin text-purple-600 mx-auto mb-3" />
                    <p className="text-sm font-medium text-gray-700">Analyzing resume with AI...</p>
                    <p className="text-xs text-gray-500 mt-1">This may take 20–60 seconds</p>
                  </div>
                )}

                {!isAnalyzing && resumeScore == null && (
                  <div className="text-center py-8 bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border border-purple-200">
                    <Sparkles className="h-10 w-10 text-purple-400 mx-auto mb-3" />
                    <p className="text-sm font-medium text-gray-700 mb-1">Resume not analyzed yet</p>
                    <p className="text-xs text-gray-500 mb-4">Analysis runs automatically after submission. Click below to trigger manually.</p>
                    <Button onClick={handleManualAnalyze} className="bg-purple-600 hover:bg-purple-700 text-white" disabled={!currentAppId}>
                      <Sparkles className="h-4 w-4 mr-2" />Analyze Resume Now
                    </Button>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t">
                <Button variant="outline" className="flex-1" onClick={() => setIsProfileDialogOpen(false)}>Close</Button>
                {selectedCandidate?.status !== "Hired" && selectedCandidate?.status !== "HIRED" &&
                 selectedCandidate?.status !== "Rejected" && selectedCandidate?.status !== "REJECTED" && (
                  <>
                    <Button variant="outline" className="flex-1 border-red-600 text-red-600 hover:bg-red-50" onClick={handleRejectCandidate}>
                      Reject Candidate
                    </Button>
                    {(normalizeStatus(selectedCandidate?.status) === "Under Review" || normalizeStatus(selectedCandidate?.status) === "Review Completed") && (
                      <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => { setIsProfileDialogOpen(false); setIsScheduleDialogOpen(true); }}>
                        Schedule Interview
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Schedule Interview Dialog */}
      <Dialog open={isScheduleDialogOpen} onOpenChange={setIsScheduleDialogOpen}>
        <DialogContent className="max-w-2xl bg-white text-gray-900">
          <DialogHeader>
            <DialogTitle>Schedule Interview for {selectedCandidate?.applicantName}</DialogTitle>
            <p className="text-sm text-gray-600 mt-1">{selectedCandidate?.jobTitle}</p>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Interview Date *</Label>
                <Input type="date" value={interviewFormData.date} onChange={e => setInterviewFormData({ ...interviewFormData, date: e.target.value })} />
              </div>
              <div>
                <Label>Interview Time *</Label>
                <Input type="time" value={interviewFormData.time} onChange={e => setInterviewFormData({ ...interviewFormData, time: e.target.value })} />
              </div>
            </div>
            <div>
              <Label>Interviewer *</Label>
              <Input value={interviewFormData.interviewer} onChange={e => setInterviewFormData({ ...interviewFormData, interviewer: e.target.value })} placeholder="Interviewer name" />
            </div>
            <div>
              <Label>Location/Meeting Link</Label>
              <Input value={interviewFormData.location} onChange={e => setInterviewFormData({ ...interviewFormData, location: e.target.value })} placeholder="Zoom link, office room, etc." />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setIsScheduleDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleScheduleInterview} className="bg-green-600 hover:bg-green-700">Schedule Interview</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}