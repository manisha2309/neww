// "use client";

// import { Navbar } from "@/components/layout/Navbar";
// import { Footer } from "@/components/layout/Footer";
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Separator } from "@/components/ui/separator";
// import { AlertCircle, CheckCircle2, Clock, FileText, Calendar, AlertTriangle } from "lucide-react";

// // Mock data
// const mockApplication = {
//   id: "app-123",
//   applicant: {
//     name: "John Doe",
//     email: "john@example.com",
//   },
//   job: {
//     title: "Senior Full Stack Developer",
//     department: "Engineering",
//   },
//   status: "UNDER_REVIEW",
//   flag: "YELLOW",
//   warningMessage: "Resume appears to contain AI-generated content. Please review.",
//   submittedAt: "2026-01-25T10:30:00Z",
//   llmAnalysis: {
//     skillsMatchScore: 75,
//     matchedSkills: ["React", "Node.js", "TypeScript", "PostgreSQL"],
//     missingSkills: ["AWS", "Docker"],
//     projectQuality: 70,
//     originalityScore: 65,
//     redFlags: ["Possible AI-generated resume sections", "Generic project descriptions"],
//     recommendation: "MAYBE",
//     finalScore: 72,
//   },
//   timeline: [
//     { status: "SUBMITTED", date: "2026-01-25", message: "Application received" },
//     { status: "UNDER_REVIEW", date: "2026-01-25", message: "AI analysis completed" },
//   ],
// };

// const statusConfig = {
//   SUBMITTED: { label: "Submitted", color: "bg-blue-100 text-blue-800", icon: FileText },
//   UNDER_REVIEW: { label: "Under Review", color: "bg-yellow-100 text-yellow-800", icon: Clock },
//   INTERVIEW_SCHEDULED: { label: "Interview Scheduled", color: "bg-purple-100 text-purple-800", icon: Calendar },
//   INTERVIEWED: { label: "Interviewed", color: "bg-indigo-100 text-indigo-800", icon: CheckCircle2 },
//   ACCEPTED: { label: "Accepted", color: "bg-green-100 text-green-800", icon: CheckCircle2 },
//   REJECTED: { label: "Rejected", color: "bg-red-100 text-red-800", icon: AlertCircle },
// };

// const flagConfig = {
//   GREEN: { label: "High Quality", color: "text-green-600", bgColor: "bg-green-50 border-green-200" },
//   YELLOW: { label: "Needs Review", color: "text-yellow-600", bgColor: "bg-yellow-50 border-yellow-200" },
//   RED: { label: "Low Quality", color: "text-red-600", bgColor: "bg-red-50 border-red-200" },
// };

// export default function TrackApplicationPage() {
//   const status = statusConfig[mockApplication.status as keyof typeof statusConfig];
//   const flag = flagConfig[mockApplication.flag as keyof typeof flagConfig];
//   const StatusIcon = status.icon;

//   return (
//     <>
//       <Navbar />
//       <main className="min-h-screen gradient-mesh py-12">
//         <div className="container mx-auto px-4 max-w-5xl">
//           <div className="mb-12">
//             <h1 className="text-5xl font-bold mb-3 text-gray-900">Track Your Application</h1>
//             <p className="text-gray-600 text-lg">Application ID: <span className="font-mono font-medium text-emerald-600">{mockApplication.id}</span></p>
//           </div>

//           {/* Status Card */}
//           <Card className="mb-8 shadow-soft border-2">
//             <CardHeader>
//               <div className="flex items-center justify-between">
//                 <div>
//                   <CardTitle className="text-2xl mb-2">{mockApplication.job.title}</CardTitle>
//                   <CardDescription className="text-base">{mockApplication.job.department}</CardDescription>
//                 </div>
//                 <Badge className={`${status.color} text-base px-4 py-2`}>
//                   <StatusIcon className="h-5 w-5 mr-2" />
//                   {status.label}
//                 </Badge>
//               </div>
//             </CardHeader>
//             <CardContent>
//               <div className="text-sm text-gray-600">
//                 Submitted on {new Date(mockApplication.submittedAt).toLocaleDateString('en-US', {
//                   year: 'numeric',
//                   month: 'long',
//                   day: 'numeric',
//                 })}
//               </div>
//             </CardContent>
//           </Card>

