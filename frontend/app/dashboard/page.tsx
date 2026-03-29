// "use client";

// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
// import { Briefcase, Users, CheckCircle, Clock, TrendingUp, AlertCircle } from "lucide-react";

// export default function DashboardPage() {
//   const stats = [
//     {
//       title: "Active Job Postings",
//       value: "12",
//       change: "+2 this week",
//       icon: Briefcase,
//       color: "text-emerald-600",
//       bgColor: "bg-emerald-100",
//     },
//     {
//       title: "Total Applications",
//       value: "248",
//       change: "+34 this week",
//       icon: Users,
//       color: "text-blue-600",
//       bgColor: "bg-blue-100",
//     },
//     {
//       title: "Interviews Scheduled",
//       value: "18",
//       change: "+5 upcoming",
//       icon: Clock,
//       color: "text-purple-600",
//       bgColor: "bg-purple-100",
//     },
//     {
//       title: "Hired This Month",
//       value: "7",
//       change: "+2 vs last month",
//       icon: CheckCircle,
//       color: "text-teal-600",
//       bgColor: "bg-teal-100",
//     },
//   ];

//   const recentApplications = [
//     {
//       id: "1",
//       name: "Sarah Johnson",
//       position: "Senior Frontend Developer",
//       score: 92,
//       flag: "GREEN",
//       submittedAt: "2 hours ago",
//     },
//     {
//       id: "2",
//       name: "Michael Chen",
//       position: "Data Scientist",
//       score: 78,
//       flag: "YELLOW",
//       submittedAt: "5 hours ago",
//     },
//     {
//       id: "3",
//       name: "Emily Rodriguez",
//       position: "Product Designer",
//       score: 88,
//       flag: "GREEN",
//       submittedAt: "1 day ago",
//     },
//     {
//       id: "4",
//       name: "David Kim",
//       position: "Backend Engineer",
//       score: 45,
//       flag: "RED",
//       submittedAt: "1 day ago",
//     },
//   ];

//   const flagColors = {
//     GREEN: "bg-green-100 text-green-800",
//     YELLOW: "bg-yellow-100 text-yellow-800",
//     RED: "bg-red-100 text-red-800",
//   };

//   return (
//     <div className="space-y-8">
//       <div>
//         <h1 className="text-4xl font-bold mb-3 text-gray-900">Dashboard Overview</h1>
//         <p className="text-gray-600 text-lg">
//           Welcome back! Here's what's happening with your recruitment.
//         </p>
//       </div>

//       {/* Stats Grid */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//         {stats.map((stat) => {
//           const Icon = stat.icon;
//           return (
//             <Card key={stat.title} className="border-2 hover:border-emerald-300 transition-all hover:shadow-lg">
//               <CardContent className="pt-6">
//                 <div className="flex items-start justify-between">
//                   <div>
//                     <p className="text-sm text-gray-600 mb-2 font-medium">{stat.title}</p>
//                     <p className="text-4xl font-bold mb-2 text-gray-900">{stat.value}</p>
//                     <p className="text-xs text-gray-600 flex items-center gap-1">
//                       <TrendingUp className="h-3 w-3 text-emerald-600" />
//                       {stat.change}
//                     </p>
//                   </div>
//                   <div className={`h-14 w-14 rounded-xl ${stat.bgColor} flex items-center justify-center shadow-sm`}>
//                     <Icon className={`h-7 w-7 ${stat.color}`} />
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>
//           );
//         })}
//       </div>

//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//         {/* Recent Applications */}
//         <Card className="border-2 shadow-soft">
//           <CardHeader>
//             <CardTitle className="text-xl">Recent Applications</CardTitle>
//             <CardDescription>Latest candidates who applied</CardDescription>
//           </CardHeader>
//           <CardContent>
//             <div className="space-y-4">
//               {recentApplications.map((app) => (
//                 <div key={app.id} className="flex items-center justify-between p-4 rounded-xl border-2 hover:border-emerald-300 transition-all">
//                   <div className="flex-1">
//                     <p className="font-semibold text-gray-900">{app.name}</p>
//                     <p className="text-sm text-gray-600">{app.position}</p>
//                     <p className="text-xs text-gray-500 mt-1">{app.submittedAt}</p>
//                   </div>
//                   <div className="flex items-center gap-4">
//                     <div className="text-center">
//                       <p className="text-3xl font-bold text-emerald-600">{app.score}</p>
//                       <p className="text-xs text-gray-600">Score</p>
//                     </div>
//                     <span className={`px-4 py-2 rounded-lg text-xs font-bold ${flagColors[app.flag as keyof typeof flagColors]}`}>
//                       {app.flag}
//                     </span>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </CardContent>
//         </Card>

