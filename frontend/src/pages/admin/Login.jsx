import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminLogin() {
  const { login, user, loading } = useAuth();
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
      <div className="hidden lg:flex w-1/2 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-slate-dark opacity-40" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Link to="/" className="flex items-center gap-2 group" data-testid="login-brand">
            <div className="h-8 w-8 bg-white text-slate-900 flex items-center justify-center">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="font-display font-semibold text-white tracking-tight text-lg">
              NexaCore<span className="text-blue-400">.</span>
            </span>
          </Link>
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-blue-400 font-bold mb-4">
              Admin Console
            </div>
            <h2 className="text-3xl lg:text-4xl tracking-tighter font-medium text-white leading-tight max-w-md">
              Manage jobs, applicants, and inbound enquiries — securely.
            </h2>
            <p className="mt-6 text-slate-400 text-sm max-w-md">
              All admin sessions are protected with httpOnly cookies, brute-force
              lockouts, and bcrypt-hashed credentials.
            </p>
          </div>
          <div className="text-xs text-slate-500 font-mono">v1.0 · secured</div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-10 flex items-center gap-2">
            <div className="h-8 w-8 bg-slate-900 text-white flex items-center justify-center">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="font-display font-semibold text-slate-900 tracking-tight text-lg">
              NexaCore<span className="text-blue-600">.</span>
            </span>
          </div>
          <div className="text-xs uppercase tracking-[0.2em] text-blue-600 font-bold mb-3">
            Admin Login
          </div>
          <h1 className="text-3xl font-display font-medium text-slate-900 tracking-tight mb-8">
            Sign in to your admin console.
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
                className="rounded-sm mt-1 h-11"
                placeholder="admin@nexacore.com"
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
                className="rounded-sm mt-1 h-11"
                data-testid="admin-login-password"
              />
            </div>

            {error && (
              <div
                className="text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-sm"
                data-testid="admin-login-error"
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={submitting}
              className="w-full rounded-sm bg-blue-600 hover:bg-blue-700 text-white h-11"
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
