import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Code2,
  Cloud,
  Lock,
  ServerCog,
  Headphones,
  Network,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/context/SettingsContext";

const services = [
  { icon: Code2, title: "Software & Mobile", desc: "Production-grade web and mobile products engineered for scale." },
  { icon: Cloud, title: "Cloud Consulting", desc: "Cloud-native re-platforming, FinOps, and zero-downtime migrations." },
  { icon: Lock, title: "Security Consulting", desc: "Zero-trust, audit readiness, and incident response programs." },
  { icon: Network, title: "IT Infrastructure", desc: "Resilient on-prem, cloud, and hybrid infrastructure." },
  { icon: Headphones, title: "System Support", desc: "24/7 managed support with strict SLAs and proactive monitoring." },
  { icon: ServerCog, title: "Strategic Outsourcing", desc: "Senior-only engineering pods that integrate as your team." },
];

const stats = [
  { kpi: "120+", label: "Engagements delivered" },
  { kpi: "99.99%", label: "Infrastructure uptime" },
  { kpi: "24 / 7", label: "Operations coverage" },
  { kpi: "ISO 27001", label: "Security aligned" },
];

const principles = [
  "Senior-only delivery teams. No bench rotation.",
  "Security is baked in, not bolted on.",
  "Transparent reporting and weekly executive briefings.",
  "Open IP, open code, open process.",
];

export default function Home() {
  const { settings } = useSettings();
  const headline = settings?.hero_headline || "Modern engineering for the next decade of enterprise.";
  const subline = settings?.hero_subline || "We design, build, secure, and operate the software, cloud, and infrastructure that ambitious organizations depend on.";
  const heroImage = settings?.hero_image_url;
  const tagline = settings?.tagline || "Engineering trust in technology";

  return (
    <div className="bg-white">
      {/* HERO */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 bg-dot-grid-dark opacity-50" />
        <div
          className="absolute -top-32 -right-32 h-[500px] w-[500px] rounded-full bg-emerald-500/20 blur-3xl"
          aria-hidden
        />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 py-24 lg:py-36 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 fade-in-up">
            <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-3 py-1.5 mb-8">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-xs font-medium text-slate-200 tracking-wide">
                {tagline}
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl tracking-tighter font-semibold text-white leading-[1.05]">
              {headline.split(" ").slice(0, -2).join(" ")}{" "}
              <span className="text-emerald-400">
                {headline.split(" ").slice(-2).join(" ")}
              </span>
            </h1>
            <p className="mt-8 text-lg text-slate-300 leading-relaxed max-w-xl">
              {subline}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link to="/contact">
                <Button
                  className="rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 h-12 px-7 text-sm font-semibold"
                  data-testid="hero-cta-primary"
                >
                  Start a project <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/services">
                <Button
                  variant="outline"
                  className="rounded-full border-white/20 bg-white/5 hover:bg-white/10 text-white h-12 px-7 text-sm"
                  data-testid="hero-cta-secondary"
                >
                  Explore services
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            {heroImage && (
              <div className="aspect-[4/5] overflow-hidden rounded-3xl border border-white/10 emerald-glow">
                <img
                  src={heroImage}
                  alt="Atlantech engineering"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="absolute -bottom-6 -left-6 bg-white text-slate-900 rounded-2xl p-5 max-w-[230px] shadow-xl hidden md:block">
              <div className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-600 mb-2">
                Trusted by
              </div>
              <div className="text-sm leading-relaxed text-slate-700">
                Fortune-500 finance, healthcare, and public-sector teams
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s) => (
            <div key={s.label}>
              <div className="text-3xl lg:text-4xl font-display font-semibold text-slate-900 tracking-tight">
                {s.kpi}
              </div>
              <div className="text-sm text-slate-500 mt-2">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section className="py-24 lg:py-32 bg-slate-50/50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-end mb-16">
            <div className="md:col-span-7">
              <div className="text-xs uppercase tracking-[0.2em] font-bold text-emerald-600 mb-4">
                What we do
              </div>
              <h2 className="text-3xl lg:text-5xl tracking-tighter font-semibold text-slate-900">
                Six disciplines.<br />One accountable team.
              </h2>
            </div>
            <div className="md:col-span-5 text-slate-600 text-base leading-relaxed">
              From greenfield products to legacy modernization and managed operations,
              we plug into your business with seasoned engineers who own outcomes.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((s, i) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.title}
                  className="bg-white rounded-2xl border border-slate-200 p-7 hover:border-emerald-300 hover:shadow-lg hover:-translate-y-1 transition-all group"
                  data-testid={`home-service-${i}`}
                >
                  <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-display font-semibold text-slate-900 tracking-tight mb-2">
                    {s.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRINCIPLES */}
      <section className="py-24 lg:py-32 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
          <div className="md:col-span-5">
            <div className="text-xs uppercase tracking-[0.2em] font-bold text-emerald-600 mb-4">
              How we operate
            </div>
            <h2 className="text-3xl lg:text-5xl tracking-tighter font-semibold text-slate-900 leading-tight">
              No buzzwords.<br />Just disciplined delivery.
            </h2>
            <p className="mt-6 text-slate-600 text-base leading-relaxed max-w-md">
              Our engagements are run like the products we ship —
              instrumented, reviewable, and ruthlessly focused on outcomes.
            </p>
          </div>
          <div className="md:col-span-7 space-y-3">
            {principles.map((p, i) => (
              <div
                key={p}
                className="flex items-start gap-4 bg-slate-50 border border-slate-200 rounded-2xl p-6"
              >
                <span className="font-mono text-xs text-emerald-600 mt-1">0{i + 1}</span>
                <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                <p className="text-slate-800 text-base">{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="relative overflow-hidden bg-slate-950 text-white rounded-3xl p-12 lg:p-16 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
            <div className="absolute inset-0 bg-dot-grid-dark opacity-40 pointer-events-none" />
            <div
              className="absolute -bottom-20 -left-20 h-[300px] w-[300px] rounded-full bg-emerald-500/20 blur-3xl"
              aria-hidden
            />
            <div className="relative md:col-span-8">
              <h2 className="text-3xl lg:text-5xl tracking-tighter font-semibold text-white leading-tight">
                Have a project that can&apos;t fail?{" "}
                <span className="text-emerald-400">Let&apos;s talk.</span>
              </h2>
              <p className="mt-5 text-slate-400 text-base max-w-xl">
                Free 45-minute strategy call with a senior engineer. No sales scripts. No theatre.
              </p>
            </div>
            <div className="relative md:col-span-4 flex md:justify-end">
              <Link to="/contact">
                <Button
                  className="rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 h-12 px-7 text-sm font-semibold"
                  data-testid="home-bottom-cta"
                >
                  Book a strategy call <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
