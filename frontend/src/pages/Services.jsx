import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Code2,
  Smartphone,
  Cloud,
  Lock,
  Network,
  HeadphonesIcon,
  Users,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

const services = [
  {
    icon: Code2,
    title: "Software Application Development",
    summary: "Custom enterprise web applications, internal tools, and SaaS platforms.",
    bullets: [
      "Modern stacks: React, Next.js, Python, Node.js, Go",
      "Microservices and modular monoliths",
      "API design, integrations, and migrations",
      "Performance, accessibility, and SEO baked in",
    ],
  },
  {
    icon: Smartphone,
    title: "Mobile Application Development",
    summary: "iOS, Android, and cross-platform apps engineered for reliability.",
    bullets: [
      "React Native and Flutter expertise",
      "Native modules when it counts",
      "App Store / Play Store deployment",
      "Offline-first patterns and analytics",
    ],
  },
  {
    icon: HeadphonesIcon,
    title: "System Support",
    summary: "Managed support for production systems with strict SLAs.",
    bullets: [
      "24/7 monitoring and alerting",
      "Tier-1 to Tier-3 escalation",
      "Knowledge-base authoring",
      "Quarterly health reviews",
    ],
  },
  {
    icon: Cloud,
    title: "Cloud Consulting",
    summary: "Migrations, modernization, and FinOps for AWS, Azure, and GCP.",
    bullets: [
      "Lift-and-shift to cloud-native re-platforming",
      "Kubernetes, serverless, and IaC",
      "Cost optimization and right-sizing",
      "Multi-cloud and hybrid architectures",
    ],
  },
  {
    icon: Lock,
    title: "Security Consulting",
    summary: "Zero-trust, audit readiness, and incident response.",
    bullets: [
      "Penetration testing and threat modeling",
      "IAM, SIEM, EDR implementations",
      "ISO 27001 and SOC 2 alignment",
      "Tabletop exercises and DFIR",
    ],
  },
  {
    icon: Network,
    title: "IT Infrastructure",
    summary: "Resilient on-prem, cloud, and hybrid infrastructure.",
    bullets: [
      "Network design and segmentation",
      "Virtualization and storage",
      "DR/BCP planning and execution",
      "Observability stack: Prometheus, Grafana, ELK",
    ],
  },
  {
    icon: Users,
    title: "Strategic IT Outsourcing",
    summary: "Senior engineering pods that integrate as your team.",
    bullets: [
      "Dedicated squads with one accountable lead",
      "Predictable monthly engagement",
      "Full code and IP ownership for clients",
      "Time-zone aligned delivery",
    ],
  },
];

export default function Services() {
  return (
    <div className="bg-white">
      <section className="border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20 lg:py-28">
          <div className="text-xs uppercase tracking-[0.2em] font-bold text-blue-600 mb-4">
            Services
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl tracking-tighter font-medium text-slate-900 max-w-3xl leading-[1.05]">
            What we do, in detail.
          </h1>
          <p className="mt-6 text-slate-600 text-lg max-w-2xl leading-relaxed">
            Seven disciplines. One philosophy: every line of code, every cloud
            account, every alert is delivered with the discipline of an engineering
            firm that knows downtime is unacceptable.
          </p>
        </div>
      </section>

      <section className="py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-px bg-slate-200 border border-slate-200">
          {services.map((s, i) => {
            const Icon = s.icon;
            return (
              <div
                key={s.title}
                className="bg-white grid grid-cols-1 md:grid-cols-12 gap-8 p-8 lg:p-12"
                data-testid={`service-${i}`}
              >
                <div className="md:col-span-1">
                  <div className="font-mono text-xs text-blue-600">0{i + 1}</div>
                </div>
                <div className="md:col-span-4 flex flex-col gap-4">
                  <Icon className="h-8 w-8 text-slate-900" />
                  <h2 className="text-2xl lg:text-3xl font-display font-medium tracking-tight text-slate-900">
                    {s.title}
                  </h2>
                  <p className="text-slate-600 text-base leading-relaxed">{s.summary}</p>
                </div>
                <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {s.bullets.map((b) => (
                    <div key={b} className="flex items-start gap-3">
                      <CheckCircle2 className="h-4 w-4 text-blue-600 mt-1 flex-shrink-0" />
                      <span className="text-sm text-slate-700">{b}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-t border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-8">
            <h2 className="text-3xl lg:text-4xl font-display font-medium tracking-tight text-slate-900">
              Pick a discipline, or let us build a program across all of them.
            </h2>
          </div>
          <div className="md:col-span-4 flex md:justify-end">
            <Link to="/contact">
              <Button
                className="rounded-sm bg-blue-600 hover:bg-blue-700 text-white h-12 px-7 text-sm"
                data-testid="services-contact-cta"
              >
                Start a conversation <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