//           {/* Warning Message */}
//           {mockApplication.warningMessage && mockApplication.flag === "YELLOW" && (
//             <Card className={`mb-8 border-2 ${flag.bgColor} shadow-soft`}>
//               <CardContent className="pt-6">
//                 <div className="flex items-start gap-4">
//                   <AlertTriangle className={`h-6 w-6 ${flag.color} flex-shrink-0 mt-0.5`} />
//                   <div>
//                     <h3 className={`font-bold text-lg mb-2 ${flag.color}`}>Attention Required</h3>
//                     <p className="text-sm text-gray-700 mb-3">{mockApplication.warningMessage}</p>
//                     <p className="text-sm text-gray-600">
//                       You can proceed with the application, but this may affect your evaluation. We encourage authentic, original content.
//                     </p>
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>
//           )}

//           {/* AI Analysis Results */}
//           <Card className="mb-8 shadow-soft border-2">
//             <CardHeader>
//               <CardTitle className="text-2xl">AI Analysis Results</CardTitle>
//               <CardDescription className="text-base">
//                 Our system has evaluated your application based on job requirements
//               </CardDescription>
//             </CardHeader>
//             <CardContent className="space-y-8">
//               {/* Overall Score */}
//               <div>
//                 <div className="flex items-center justify-between mb-4">
//                   <span className="font-bold text-lg text-gray-900">Overall Score</span>
//                   <span className="text-4xl font-bold text-emerald-600">
//                     {mockApplication.llmAnalysis.finalScore}/100
//                   </span>
//                 </div>
//                 <div className="w-full bg-gray-200 rounded-full h-4">
//                   <div
//                     className="bg-gradient-to-r from-emerald-500 to-teal-500 h-4 rounded-full transition-all shadow-sm"
//                     style={{ width: `${mockApplication.llmAnalysis.finalScore}%` }}
//                   />
//                 </div>
//               </div>

//               <Separator />

//               {/* Skills Match */}
//               <div>
//                 <h3 className="font-semibold mb-3">Skills Match ({mockApplication.llmAnalysis.skillsMatchScore}%)</h3>
//                 <div className="space-y-3">
//                   <div>
//                     <p className="text-sm text-muted-foreground mb-2">Matched Skills:</p>
//                     <div className="flex flex-wrap gap-2">
//                       {mockApplication.llmAnalysis.matchedSkills.map((skill) => (
//                         <Badge key={skill} variant="secondary" className="bg-green-100 text-green-800">
//                           <CheckCircle2 className="h-3 w-3 mr-1" />
//                           {skill}
//                         </Badge>
//                       ))}
//                     </div>
//                   </div>
//                   {mockApplication.llmAnalysis.missingSkills.length > 0 && (
//                     <div>
//                       <p className="text-sm text-muted-foreground mb-2">Missing Skills:</p>
//                       <div className="flex flex-wrap gap-2">
//                         {mockApplication.llmAnalysis.missingSkills.map((skill) => (
//                           <Badge key={skill} variant="outline" className="text-orange-600 border-orange-300">
//                             {skill}
//                           </Badge>
//                         ))}
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               </div>

//               <Separator />

