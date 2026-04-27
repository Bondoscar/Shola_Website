import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useSettings } from "@/context/SettingsContext";
import BrandLogo from "@/components/BrandLogo";

export default function AdminLogin() {
  const { login, user, loading } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && user) navigate("/admin");
  }, [loading, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);
    if (res.ok) {
      toast.success("Welcome back");
      navigate("/admin");
    } else {
      setError(res.error || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex bg-white">
      <div className="hidden lg:flex w-1/2 bg-slate-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-dot-grid-dark opacity-50" />
        <div
          className="absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full bg-emerald-500/20 blur-3xl"
          aria-hidden
        />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Link to="/" data-testid="login-brand">
            <BrandLogo variant="dark" size="lg" />
          </Link>
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-emerald-400 font-bold mb-4">
              Admin Console
            </div>
            <h2 className="text-3xl lg:text-4xl tracking-tighter font-semibold text-white leading-tight max-w-md">
              Manage jobs, applicants, content, and inbound enquiries — securely.
            </h2>
            <p className="mt-6 text-slate-400 text-sm max-w-md">
              All admin sessions are protected with httpOnly cookies, brute-force
              lockouts, and bcrypt-hashed credentials.
            </p>
          </div>
          <div className="text-xs text-slate-500 font-mono">v1.1 · secured</div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-10">
            <BrandLogo />
          </div>
          <div className="text-xs uppercase tracking-[0.2em] text-emerald-600 font-bold mb-3">
            Admin Login
          </div>
          <h1 className="text-3xl font-display font-semibold text-slate-900 tracking-tight mb-8">
            Sign in to your {settings?.brand_short || "Atlantech"} console.
          </h1>

          <form onSubmit={handleSubmit} className="space-y-5" data-testid="admin-login-form">
            <div>
              <Label htmlFor="email" className="text-sm font-medium">Email</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-xl mt-1 h-11"
                placeholder="admin@atlantech.inc"
                data-testid="admin-login-email"
              />
            </div>
            <div>
              <Label htmlFor="password" className="text-sm font-medium">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-xl mt-1 h-11"
                data-testid="admin-login-password"
              />
            </div>

            {error && (
              <div
                className="text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-xl"
                data-testid="admin-login-error"
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 h-11 font-semibold"
              data-testid="admin-login-submit"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign in"}
            </Button>
          </form>

          <Link to="/" className="block text-sm text-slate-500 hover:text-slate-900 mt-8" data-testid="login-back-home">
            ← Back to website
          </Link>
        </div>
      </div>
    </div>
  );
}