//         {/* Quick Actions & Alerts */}
//         <div className="space-y-6">
//           <Card className="border-2 shadow-soft">
//             <CardHeader>
//               <CardTitle className="text-xl">Pending Actions</CardTitle>
//               <CardDescription>Items requiring your attention</CardDescription>
//             </CardHeader>
//             <CardContent>
//               <div className="space-y-3">
//                 <div className="flex items-start gap-3 p-4 bg-yellow-50 border-2 border-yellow-200 rounded-xl">
//                   <AlertCircle className="h-6 w-6 text-yellow-600 flex-shrink-0 mt-0.5" />
//                   <div>
//                     <p className="text-sm font-semibold text-gray-900">15 applications need review</p>
//                     <p className="text-xs text-gray-600">AI flagged for manual screening</p>
//                   </div>
//                 </div>
//                 <div className="flex items-start gap-3 p-4 bg-blue-50 border-2 border-blue-200 rounded-xl">
//                   <Clock className="h-6 w-6 text-blue-600 flex-shrink-0 mt-0.5" />
//                   <div>
//                     <p className="text-sm font-semibold text-gray-900">3 interviews today</p>
//                     <p className="text-xs text-gray-600">Don't forget to prepare questions</p>
//                   </div>
//                 </div>
//                 <div className="flex items-start gap-3 p-4 bg-emerald-50 border-2 border-emerald-200 rounded-xl">
//                   <CheckCircle className="h-6 w-6 text-emerald-600 flex-shrink-0 mt-0.5" />
//                   <div>
//                     <p className="text-sm font-semibold text-gray-900">5 candidates ready for offer</p>
//                     <p className="text-xs text-gray-600">Recommended by AI analysis</p>
//                   </div>
//                 </div>
//               </div>
//             </CardContent>
//           </Card>

//           <Card className="border-2 shadow-soft">
//             <CardHeader>
//               <CardTitle className="text-xl">AI Insights</CardTitle>
//               <CardDescription>Recruitment analytics</CardDescription>
//             </CardHeader>
//             <CardContent>
//               <div className="space-y-6">
//                 <div>
//                   <div className="flex justify-between text-sm mb-3">
//                     <span className="text-gray-700 font-medium">High Quality Applications</span>
//                     <span className="font-bold text-emerald-600">62%</span>
//                   </div>
//                   <div className="w-full bg-gray-200 rounded-full h-3">
//                     <div className="bg-gradient-to-r from-emerald-500 to-teal-500 h-3 rounded-full shadow-sm" style={{ width: "62%" }} />
//                   </div>
//                 </div>
//                 <div>
//                   <div className="flex justify-between text-sm mb-3">
//                     <span className="text-gray-700 font-medium">Average Time to Hire</span>
//                     <span className="font-bold text-blue-600">12 days</span>
//                   </div>
//                   <div className="w-full bg-gray-200 rounded-full h-3">
//                     <div className="bg-gradient-to-r from-blue-500 to-cyan-500 h-3 rounded-full shadow-sm" style={{ width: "75%" }} />
//                   </div>
//                 </div>
//                 <div>
//                   <div className="flex justify-between text-sm mb-3">
//                     <span className="text-gray-700 font-medium">AI Accuracy Rate</span>
//                     <span className="font-bold text-purple-600">89%</span>
//                   </div>
//                   <div className="w-full bg-gray-200 rounded-full h-3">
//                     <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full shadow-sm" style={{ width: "89%" }} />
//                   </div>
//                 </div>
//               </div>
//             </CardContent>
//           </Card>
//         </div>
//       </div>
//     </div>
//   );
// }

