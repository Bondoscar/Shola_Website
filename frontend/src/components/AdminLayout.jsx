import { Outlet, NavLink, Link, useNavigate } from "react-router-dom";
import { LayoutDashboard, Briefcase, FileText, Mail, LogOut, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/jobs", label: "Jobs", icon: Briefcase },
  { to: "/admin/applications", label: "Applications", icon: FileText },
  { to: "/admin/contacts", label: "Contacts", icon: Mail },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out");
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col" data-testid="admin-sidebar">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <Link to="/" className="flex items-center gap-2" data-testid="admin-brand-link">
            <div className="h-8 w-8 bg-slate-900 text-white flex items-center justify-center">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="font-display font-semibold text-slate-900 tracking-tight">
              NexaCore<span className="text-blue-600">.</span>
            </span>
          </Link>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-1">
          {links.map((l) => {
            const Icon = l.icon;
            return (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-sm text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`
                }
                data-testid={`admin-nav-${l.label.toLowerCase()}`}
              >
                <Icon className="h-4 w-4" />
                {l.label}
              </NavLink>
            );
          })}
        </nav>
        <div className="px-4 py-4 border-t border-slate-200">
          <div className="px-3 py-2 mb-2">
            <div className="text-xs text-slate-500">Signed in as</div>
            <div className="text-sm font-medium text-slate-900 truncate" data-testid="admin-user-email">
              {user?.email}
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start rounded-sm text-slate-600 hover:bg-slate-100"
            onClick={handleLogout}
            data-testid="admin-logout-button"
          >
            <LogOut className="h-4 w-4 mr-2" /> Sign out
          </Button>
        </div>
      </aside>
      <main className="flex-1 overflow-x-auto">
        <Outlet />
      </main>
    </div>
  );
}
