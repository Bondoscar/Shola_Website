import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api, { formatApiErrorDetail } from "@/lib/api";
import { toast } from "sonner";
import { ArrowLeft, MapPin, Briefcase, Banknote, Award, CheckCircle2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function CareerDetail() {
  const { slug } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    cover_letter: "",
    linkedin_url: "",
    portfolio_url: "",
    years_experience: "",
  });
  const [resume, setResume] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/jobs/${slug}`);
        setJob(data);
      } catch {
        setJob(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!resume) {
      toast.error("Please attach your resume (PDF or DOCX)");
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("job_id", job.id);
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append("resume", resume);
      await api.post("/applications", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSubmitted(true);
      toast.success("Application submitted successfully");
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20 text-slate-500">Loading...</div>;
  }
  if (!job) {
    return (
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20" data-testid="career-not-found">
        <h1 className="text-3xl font-display font-medium text-slate-900 mb-4">Role not found</h1>
        <Link to="/careers" className="text-blue-600 hover:underline">
          ← Back to careers
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
          <Link
            to="/careers"
            className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 mb-8"
            data-testid="career-back-link"
          >
            <ArrowLeft className="h-4 w-4" /> Back to all roles
          </Link>
          <div className="text-xs uppercase tracking-[0.2em] font-bold text-blue-600 mb-3">
            {job.department}
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl tracking-tighter font-medium text-slate-900">
            {job.title}
          </h1>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600">
            <span className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {job.location}</span>
            <span className="flex items-center gap-2"><Briefcase className="h-4 w-4" /> {job.employment_type}</span>
            <span className="flex items-center gap-2"><Award className="h-4 w-4" /> {job.experience_level}</span>
            {job.salary_range && (
              <span className="flex items-center gap-2"><Banknote className="h-4 w-4" /> {job.salary_range}</span>
            )}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-10">
            <div>
              <h2 className="text-xl font-display font-medium text-slate-900 mb-4">About the role</h2>
              <p className="text-slate-700 leading-relaxed">{job.description}</p>
            </div>

            {job.responsibilities?.length > 0 && (
              <div>
                <h2 className="text-xl font-display font-medium text-slate-900 mb-4">Responsibilities</h2>
                <ul className="space-y-3">
                  {job.responsibilities.map((r) => (
                    <li key={r} className="flex items-start gap-3 text-slate-700">
                      <CheckCircle2 className="h-4 w-4 text-blue-600 mt-1 flex-shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {job.requirements?.length > 0 && (
              <div>
                <h2 className="text-xl font-display font-medium text-slate-900 mb-4">What we look for</h2>
                <ul className="space-y-3">
                  {job.requirements.map((r) => (
                    <li key={r} className="flex items-start gap-3 text-slate-700">
                      <CheckCircle2 className="h-4 w-4 text-blue-600 mt-1 flex-shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {job.benefits?.length > 0 && (
              <div>
                <h2 className="text-xl font-display font-medium text-slate-900 mb-4">Benefits</h2>
                <ul className="space-y-3">
                  {job.benefits.map((r) => (
                    <li key={r} className="flex items-start gap-3 text-slate-700">
                      <CheckCircle2 className="h-4 w-4 text-blue-600 mt-1 flex-shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div
              className="border border-slate-200 p-8 sticky top-24"
              data-testid="application-form-card"
            >
              <h2 className="text-2xl font-display font-medium text-slate-900 mb-2">Apply for this role</h2>
              <p className="text-sm text-slate-500 mb-6">
                We respond to every applicant within 7 business days.
              </p>

              {submitted ? (
                <div
                  className="border border-blue-100 bg-blue-50 p-6 text-sm text-blue-900"
                  data-testid="application-success"
                >
                  Thanks for applying — your application is in our queue.
                  We&apos;ll be in touch shortly.
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" data-testid="application-form">
                  <div>
                    <Label htmlFor="full_name" className="text-sm font-medium">Full name</Label>
                    <Input
                      id="full_name"
                      name="full_name"
                      required
                      value={form.full_name}
                      onChange={handleChange}
                      className="rounded-sm mt-1"
                      data-testid="application-full-name"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        name="email"
                        required
                        value={form.email}
                        onChange={handleChange}
                        className="rounded-sm mt-1"
                        data-testid="application-email"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone" className="text-sm font-medium">Phone</Label>
                      <Input
                        id="phone"
                        name="phone"
                        required
                        value={form.phone}
                        onChange={handleChange}
                        className="rounded-sm mt-1"
                        data-testid="application-phone"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="years_experience" className="text-sm font-medium">Years of experience</Label>
                      <Input
                        id="years_experience"
                        name="years_experience"
                        value={form.years_experience}
                        onChange={handleChange}
                        className="rounded-sm mt-1"
                        data-testid="application-years"
                      />
                    </div>
                    <div>
                      <Label htmlFor="linkedin_url" className="text-sm font-medium">LinkedIn</Label>
                      <Input
                        id="linkedin_url"
                        name="linkedin_url"
                        value={form.linkedin_url}
                        onChange={handleChange}
                        className="rounded-sm mt-1"
                        placeholder="https://"
                        data-testid="application-linkedin"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="portfolio_url" className="text-sm font-medium">Portfolio / GitHub</Label>
                    <Input
                      id="portfolio_url"
                      name="portfolio_url"
                      value={form.portfolio_url}
                      onChange={handleChange}
                      className="rounded-sm mt-1"
                      placeholder="https://"
                      data-testid="application-portfolio"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cover_letter" className="text-sm font-medium">Why this role?</Label>
                    <Textarea
                      id="cover_letter"
                      name="cover_letter"
                      rows={4}
                      value={form.cover_letter}
                      onChange={handleChange}
                      className="rounded-sm mt-1"
                      data-testid="application-cover"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Resume (PDF or DOCX, ≤5MB)</Label>
                    <label
                      htmlFor="resume"
                      className="mt-1 cursor-pointer flex items-center gap-3 border border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50/30 px-4 py-3 rounded-sm transition-colors"
                    >
                      <Upload className="h-4 w-4 text-slate-500" />
                      <span className="text-sm text-slate-600 truncate">
                        {resume ? resume.name : "Click to upload your resume"}
                      </span>
                      <input
                        id="resume"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className="hidden"
                        required
                        onChange={(e) => setResume(e.target.files?.[0] || null)}
                        data-testid="application-resume"
                      />
                    </label>
                  </div>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-sm bg-blue-600 hover:bg-blue-700 text-white h-11"
                    data-testid="application-submit"
                  >
                    {submitting ? "Submitting..." : "Submit application"}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
