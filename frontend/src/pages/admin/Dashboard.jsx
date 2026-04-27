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
      <div className="text-xs uppercase tracking-[0.2em] font-bold text-emerald-600 mb-2">
        Console overview
      </div>
      <h1 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight text-slate-900 mb-10">
        Dashboard
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.key}
              to={c.link}
              className="bg-white border border-slate-200 rounded-2xl p-6 hover:border-emerald-400 hover:shadow-md transition-all group"
              data-testid={`dashboard-card-${c.key}`}
            >
              <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                <Icon className="h-4 w-4" />
              </div>
              <div className="text-3xl font-display font-semibold text-slate-900 tracking-tight">
                {stats ? (stats[c.key] ?? 0) : "—"}
              </div>
              <div className="text-sm text-slate-500 mt-1">{c.label}</div>
            </Link>
          );
        })}
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-7">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4">
            Quick actions
          </h2>
          <div className="space-y-2">
            <Link
              to="/admin/jobs"
              className="block px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 hover:border-emerald-300 text-sm text-slate-700"
              data-testid="quick-action-jobs"
            >
              → Manage job postings
            </Link>
            <Link
              to="/admin/applications"
              className="block px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 hover:border-emerald-300 text-sm text-slate-700"
              data-testid="quick-action-applications"
            >
              → Review applications
            </Link>
            <Link
              to="/admin/contacts"
              className="block px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 hover:border-emerald-300 text-sm text-slate-700"
              data-testid="quick-action-contacts"
            >
              → Inbound enquiries
            </Link>
            <Link
              to="/admin/settings"
              className="block px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 hover:border-emerald-300 text-sm text-slate-700"
              data-testid="quick-action-settings"
            >
              → Update site branding
            </Link>
          </div>
        </div>
        <div className="bg-slate-950 text-white p-7 rounded-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-dot-grid-dark opacity-40 pointer-events-none" />
          <div
            className="absolute -bottom-20 -right-20 h-[200px] w-[200px] rounded-full bg-emerald-500/25 blur-3xl"
            aria-hidden
          />
          <div className="relative">
            <h2 className="text-base font-display font-semibold mb-4">Today&apos;s focus</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Review {stats?.new_applications ?? 0} new applications and {stats?.new_contacts ?? 0} pending enquiries.
              Keep response times under 24 hours.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
