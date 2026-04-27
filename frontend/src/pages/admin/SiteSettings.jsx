import { useEffect, useState } from "react";
import api, { API, formatApiErrorDetail } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Upload, Save, Image as ImageIcon, Send, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { useSettings } from "@/context/SettingsContext";

const imageFields = [
  { field: "logo_url", label: "Brand Logo", help: "Square logo (PNG/SVG/WEBP, ≤4MB). Leave empty to use the default icon." },
  { field: "hero_image_url", label: "Hero Image (Home page)", help: "Tall image, 4:5 ratio works best." },
  { field: "about_image_url", label: "About Image", help: "Square image preferred." },
  { field: "careers_image_url", label: "Careers Image", help: "Tall image, 4:5 ratio works best." },
];

function ToggleRow({ checked, onChange, label, testid }) {
  return (
    <label className="flex items-center justify-between gap-4 cursor-pointer">
      <span className="text-sm text-slate-700">{label}</span>
      <Switch checked={checked} onCheckedChange={onChange} data-testid={testid} />
    </label>
  );
}

export default function SiteSettings() {
  const { settings: liveSettings, refresh } = useSettings();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(null);
  const [testEmail, setTestEmail] = useState("");
  const [sendingTest, setSendingTest] = useState(false);

  useEffect(() => {
    // Pull admin-side settings (includes masked secret + email config defaults)
    (async () => {
      try {
        const { data } = await api.get("/admin/settings");
        setForm(data);
      } catch {
        if (liveSettings) setForm({ ...liveSettings });
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!form) {
    return <div className="p-8 lg:p-12 text-slate-500">Loading settings...</div>;
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        brand_name: form.brand_name,
        brand_short: form.brand_short,
        tagline: form.tagline,
        hero_headline: form.hero_headline,
        hero_subline: form.hero_subline,
        contact_email: form.contact_email,
        contact_phone: form.contact_phone,
        contact_address: form.contact_address,
        // also persist any URL-style image inputs
        logo_url: form.logo_url,
        hero_image_url: form.hero_image_url,
        about_image_url: form.about_image_url,
        careers_image_url: form.careers_image_url,
        // email configuration
        sendgrid_api_key: form.sendgrid_api_key,
        sender_email: form.sender_email,
        sender_name: form.sender_name,
        notify_email: form.notify_email,
        enable_application_notifications: !!form.enable_application_notifications,
        enable_contact_notifications: !!form.enable_contact_notifications,
        enable_applicant_autoreply: !!form.enable_applicant_autoreply,
        enable_contact_autoreply: !!form.enable_contact_autoreply,
      };
      const { data } = await api.put("/admin/settings", payload);
      setForm(data); // reflects the masked api key from server
      toast.success("Settings saved");
      refresh();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleSendTestEmail = async () => {
    if (!testEmail) {
      toast.error("Enter a recipient email");
      return;
    }
    setSendingTest(true);
    try {
      await api.post("/admin/settings/test-email", { to_email: testEmail });
      toast.success("Test email sent — check inbox");
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Failed to send");
    } finally {
      setSendingTest(false);
    }
  };

  const handleUpload = async (field, file) => {
    if (!file) return;
    setUploading(field);
    try {
      const fd = new FormData();
      fd.append("field", field);
      fd.append("image", file);
      const token = localStorage.getItem("nx_token");
      const res = await fetch(`${API}/admin/settings/image`, {
        method: "POST",
        body: fd,
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(formatApiErrorDetail(err.detail) || "Upload failed");
      }
      const data = await res.json();
      setForm({ ...form, [field]: data[field] });
      toast.success("Image uploaded");
      refresh();
    } catch (err) {
      toast.error(err.message || "Upload failed");
    } finally {
      setUploading(null);
    }
  };

  return (
    <div className="p-8 lg:p-12 max-w-5xl">
      <div className="text-xs uppercase tracking-[0.2em] font-bold text-emerald-600 mb-2">
        Branding
      </div>
      <h1 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight text-slate-900 mb-2">
        Site Settings
      </h1>
      <p className="text-slate-500 text-sm mb-10">
        Update brand identity, hero copy, images, and contact details. Changes apply instantly across the public site.
      </p>

      <div className="space-y-8">
        {/* Brand */}
        <section className="bg-white border border-slate-200 rounded-2xl p-7" data-testid="settings-brand-section">
          <h2 className="text-lg font-display font-semibold text-slate-900 mb-1">Brand identity</h2>
          <p className="text-sm text-slate-500 mb-6">Shown across the header, footer, admin sidebar, and browser tab.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm">Full company name</Label>
              <Input
                name="brand_name"
                value={form.brand_name || ""}
                onChange={handleChange}
                className="rounded-xl mt-1 h-11"
                data-testid="settings-brand-name"
                placeholder="Atlantech Inc."
              />
            </div>
            <div>
              <Label className="text-sm">Short brand (used in logo)</Label>
              <Input
                name="brand_short"
                value={form.brand_short || ""}
                onChange={handleChange}
                className="rounded-xl mt-1 h-11"
                data-testid="settings-brand-short"
                placeholder="Atlantech"
              />
            </div>
            <div className="md:col-span-2">
              <Label className="text-sm">Tagline</Label>
              <Input
                name="tagline"
                value={form.tagline || ""}
                onChange={handleChange}
                className="rounded-xl mt-1 h-11"
                data-testid="settings-tagline"
              />
            </div>
          </div>
        </section>

        {/* Hero */}
        <section className="bg-white border border-slate-200 rounded-2xl p-7" data-testid="settings-hero-section">
          <h2 className="text-lg font-display font-semibold text-slate-900 mb-1">Home page hero</h2>
          <p className="text-sm text-slate-500 mb-6">Headline and subline shown on the public home page.</p>
          <div className="space-y-4">
            <div>
              <Label className="text-sm">Headline</Label>
              <Input
                name="hero_headline"
                value={form.hero_headline || ""}
                onChange={handleChange}
                className="rounded-xl mt-1 h-11"
                data-testid="settings-hero-headline"
              />
              <p className="text-xs text-slate-400 mt-1">Last 2 words are highlighted in emerald.</p>
            </div>
            <div>
              <Label className="text-sm">Subline</Label>
              <Textarea
                name="hero_subline"
                value={form.hero_subline || ""}
                onChange={handleChange}
                rows={3}
                className="rounded-xl mt-1"
                data-testid="settings-hero-subline"
              />
            </div>
          </div>
        </section>

        {/* Images */}
        <section className="bg-white border border-slate-200 rounded-2xl p-7" data-testid="settings-images-section">
          <h2 className="text-lg font-display font-semibold text-slate-900 mb-1">Images</h2>
          <p className="text-sm text-slate-500 mb-6">Upload your own (PNG/JPEG/WEBP/SVG, ≤4MB) or paste a public URL.</p>
          <div className="space-y-6">
            {imageFields.map(({ field, label, help }) => (
              <div key={field} className="grid grid-cols-1 md:grid-cols-12 gap-4 pb-6 border-b border-slate-100 last:border-0 last:pb-0">
                <div className="md:col-span-3">
                  <div className="aspect-square rounded-xl border border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center">
                    {form[field] ? (
                      <img src={form[field]} alt={label} className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="h-8 w-8 text-slate-300" />
                    )}
                  </div>
                </div>
                <div className="md:col-span-9 flex flex-col gap-3">
                  <div>
                    <Label className="text-sm font-medium">{label}</Label>
                    <p className="text-xs text-slate-400 mt-0.5">{help}</p>
                  </div>
                  <Input
                    name={field}
                    value={form[field] || ""}
                    onChange={handleChange}
                    className="rounded-xl h-11 font-mono text-xs"
                    placeholder="https:// or upload below"
                    data-testid={`settings-image-url-${field}`}
                  />
                  <div className="flex items-center gap-3">
                    <label className="cursor-pointer inline-flex items-center gap-2 text-sm text-slate-700 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl transition-colors">
                      <Upload className="h-4 w-4" />
                      {uploading === field ? "Uploading..." : "Upload image"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        className="hidden"
                        onChange={(e) => handleUpload(field, e.target.files?.[0])}
                        data-testid={`settings-image-upload-${field}`}
                      />
                    </label>
                    {form[field] && (
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, [field]: "" })}
                        className="text-sm text-red-600 hover:underline"
                        data-testid={`settings-image-clear-${field}`}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Email & Notifications */}
        <section className="bg-white border border-slate-200 rounded-2xl p-7" data-testid="settings-email-section">
          <div className="flex items-center gap-3 mb-1">
            <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <MailCheck className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-display font-semibold text-slate-900">Email & Notifications</h2>
          </div>
          <p className="text-sm text-slate-500 mb-6 ml-12 -mt-1">
            Configure SendGrid to automatically email you when new applications and contact enquiries arrive.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label className="text-sm">SendGrid API key</Label>
              <Input
                type="password"
                name="sendgrid_api_key"
                value={form.sendgrid_api_key || ""}
                onChange={handleChange}
                className="rounded-xl mt-1 h-11 font-mono text-xs"
                placeholder="SG.xxxxxxxxxxxxxxxxxxxxxxxx"
                data-testid="settings-sendgrid-key"
              />
              <p className="text-xs text-slate-400 mt-1">
                Get one at <span className="font-mono">sendgrid.com → Settings → API Keys</span>. Stored encrypted; only the last 4 characters are visible after save.
              </p>
            </div>
            <div>
              <Label className="text-sm">Sender email (From)</Label>
              <Input
                name="sender_email"
                type="email"
                value={form.sender_email || ""}
                onChange={handleChange}
                className="rounded-xl mt-1 h-11"
                placeholder="noreply@yourdomain.com"
                data-testid="settings-sender-email"
              />
              <p className="text-xs text-slate-400 mt-1">Must be a verified sender on SendGrid.</p>
            </div>
            <div>
              <Label className="text-sm">Sender display name</Label>
              <Input
                name="sender_name"
                value={form.sender_name || ""}
                onChange={handleChange}
                className="rounded-xl mt-1 h-11"
                placeholder="Atlantech Inc."
                data-testid="settings-sender-name"
              />
            </div>
            <div className="md:col-span-2">
              <Label className="text-sm">Notification recipient</Label>
              <Input
                name="notify_email"
                type="email"
                value={form.notify_email || ""}
                onChange={handleChange}
                className="rounded-xl mt-1 h-11"
                placeholder="leave blank to use the contact email above"
                data-testid="settings-notify-email"
              />
              <p className="text-xs text-slate-400 mt-1">Where new application + contact alerts will be delivered.</p>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-100 space-y-4">
            <div className="text-xs uppercase tracking-[0.18em] font-bold text-emerald-600">Auto-notifications</div>
            <ToggleRow
              checked={!!form.enable_application_notifications}
              onChange={(v) => setForm({ ...form, enable_application_notifications: v })}
              label="Notify admin on new job applications"
              testid="toggle-app-notify"
            />
            <ToggleRow
              checked={!!form.enable_contact_notifications}
              onChange={(v) => setForm({ ...form, enable_contact_notifications: v })}
              label="Notify admin on new contact enquiries"
              testid="toggle-contact-notify"
            />
            <ToggleRow
              checked={!!form.enable_applicant_autoreply}
              onChange={(v) => setForm({ ...form, enable_applicant_autoreply: v })}
              label="Send auto-reply to applicants confirming their application"
              testid="toggle-app-autoreply"
            />
            <ToggleRow
              checked={!!form.enable_contact_autoreply}
              onChange={(v) => setForm({ ...form, enable_contact_autoreply: v })}
              label="Send auto-reply to contact form submitters"
              testid="toggle-contact-autoreply"
            />
          </div>

          <div className="mt-6 pt-6 border-t border-slate-100">
            <div className="text-xs uppercase tracking-[0.18em] font-bold text-emerald-600 mb-3">Send a test email</div>
            <p className="text-xs text-slate-500 mb-3">
              Save your config first, then use this to verify SendGrid delivers correctly.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                className="rounded-xl h-11 flex-1"
                placeholder="recipient@example.com"
                data-testid="settings-test-email-input"
              />
              <Button
                type="button"
                onClick={handleSendTestEmail}
                disabled={sendingTest}
                variant="outline"
                className="rounded-full h-11 px-5 border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                data-testid="settings-test-email-send"
              >
                <Send className="h-4 w-4 mr-2" />
                {sendingTest ? "Sending..." : "Send test"}
              </Button>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section className="bg-white border border-slate-200 rounded-2xl p-7" data-testid="settings-contact-section">
          <h2 className="text-lg font-display font-semibold text-slate-900 mb-1">Contact information</h2>
          <p className="text-sm text-slate-500 mb-6">Shown on the contact page and footer.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm">Email</Label>
              <Input
                name="contact_email"
                value={form.contact_email || ""}
                onChange={handleChange}
                className="rounded-xl mt-1 h-11"
                data-testid="settings-contact-email"
              />
            </div>
            <div>
              <Label className="text-sm">Phone</Label>
              <Input
                name="contact_phone"
                value={form.contact_phone || ""}
                onChange={handleChange}
                className="rounded-xl mt-1 h-11"
                data-testid="settings-contact-phone"
              />
            </div>
            <div className="md:col-span-2">
              <Label className="text-sm">Address</Label>
              <Textarea
                name="contact_address"
                value={form.contact_address || ""}
                onChange={handleChange}
                rows={3}
                className="rounded-xl mt-1"
                data-testid="settings-contact-address"
              />
            </div>
          </div>
        </section>

        <div className="sticky bottom-0 bg-white/90 backdrop-blur-md border-t border-slate-200 -mx-8 lg:-mx-12 px-8 lg:px-12 py-4 flex justify-end">
          <Button
            onClick={handleSave}
            disabled={saving}
            className="rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 h-11 px-7 text-sm font-semibold"
            data-testid="settings-save"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}
