import { Award, Globe2, Users, Sparkles } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

const values = [
  { icon: Award, title: "Excellence", desc: "We earn trust through outcomes — every commit, every deploy, every conversation." },
  { icon: Globe2, title: "Transparency", desc: "Open code, open process, open dashboards. Always." },
  { icon: Users, title: "Partnership", desc: "We integrate with your team — your goals become our roadmap." },
  { icon: Sparkles, title: "Pragmatism", desc: "Engineering for the problem in front of us, not the one we wished we had." },
];

const timeline = [
  { year: "2019", title: "Founded", desc: "Started as a four-engineer collective consulting on cloud migrations." },
  { year: "2021", title: "Scaled mobile and security practices", desc: "Expanded into mobile development and security consulting." },
  { year: "2023", title: "Crossed 100 engagements", desc: "Delivered for finance, healthcare, and public sector clients across continents." },
  { year: "2025", title: "Managed Operations launched", desc: "24/7 system support and infrastructure management for enterprise clients." },
];

export default function About() {
  const { settings } = useSettings();
  const brandName = settings?.brand_name || "Atlantech Inc.";
  const aboutImage = settings?.about_image_url;

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20 lg:py-28 grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
          <div className="md:col-span-7">
            <div className="text-xs uppercase tracking-[0.2em] font-bold text-emerald-600 mb-4">
              About {settings?.brand_short || "Atlantech"}
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl tracking-tighter font-semibold text-slate-900 leading-[1.05]">
              We are an <span className="text-emerald-600">engineering firm</span>, not a body shop.
            </h1>
            <p className="mt-6 text-slate-600 text-lg leading-relaxed max-w-2xl">
              {brandName} was founded on a simple thesis: enterprises deserve
              technology partners who think like engineers and behave like fiduciaries.
              We build, secure, and operate technology with the rigor of the best
              software firms and the accountability of a trusted advisor.
            </p>
          </div>
          {aboutImage && (
            <div className="md:col-span-5">
              <div className="aspect-square overflow-hidden rounded-3xl border border-slate-200">
                <img
                  src={aboutImage}
                  alt="About"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="py-20 lg:py-24 border-b border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-xs uppercase tracking-[0.2em] font-bold text-emerald-600 mb-4">
            What we believe
          </div>
          <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight text-slate-900 mb-12 max-w-2xl">
            Four operating principles.
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {values.map((v, i) => {
              const Icon = v.icon;
              return (
                <div
                  key={v.title}
                  className="bg-white border border-slate-200 rounded-2xl p-7 hover:border-emerald-300 hover:shadow-md transition-all"
                  data-testid={`about-value-${i}`}
                >
                  <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-display font-semibold text-slate-900 mb-2">
                    {v.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{v.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-12">
          <div className="md:col-span-4">
            <div className="text-xs uppercase tracking-[0.2em] font-bold text-emerald-600 mb-4">
              Our story
            </div>
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight text-slate-900 leading-tight">
              Six years. Hundreds of releases. Zero compromises.
            </h2>
          </div>
          <div className="md:col-span-8 space-y-3">
            {timeline.map((t) => (
              <div
                key={t.year}
                className="grid grid-cols-12 gap-6 bg-slate-50 border border-slate-200 rounded-2xl p-6"
              >
                <div className="col-span-3 md:col-span-2 font-mono text-emerald-600 text-sm">
                  {t.year}
                </div>
                <div className="col-span-9 md:col-span-10">
                  <h3 className="text-lg font-display font-semibold text-slate-900 mb-1">
                    {t.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{t.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
