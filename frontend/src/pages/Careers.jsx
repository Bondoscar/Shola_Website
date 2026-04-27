import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "@/lib/api";
import { ArrowUpRight, MapPin, Briefcase, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSettings } from "@/context/SettingsContext";

export default function Careers() {
  const { settings } = useSettings();
  const careersImage = settings?.careers_image_url;

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [department, setDepartment] = useState("all");

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/jobs");
        setJobs(data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const departments = Array.from(new Set(jobs.map((j) => j.department))).sort();
  const filtered = department === "all" ? jobs : jobs.filter((j) => j.department === department);

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20 lg:py-28 grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
          <div className="md:col-span-7">
            <div className="text-xs uppercase tracking-[0.2em] font-bold text-emerald-600 mb-4">
              Careers
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl tracking-tighter font-semibold text-slate-900 leading-[1.05]">
              Build the next decade of <span className="text-emerald-600">enterprise tech.</span>
            </h1>
            <p className="mt-6 text-slate-600 text-lg leading-relaxed max-w-xl">
              We hire senior, autonomous, and curious engineers who want to ship
              meaningful work for serious clients. No bench. No filler. No noise.
            </p>
          </div>
          {careersImage && (
            <div className="md:col-span-5">
              <div className="aspect-[4/5] overflow-hidden rounded-3xl border border-slate-200">
                <img
                  src={careersImage}
                  alt="Workplace"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
            <div>
              <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight text-slate-900">
                Open Positions
              </h2>
              <p className="text-slate-600 text-sm mt-2">
                {loading ? "Loading roles..." : `${filtered.length} role${filtered.length === 1 ? "" : "s"} currently open`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Filter className="h-4 w-4 text-slate-500" />
              <Select value={department} onValueChange={setDepartment}>
                <SelectTrigger
                  className="w-[220px] rounded-full border-slate-300 h-10"
                  data-testid="careers-department-filter"
                >
                  <SelectValue placeholder="All departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All departments</SelectItem>
                  {departments.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-20 text-slate-500" data-testid="careers-loading">Loading...</div>
          ) : filtered.length === 0 ? (
            <div
              className="rounded-2xl border border-slate-200 p-12 text-center text-slate-500"
              data-testid="careers-empty"
            >
              No open roles in this department right now. Check back soon — or send us your CV at
              <span className="font-mono text-slate-700"> {settings?.contact_email || "careers@atlantech.inc"}</span>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((job) => (
                <Link
                  key={job.id}
                  to={`/careers/${job.slug}`}
                  className="block bg-white rounded-2xl border border-slate-200 p-6 lg:p-7 hover:border-emerald-400 hover:shadow-md transition-all group"
                  data-testid={`career-card-${job.slug}`}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-7">
                      <div className="text-xs uppercase tracking-[0.18em] text-emerald-600 font-bold mb-2">
                        {job.department}
                      </div>
                      <h3 className="text-xl lg:text-2xl font-display font-semibold tracking-tight text-slate-900 group-hover:text-emerald-700 transition-colors">
                        {job.title}
                      </h3>
                    </div>
                    <div className="lg:col-span-4 flex flex-wrap gap-3 text-sm text-slate-600">
                      <span className="flex items-center gap-2 bg-slate-100 rounded-full px-3 py-1">
                        <MapPin className="h-3.5 w-3.5" /> {job.location}
                      </span>
                      <span className="flex items-center gap-2 bg-slate-100 rounded-full px-3 py-1">
                        <Briefcase className="h-3.5 w-3.5" /> {job.employment_type}
                      </span>
                    </div>
                    <div className="lg:col-span-1 flex lg:justify-end">
                      <div className="h-10 w-10 rounded-full border border-slate-200 flex items-center justify-center group-hover:bg-emerald-500 group-hover:border-emerald-500 group-hover:text-white transition-all">
                        <ArrowUpRight className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="bg-slate-950 text-white rounded-3xl p-12 lg:p-16 grid grid-cols-1 md:grid-cols-12 gap-10 items-center relative overflow-hidden">
            <div className="absolute inset-0 bg-dot-grid-dark opacity-40 pointer-events-none" />
            <div className="relative md:col-span-8">
              <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight">
                Don&apos;t see a role that fits?{" "}
                <span className="text-emerald-400">Reach out anyway.</span>
              </h2>
              <p className="mt-4 text-slate-400 max-w-xl">
                Exceptional engineers always have a seat at our table.
              </p>
            </div>
            <div className="relative md:col-span-4 flex md:justify-end">
              <Link to="/contact">
                <Button
                  className="rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 h-12 px-7 text-sm font-semibold"
                  data-testid="careers-bottom-cta"
                >
                  Get in touch <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
