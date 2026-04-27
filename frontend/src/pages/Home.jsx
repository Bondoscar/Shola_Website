import { Link } from "react-router-dom";
import {
  ArrowRight,
  Code2,
  Cloud,
  ShieldCheck,
  ServerCog,
  HeadphonesIcon,
  Network,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const services = [
  { icon: Code2, title: "Software & Mobile Development", desc: "Production-grade web and mobile products engineered for scale, performance, and clarity." },
  { icon: Cloud, title: "Cloud & Security Consulting", desc: "Zero-trust architectures, cloud migrations, and continuous security postures across AWS, Azure, GCP." },
  { icon: Network, title: "IT Infrastructure", desc: "Resilient networks, virtualization, observability, and disaster recovery for mission-critical operations." },
  { icon: HeadphonesIcon, title: "System Support", desc: "24/7 managed support with strict SLAs, proactive monitoring, and incident response that is on-time, every time." },
  { icon: ServerCog, title: "Strategic IT Outsourcing", desc: "Dedicated engineering pods that integrate as your team — predictable cost, senior-only talent, full ownership." },
];

const stats = [
  { kpi: "120+", label: "Enterprise engagements" },
  { kpi: "99.99%", label: "Infrastructure uptime SLA" },
  { kpi: "24/7", label: "Support coverage" },
  { kpi: "ISO 27001", label: "Security aligned" },
];

const principles = [
  "Senior-only delivery teams. No bench rotation.",
  "Security baked-in, not bolted-on.",
  "Transparent reporting and weekly executive briefings.",
  "Open IP, open code, open process.",
];

export default function Home() {
  return (
    <div className="bg-white">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-slate-200">
        <div className="absolute inset-0 bg-grid-slate pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 py-24 lg:py-36 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 fade-in-up">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-bold text-blue-600 mb-6">
              <span className="h-px w-8 bg-blue-600" /> NexaCore Systems
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl tracking-tighter font-medium text-slate-900 leading-[1.05]">
              Engineering trust <br />
              in technology, <span className="text-blue-600">end-to-end.</span>
            </h1>
            <p className="mt-8 text-lg text-slate-600 leading-relaxed max-w-xl">
              We design, build, and operate the software, cloud, and infrastructure that
              modern enterprises depend on — secured, scalable, and shipped on time.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link to="/contact">
                <Button
                  className="rounded-sm bg-blue-600 hover:bg-blue-700 text-white h-11 px-6 text-sm"
                  data-testid="hero-cta-primary"
                >
                  Start a project <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/services">
                <Button
                  variant="outline"
                  className="rounded-sm border-slate-300 hover:bg-slate-50 text-slate-900 h-11 px-6 text-sm"
                  data-testid="hero-cta-secondary"
                >
                  Explore services
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="aspect-[4/5] overflow-hidden border border-slate-200 bg-slate-100">
              <img
                src="https://images.unsplash.com/photo-1504297050568-910d24c426d3"
                alt="NexaCore engineering"
                className="w-full h-full object-cover grayscale"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-white border border-slate-200 p-5 max-w-[220px] shadow-lg hidden md:block">
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600 mb-2">
                Trusted by
              </div>
              <div className="text-sm text-slate-700 leading-relaxed">
                Fortune-500 finance, healthcare, and public-sector teams
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="border-b border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s) => (
            <div key={s.label} className="border-l border-slate-300 pl-6">
              <div className="text-3xl lg:text-4xl font-display font-medium text-slate-900 tracking-tight">
                {s.kpi}
              </div>
              <div className="text-sm text-slate-500 mt-2">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section className="py-24 lg:py-32 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-end mb-16">
            <div className="md:col-span-7">
              <div className="text-xs uppercase tracking-[0.2em] font-bold text-blue-600 mb-4">
                What we do
              </div>
              <h2 className="text-3xl lg:text-5xl tracking-tighter font-medium text-slate-900">
                Five disciplines. One accountable team.
              </h2>
            </div>
            <div className="md:col-span-5 text-slate-600 text-base leading-relaxed">
              From greenfield products to legacy modernization and managed operations,
              we plug into your business with seasoned engineers who own outcomes.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-slate-200 border border-slate-200">
            {services.map((s, i) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.title}
                  className="bg-white p-8 transition-all hover:bg-slate-50 group"
                  data-testid={`home-service-${i}`}
                >
                  <Icon className="h-7 w-7 text-blue-600 mb-6 group-hover:scale-110 transition-transform" />
                  <h3 className="text-xl font-display font-medium text-slate-900 tracking-tight mb-3">
                    {s.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
                </div>
              );
            })}
            <div className="bg-slate-900 p-8 text-white flex flex-col justify-between">
              <div>
                <ShieldCheck className="h-7 w-7 text-blue-400 mb-6" />
                <h3 className="text-xl font-display font-medium tracking-tight mb-3">
                  Need something else?
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Tell us what you&apos;re building. We&apos;ll tell you the truth about scope, cost, and risk.
                </p>
              </div>
              <Link to="/contact" className="mt-6">
                <Button
                  className="rounded-sm bg-white text-slate-900 hover:bg-slate-100 text-sm h-10 px-5"
                  data-testid="home-services-contact-cta"
                >
                  Talk to us <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* PRINCIPLES */}
      <section className="py-24 lg:py-32 border-b border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
          <div className="md:col-span-5">
            <div className="text-xs uppercase tracking-[0.2em] font-bold text-blue-600 mb-4">
              How we operate
            </div>
            <h2 className="text-3xl lg:text-5xl tracking-tighter font-medium text-slate-900 leading-tight">
              No buzzwords. <br /> Just disciplined delivery.
            </h2>
            <p className="mt-6 text-slate-600 text-base leading-relaxed max-w-md">
              Our engagements are run like the products we ship —
              instrumented, reviewable, and ruthlessly focused on outcomes.
            </p>
          </div>
          <div className="md:col-span-7 space-y-6">
            {principles.map((p, i) => (
              <div key={p} className="flex items-start gap-4 border-b border-slate-200 pb-6">
                <span className="font-mono text-xs text-blue-600 mt-1">0{i + 1}</span>
                <CheckCircle2 className="h-5 w-5 text-slate-900 mt-0.5 flex-shrink-0" />
                <p className="text-slate-800 text-base">{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-24 lg:py-32 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-8">
            <h2 className="text-3xl lg:text-5xl tracking-tighter font-medium text-white leading-tight">
              Have a project that can&apos;t fail? <span className="text-blue-400">Let&apos;s talk.</span>
            </h2>
            <p className="mt-6 text-slate-400 text-base max-w-xl">
              Free 45-minute strategy call with a senior engineer. No sales scripts. No theatre.
            </p>
          </div>
          <div className="md:col-span-4 flex md:justify-end">
            <Link to="/contact">
              <Button
                className="rounded-sm bg-white text-slate-900 hover:bg-slate-100 h-12 px-7 text-sm font-medium"
                data-testid="home-bottom-cta"
              >
                Book a strategy call <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