//               {/* Quality Metrics */}
//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <p className="text-sm text-muted-foreground mb-1">Project Quality</p>
//                   <div className="flex items-center gap-2">
//                     <div className="flex-1 bg-slate-200 rounded-full h-2">
//                       <div
//                         className="bg-blue-600 h-2 rounded-full"
//                         style={{ width: `${mockApplication.llmAnalysis.projectQuality}%` }}
//                       />
//                     </div>
//                     <span className="text-sm font-medium">{mockApplication.llmAnalysis.projectQuality}%</span>
//                   </div>
//                 </div>
//                 <div>
//                   <p className="text-sm text-muted-foreground mb-1">Originality</p>
//                   <div className="flex items-center gap-2">
//                     <div className="flex-1 bg-slate-200 rounded-full h-2">
//                       <div
//                         className="bg-purple-600 h-2 rounded-full"
//                         style={{ width: `${mockApplication.llmAnalysis.originalityScore}%` }}
//                       />
//                     </div>
//                     <span className="text-sm font-medium">{mockApplication.llmAnalysis.originalityScore}%</span>
//                   </div>
//                 </div>
//               </div>

//               {/* Red Flags */}
//               {mockApplication.llmAnalysis.redFlags.length > 0 && (
//                 <>
//                   <Separator />
//                   <div>
//                     <h3 className="font-semibold mb-3 flex items-center gap-2">
//                       <AlertCircle className="h-5 w-5 text-red-600" />
//                       Areas for Improvement
//                     </h3>
//                     <ul className="space-y-2">
//                       {mockApplication.llmAnalysis.redFlags.map((flag, idx) => (
//                         <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
//                           <span className="text-red-600">•</span>
//                           {flag}
//                         </li>
//                       ))}
//                     </ul>
//                   </div>
//                 </>
//               )}
//             </CardContent>
//           </Card>

//           {/* Timeline */}
//           <Card>
//             <CardHeader>
//               <CardTitle>Application Timeline</CardTitle>
//               <CardDescription>Track the progress of your application</CardDescription>
//             </CardHeader>
//             <CardContent>
//               <div className="space-y-4">
//                 {mockApplication.timeline.map((event, idx) => {
//                   const eventStatus = statusConfig[event.status as keyof typeof statusConfig];
//                   const EventIcon = eventStatus.icon;
//                   return (
//                     <div key={idx} className="flex gap-4">
//                       <div className="flex flex-col items-center">
//                         <div className={`h-8 w-8 rounded-full flex items-center justify-center ${eventStatus.color}`}>
//                           <EventIcon className="h-4 w-4" />
//                         </div>
//                         {idx < mockApplication.timeline.length - 1 && (
//                           <div className="w-0.5 h-full bg-slate-200 my-1" />
//                         )}
//                       </div>
//                       <div className="flex-1 pb-4">
//                         <p className="font-semibold">{event.message}</p>
//                         <p className="text-sm text-muted-foreground">
//                           {new Date(event.date).toLocaleDateString('en-US', {
//                             year: 'numeric',
//                             month: 'long',
//                             day: 'numeric',
//                           })}
//                         </p>
//                       </div>
//                     </div>
//                   );
//                 })}
//                 <div className="flex gap-4">
//                   <div className="h-8 w-8 rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center">
//                     <Clock className="h-4 w-4 text-slate-400" />
//                   </div>
//                   <div className="flex-1">
//                     <p className="font-semibold text-muted-foreground">Next Steps</p>
//                     <p className="text-sm text-muted-foreground">
//                       HR team is reviewing your application. You'll be notified about the next steps soon.
//                     </p>
//                   </div>
//                 </div>
//               </div>
//             </CardContent>
//           </Card>
//         </div>
//       </main>
//       <Footer />
//     </>
//   );
// }

"use client";

import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  Calendar,
  AlertTriangle,
  Search,
} from "lucide-react";

