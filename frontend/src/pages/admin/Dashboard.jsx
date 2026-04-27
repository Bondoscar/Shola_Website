import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "@/lib/api";
import { Briefcase, FileText, Mail, Activity } from "lucide-react";

const cards = [
  { key: "active_jobs", label: "Active jobs", icon: Briefcase, link: "/admin/jobs" },
  { key: "new_applications", label: "New applications", icon: FileText, link: "/admin/applications" },
  { key: "new_contacts", label: "New enquiries", icon: Mail, link: "/admin/contacts" },
  { key: "total_jobs", label: "Total jobs", icon: Activity, link: "/admin/jobs" },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/admin/stats");
        setStats(data);
      } catch {
        setStats({});
      }
    })();
  }, []);

  return (
    <div className="p-8 lg:p-12">
      <div className="text-xs uppercase tracking-[0.2em] font-bold text-blue-600 mb-3">
        Console overview
      </div>
      <h1 className="text-3xl lg:text-4xl font-display font-medium tracking-tight text-slate-900 mb-10">
        Dashboard
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.key}
              to={c.link}
              className="bg-white border border-slate-200 p-6 hover:border-slate-400 transition-colors group"
              data-testid={`dashboard-card-${c.key}`}
            >
              <Icon className="h-5 w-5 text-blue-600 mb-4" />
              <div className="text-3xl font-display font-medium text-slate-900 tracking-tight">
                {stats ? (stats[c.key] ?? 0) : "—"}
              </div>
              <div className="text-sm text-slate-500 mt-1">{c.label}</div>
            </Link>
          );
        })}
      </div>

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 p-6">
          <h2 className="text-base font-display font-medium text-slate-900 mb-4">
            Quick actions
          </h2>
          <div className="space-y-2">
            <Link
              to="/admin/jobs"
              className="block px-4 py-3 border border-slate-200 hover:bg-slate-50 text-sm text-slate-700"
              data-testid="quick-action-jobs"
            >
              → Manage job postings
            </Link>
            <Link
              to="/admin/applications"
              className="block px-4 py-3 border border-slate-200 hover:bg-slate-50 text-sm text-slate-700"
              data-testid="quick-action-applications"
            >
              → Review applications
            </Link>
            <Link
              to="/admin/contacts"
              className="block px-4 py-3 border border-slate-200 hover:bg-slate-50 text-sm text-slate-700"
              data-testid="quick-action-contacts"
            >
              → Inbound enquiries
            </Link>
          </div>
        </div>
        <div className="bg-slate-900 text-white p-6 border border-slate-900">
          <h2 className="text-base font-display font-medium mb-4">Today&apos;s focus</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Review {stats?.new_applications ?? 0} new applications and {stats?.new_contacts ?? 0} pending enquiries.
            Keep response times under 24 hours.
          </p>
        </div>
      </div>
    </div>
  );
}
