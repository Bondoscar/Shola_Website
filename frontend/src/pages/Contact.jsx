import { useState } from "react";
import api, { formatApiErrorDetail } from "@/lib/api";
import { toast } from "sonner";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const services = [
  "Software Application Development",
  "Mobile Application Development",
  "Cloud Consulting",
  "Security Consulting",
  "IT Infrastructure",
  "System Support",
  "Strategic IT Outsourcing",
  "Other",
];

export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    subject: "",
    message: "",
    service_interest: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/contact", form);
      setSubmitted(true);
      toast.success("Message sent. We'll be in touch.");
      setForm({ name: "", email: "", company: "", phone: "", subject: "", message: "", service_interest: "" });
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Failed to send");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20 lg:py-24">
          <div className="text-xs uppercase tracking-[0.2em] font-bold text-blue-600 mb-4">
            Contact
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl tracking-tighter font-medium text-slate-900 max-w-3xl leading-[1.05]">
            Tell us what you&apos;re building.
          </h1>
          <p className="mt-6 text-slate-600 text-lg max-w-2xl">
            Every conversation starts with a 45-minute call with a senior engineer — no
            sales scripts, no theatre. Just hard questions and clear answers.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-8">
            <div>
              <h2 className="text-xs uppercase tracking-[0.2em] font-bold text-blue-600 mb-3">
                Direct lines
              </h2>
              <div className="space-y-5 mt-6">
                <div className="flex items-start gap-4">
                  <Mail className="h-5 w-5 text-slate-700 mt-0.5" />
                  <div>
                    <div className="text-sm text-slate-500">Email</div>
                    <div className="text-slate-900 font-mono text-sm">contact@nexacore.systems</div>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <Phone className="h-5 w-5 text-slate-700 mt-0.5" />
                  <div>
                    <div className="text-sm text-slate-500">Phone</div>
                    <div className="text-slate-900 font-mono text-sm">+1 (415) 555-0142</div>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <MapPin className="h-5 w-5 text-slate-700 mt-0.5" />
                  <div>
                    <div className="text-sm text-slate-500">Headquarters</div>
                    <div className="text-slate-900 text-sm leading-relaxed">
                      221 Mission Street, Suite 1200<br />San Francisco, CA 94105
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 p-6 bg-slate-50">
              <h3 className="text-sm font-medium text-slate-900 mb-2">Response SLA</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Inbound enquiries are answered within 1 business day by a senior member of our team.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="border border-slate-200 p-8" data-testid="contact-form-card">
              {submitted ? (
                <div className="text-center py-12" data-testid="contact-success">
                  <Send className="h-10 w-10 text-blue-600 mx-auto mb-4" />
                  <h3 className="text-2xl font-display font-medium text-slate-900 mb-2">
                    Message received.
                  </h3>
                  <p className="text-slate-600">
                    A senior engineer will be in touch within 1 business day.
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => setSubmitted(false)}
                    className="rounded-sm mt-6"
                    data-testid="contact-send-another"
                  >
                    Send another message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" data-testid="contact-form">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name" className="text-sm font-medium">Name</Label>
                      <Input
                        id="name"
                        name="name"
                        required
                        value={form.name}
                        onChange={handleChange}
                        className="rounded-sm mt-1"
                        data-testid="contact-name"
                      />
                    </div>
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
                        data-testid="contact-email"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="company" className="text-sm font-medium">Company</Label>
                      <Input
                        id="company"
                        name="company"
                        value={form.company}
                        onChange={handleChange}
                        className="rounded-sm mt-1"
                        data-testid="contact-company"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone" className="text-sm font-medium">Phone</Label>
                      <Input
                        id="phone"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        className="rounded-sm mt-1"
                        data-testid="contact-phone"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="subject" className="text-sm font-medium">Subject</Label>
                    <Input
                      id="subject"
                      name="subject"
                      required
                      value={form.subject}
                      onChange={handleChange}
                      className="rounded-sm mt-1"
                      data-testid="contact-subject"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Service interest</Label>
                    <Select
                      value={form.service_interest}
                      onValueChange={(v) => setForm({ ...form, service_interest: v })}
                    >
                      <SelectTrigger
                        className="rounded-sm mt-1"
                        data-testid="contact-service-trigger"
                      >
                        <SelectValue placeholder="Select a service" />
                      </SelectTrigger>
                      <SelectContent>
                        {services.map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="message" className="text-sm font-medium">Message</Label>
                    <Textarea
                      id="message"
                      name="message"
                      rows={5}
                      required
                      value={form.message}
                      onChange={handleChange}
                      className="rounded-sm mt-1"
                      data-testid="contact-message"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="rounded-sm bg-blue-600 hover:bg-blue-700 text-white h-11 px-7"
                    data-testid="contact-submit"
                  >
                    {submitting ? "Sending..." : "Send message"}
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