const API_BASE = "http://localhost:3001/api";

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  SUBMITTED:            { label: "Submitted",           color: "bg-blue-100 text-blue-800",   icon: FileText },
  UNDER_REVIEW:         { label: "Under Review",        color: "bg-yellow-100 text-yellow-800", icon: Clock },
  INTERVIEW_SCHEDULED:  { label: "Interview Scheduled", color: "bg-purple-100 text-purple-800", icon: Calendar },
  INTERVIEWED:          { label: "Interviewed",         color: "bg-indigo-100 text-indigo-800", icon: CheckCircle2 },
  ACCEPTED:             { label: "Accepted",            color: "bg-green-100 text-green-800",  icon: CheckCircle2 },
  REJECTED:             { label: "Rejected",            color: "bg-red-100 text-red-800",      icon: AlertCircle },
};

const flagConfig: Record<string, { label: string; color: string; bgColor: string }> = {
  GREEN:  { label: "High Quality",  color: "text-green-600",  bgColor: "bg-green-50 border-green-200" },
  YELLOW: { label: "Needs Review",  color: "text-yellow-600", bgColor: "bg-yellow-50 border-yellow-200" },
  RED:    { label: "Low Quality",   color: "text-red-600",    bgColor: "bg-red-50 border-red-200" },
};