"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, Users, CheckCircle, Clock, TrendingUp, AlertCircle } from "lucide-react";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

export default function DashboardPage() {
  const [stats, setStats] = useState([
    { title: "Active Job Postings", value: "...", change: "", icon: Briefcase, color: "text-emerald-600", bgColor: "bg-emerald-100" },
    { title: "Total Applications", value: "...", change: "", icon: Users, color: "text-blue-600", bgColor: "bg-blue-100" },
    { title: "Interviews Scheduled", value: "...", change: "", icon: Clock, color: "text-purple-600", bgColor: "bg-purple-100" },
    { title: "Hired This Month", value: "...", change: "", icon: CheckCircle, color: "text-teal-600", bgColor: "bg-teal-100" },
  ]);
  const [recentApplications, setRecentApplications] = useState<any[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [todayInterviews, setTodayInterviews] = useState(0);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [jobs, applications, interviews] = await Promise.all([
          api.jobs.getAll(true),
          api.applications.getAll(),
          api.interviews.getAll(),
        ]);

        const activeJobs = jobs.filter((j: any) => j.isActive).length;
        const totalApps = applications.length;
        const scheduledInterviews = interviews.filter((i: any) => i.status === 'SCHEDULED').length;

        // Hired this month = ONBOARDING status this month
        const now = new Date();
        const hiredThisMonth = applications.filter((a: any) => {
          if (a.status !== 'ONBOARDING') return false;
          const updated = new Date(a.updatedAt);
          return updated.getMonth() === now.getMonth() && updated.getFullYear() === now.getFullYear();
        }).length;

        // Pending review = SUBMITTED status
        const pending = applications.filter((a: any) => a.status === 'SUBMITTED').length;
        setPendingCount(pending);

        // Today's interviews
        const today = new Date().toISOString().split('T')[0];
        const todayCount = interviews.filter((i: any) =>
          i.scheduledAt && i.scheduledAt.startsWith(today)
        ).length;
        setTodayInterviews(todayCount);

        setStats([
          { title: "Active Job Postings", value: String(activeJobs), change: `${jobs.length} total`, icon: Briefcase, color: "text-emerald-600", bgColor: "bg-emerald-100" },
          { title: "Total Applications", value: String(totalApps), change: `${pending} pending review`, icon: Users, color: "text-blue-600", bgColor: "bg-blue-100" },
          { title: "Interviews Scheduled", value: String(scheduledInterviews), change: `${todayCount} today`, icon: Clock, color: "text-purple-600", bgColor: "bg-purple-100" },
          { title: "Hired This Month", value: String(hiredThisMonth), change: "ONBOARDING status", icon: CheckCircle, color: "text-teal-600", bgColor: "bg-teal-100" },
        ]);

        // Recent applications — last 4, sorted by date
        const recent = [...applications]
          .sort((a: any, b: any) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
          .slice(0, 4)
          .map((app: any) => {
            const llm = app.llmAnalysis || {};
            const score = app.score ?? llm.overallAnswerScore ?? null;
            const flag = app.flag || 'PENDING';
            const hoursAgo = Math.round((Date.now() - new Date(app.submittedAt).getTime()) / 3600000);
            const timeLabel = hoursAgo < 24 ? `${hoursAgo} hour${hoursAgo !== 1 ? 's' : ''} ago` : `${Math.round(hoursAgo / 24)} day${Math.round(hoursAgo / 24) !== 1 ? 's' : ''} ago`;
            return {
              id: app.id,
              name: app.applicant?.name || 'Unknown',
              position: app.job?.title || 'Unknown Position',
              score: score != null ? Math.round(score * 10) : null,
              flag,
              submittedAt: timeLabel,
            };
          });
        setRecentApplications(recent);

      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      }
    }
    loadDashboard();
  }, []);

  const flagColors: Record<string, string> = {
    GREEN: "bg-green-100 text-green-800",
    YELLOW: "bg-yellow-100 text-yellow-800",
    RED: "bg-red-100 text-red-800",
    PENDING: "bg-gray-100 text-gray-800",
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold mb-3 text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-600 text-lg">
          Welcome back! Here's what's happening with your recruitment.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="border-2 hover:border-emerald-300 transition-all hover:shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-2 font-medium">{stat.title}</p>
                    <p className="text-4xl font-bold mb-2 text-gray-900">{stat.value}</p>
                    <p className="text-xs text-gray-600 flex items-center gap-1">
                      <TrendingUp className="h-3 w-3 text-emerald-600" />
                      {stat.change}
                    </p>
                  </div>
                  <div className={`h-14 w-14 rounded-xl ${stat.bgColor} flex items-center justify-center shadow-sm`}>
                    <Icon className={`h-7 w-7 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <Card className="border-2 shadow-soft">
          <CardHeader>
            <CardTitle className="text-xl">Recent Applications</CardTitle>
            <CardDescription>Latest candidates who applied</CardDescription>
          </CardHeader>
          <CardContent>
            {recentApplications.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">No applications yet</p>
            ) : (
              <div className="space-y-4">
                {recentApplications.map((app) => (
                  <div key={app.id} className="flex items-center justify-between p-4 rounded-xl border-2 hover:border-emerald-300 transition-all">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{app.name}</p>
                      <p className="text-sm text-gray-600">{app.position}</p>
                      <p className="text-xs text-gray-500 mt-1">{app.submittedAt}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <p className="text-3xl font-bold text-emerald-600">
                          {app.score != null ? app.score : '—'}
                        </p>
                        <p className="text-xs text-gray-600">Score</p>
                      </div>
                      <span className={`px-4 py-2 rounded-lg text-xs font-bold ${flagColors[app.flag] || flagColors.PENDING}`}>
                        {app.flag}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions & Alerts */}
        <div className="space-y-6">
          <Card className="border-2 shadow-soft">
            <CardHeader>
              <CardTitle className="text-xl">Pending Actions</CardTitle>
              <CardDescription>Items requiring your attention</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-4 bg-yellow-50 border-2 border-yellow-200 rounded-xl">
                  <AlertCircle className="h-6 w-6 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{pendingCount} applications need review</p>
                    <p className="text-xs text-gray-600">Newly submitted, not yet reviewed</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 bg-blue-50 border-2 border-blue-200 rounded-xl">
                  <Clock className="h-6 w-6 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{todayInterviews} interview{todayInterviews !== 1 ? 's' : ''} today</p>
                    <p className="text-xs text-gray-600">Don't forget to prepare questions</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 bg-emerald-50 border-2 border-emerald-200 rounded-xl">
                  <CheckCircle className="h-6 w-6 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {recentApplications.filter(a => a.flag === 'GREEN').length} top candidates flagged GREEN
                    </p>
                    <p className="text-xs text-gray-600">Recommended by AI analysis</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 shadow-soft">
            <CardHeader>
              <CardTitle className="text-xl">AI Insights</CardTitle>
              <CardDescription>Recruitment analytics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-3">
                    <span className="text-gray-700 font-medium">High Quality Applications (GREEN)</span>
                    <span className="font-bold text-emerald-600">
                      {recentApplications.length > 0
                        ? Math.round((recentApplications.filter(a => a.flag === 'GREEN').length / recentApplications.length) * 100)
                        : 0}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-teal-500 h-3 rounded-full shadow-sm"
                      style={{
                        width: recentApplications.length > 0
                          ? `${Math.round((recentApplications.filter(a => a.flag === 'GREEN').length / recentApplications.length) * 100)}%`
                          : '0%'
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-3">
                    <span className="text-gray-700 font-medium">Average Time to Hire</span>
                    <span className="font-bold text-blue-600">12 days</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div className="bg-gradient-to-r from-blue-500 to-cyan-500 h-3 rounded-full shadow-sm" style={{ width: "75%" }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-3">
                    <span className="text-gray-700 font-medium">AI Accuracy Rate</span>
                    <span className="font-bold text-purple-600">89%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full shadow-sm" style={{ width: "89%" }} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}