export default function TrackApplicationPage() {
  const [applicationId, setApplicationId] = useState("");
  const [application, setApplication] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    const trimmedId = applicationId.trim();
    if (!trimmedId) {
      setError("Please enter an Application ID");
      return;
    }
    setLoading(true);
    setError("");
    setApplication(null);

    try {
      const res = await fetch(`${API_BASE}/applications/${trimmedId}/track`);
      if (res.status === 404) {
        setError("No application found with this ID. Please check and try again.");
        return;
      }
      if (!res.ok) {
        setError("Something went wrong. Please try again.");
        return;
      }
      const data = await res.json();
      setApplication(data);
    } catch (err) {
      console.error(err);
      setError("Could not connect to server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const status = application ? statusConfig[application.status] ?? statusConfig["SUBMITTED"] : null;
  const flag   = application?.flag ? flagConfig[application.flag] : null;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="mb-10">
            <h1 className="text-4xl font-bold mb-2 text-gray-900">Track Your Application</h1>
            <p className="text-gray-600 text-lg">Enter your Application ID to see the current status</p>
          </div>

          {/* Search Box */}
          <Card className="mb-8 shadow-sm">
            <CardContent className="pt-6">
              <div className="flex gap-3">
                <Input
                  placeholder="Enter your Application ID (e.g. clxyz123...)"
                  value={applicationId}
                  onChange={(e) => setApplicationId(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="flex-1 font-mono"
                />
                <Button onClick={handleSearch} disabled={loading}>
                  {loading ? (
                    <Clock className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4 mr-2" />
                  )}
                  {loading ? "Searching..." : "Track"}
                </Button>
              </div>
              {error && (
                <p className="text-red-600 text-sm mt-3 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Results */}
          {application && status && (
            <>
              {/* Status Card */}
              <Card className="mb-6 shadow-sm border-2">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-2xl mb-1">
                        {application.job?.title ?? "Position"}
                      </CardTitle>
                      <CardDescription className="text-base">
                        {application.job?.department?.name ?? "Department"}
                      </CardDescription>
                    </div>
                    <Badge className={`${status.color} text-sm px-4 py-2`}>
                      <status.icon className="h-4 w-4 mr-2" />
                      {status.label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    Application ID:{" "}
                    <span className="font-mono font-medium text-emerald-600">{application.id}</span>
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    Submitted on{" "}
                    {new Date(application.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </CardContent>
              </Card>

              {/* Warning Banner */}
              {application.warningMessage && flag && (
                <Card className={`mb-6 border-2 ${flag.bgColor} shadow-sm`}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <AlertTriangle className={`h-6 w-6 ${flag.color} flex-shrink-0 mt-0.5`} />
                      <div>
                        <h3 className={`font-bold text-lg mb-2 ${flag.color}`}>Attention Required</h3>
                        <p className="text-sm text-gray-700 mb-2">{application.warningMessage}</p>
                        <p className="text-sm text-gray-600">
                          You can proceed, but this may affect your evaluation. We encourage authentic, original content.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* AI Analysis */}
              {application.llmAnalysis && (
                <Card className="mb-6 shadow-sm border-2">
                  <CardHeader>
                    <CardTitle className="text-xl">AI Analysis Results</CardTitle>
                    <CardDescription>
                      Our system evaluated your application based on job requirements
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Overall Score */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-bold text-lg text-gray-900">Overall Score</span>
                        <span className="text-4xl font-bold text-emerald-600">
                          {application.llmAnalysis.finalScore}/100
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-4">
                        <div
                          className="bg-gradient-to-r from-emerald-500 to-teal-500 h-4 rounded-full transition-all"
                          style={{ width: `${application.llmAnalysis.finalScore}%` }}
                        />
                      </div>
                    </div>

                    <Separator />

                    {/* Skills Match */}
                    {(application.llmAnalysis.matchedSkills?.length > 0 ||
                      application.llmAnalysis.missingSkills?.length > 0) && (
                      <div>
                        <h3 className="font-semibold mb-3">
                          Skills Match ({application.llmAnalysis.skillsMatchScore}%)
                        </h3>
                        {application.llmAnalysis.matchedSkills?.length > 0 && (
                          <div className="mb-3">
                            <p className="text-sm text-gray-500 mb-2">Matched Skills:</p>
                            <div className="flex flex-wrap gap-2">
                              {application.llmAnalysis.matchedSkills.map((skill: string) => (
                                <Badge key={skill} className="bg-green-100 text-green-800">
                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        {application.llmAnalysis.missingSkills?.length > 0 && (
                          <div>
                            <p className="text-sm text-gray-500 mb-2">Missing Skills:</p>
                            <div className="flex flex-wrap gap-2">
                              {application.llmAnalysis.missingSkills.map((skill: string) => (
                                <Badge key={skill} variant="outline" className="text-orange-600 border-orange-300">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <Separator />

                    {/* Quality Metrics */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Project Quality</p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{ width: `${application.llmAnalysis.projectQuality}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{application.llmAnalysis.projectQuality}%</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Originality</p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-purple-600 h-2 rounded-full"
                              style={{ width: `${application.llmAnalysis.originalityScore}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{application.llmAnalysis.originalityScore}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Red Flags */}
                    {application.llmAnalysis.redFlags?.length > 0 && (
                      <>
                        <Separator />
                        <div>
                          <h3 className="font-semibold mb-3 flex items-center gap-2">
                            <AlertCircle className="h-5 w-5 text-red-600" />
                            Areas for Improvement
                          </h3>
                          <ul className="space-y-1">
                            {application.llmAnalysis.redFlags.map((f: string, idx: number) => (
                              <li key={idx} className="text-sm text-gray-500 flex items-start gap-2">
                                <span className="text-red-600">•</span>
                                {f}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Timeline */}
              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle>Application Timeline</CardTitle>
                  <CardDescription>Track the progress of your application</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {(application.timeline ?? []).map((event: any, idx: number) => {
                      const ev = statusConfig[event.status] ?? statusConfig["SUBMITTED"];
                      return (
                        <div key={idx} className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center ${ev.color}`}>
                              <ev.icon className="h-4 w-4" />
                            </div>
                            {idx < (application.timeline?.length ?? 0) - 1 && (
                              <div className="w-0.5 h-full bg-gray-200 my-1" />
                            )}
                          </div>
                          <div className="flex-1 pb-4">
                            <p className="font-semibold">{event.message}</p>
                            <p className="text-sm text-gray-500">
                              {new Date(event.date).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    <div className="flex gap-4">
                      <div className="h-8 w-8 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center">
                        <Clock className="h-4 w-4 text-gray-400" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-500">Next Steps</p>
                        <p className="text-sm text-gray-500">
                          HR team is reviewing your application. You'll be notified about next steps soon.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}