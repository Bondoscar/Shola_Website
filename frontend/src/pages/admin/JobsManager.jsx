import { useEffect, useState } from "react";
import api, { formatApiErrorDetail } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

const empty = {
  title: "",
  department: "",
  location: "",
  employment_type: "Full-time",
  experience_level: "Mid",
  description: "",
  responsibilities: "",
  requirements: "",
  benefits: "",
  salary_range: "",
  is_active: true,
};

const employmentTypes = ["Full-time", "Part-time", "Contract", "Internship"];
const experienceLevels = ["Entry", "Mid", "Senior", "Lead"];

const toLines = (text) => text.split("\n").map((s) => s.trim()).filter(Boolean);
const toText = (arr) => (Array.isArray(arr) ? arr.join("\n") : "");

export default function JobsManager() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/jobs");
      setJobs(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditing(null);
    setForm(empty);
    setOpen(true);
  };

  const openEdit = (job) => {
    setEditing(job);
    setForm({
      ...job,
      responsibilities: toText(job.responsibilities),
      requirements: toText(job.requirements),
      benefits: toText(job.benefits),
      salary_range: job.salary_range || "",
    });
    setOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      responsibilities: toLines(form.responsibilities),
      requirements: toLines(form.requirements),
      benefits: toLines(form.benefits),
      salary_range: form.salary_range || null,
    };
    try {
      if (editing) {
        await api.put(`/admin/jobs/${editing.id}`, payload);
        toast.success("Job updated");
      } else {
        await api.post("/admin/jobs", payload);
        toast.success("Job created");
      }
      setOpen(false);
      load();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/jobs/${id}`);
      toast.success("Job deleted");
      setConfirmDelete(null);
      load();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Delete failed");
    }
  };

  const toggleActive = async (job) => {
    try {
      await api.put(`/admin/jobs/${job.id}`, { is_active: !job.is_active });
      load();
    } catch {
      toast.error("Failed to toggle status");
    }
  };

  return (
    <div className="p-8 lg:p-12">
      <div className="flex items-center justify-between mb-10">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] font-bold text-blue-600 mb-2">
            Career CMS
          </div>
          <h1 className="text-3xl lg:text-4xl font-display font-medium tracking-tight text-slate-900">
            Job Postings
          </h1>
          <p className="text-slate-500 text-sm mt-2">
            {loading ? "Loading..." : `${jobs.length} role${jobs.length === 1 ? "" : "s"} total`}
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              className="rounded-sm bg-blue-600 hover:bg-blue-700 text-white"
              onClick={openNew}
              data-testid="jobs-new-button"
            >
              <Plus className="h-4 w-4 mr-2" /> New job
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto rounded-sm">
            <DialogHeader>
              <DialogTitle className="font-display tracking-tight">
                {editing ? "Edit job" : "Create new job"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4" data-testid="jobs-form">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">Title</Label>
                  <Input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="rounded-sm mt-1"
                    data-testid="jobs-form-title"
                  />
                </div>
                <div>
                  <Label className="text-sm">Department</Label>
                  <Input
                    required
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="rounded-sm mt-1"
                    data-testid="jobs-form-department"
                  />
                </div>
                <div>
                  <Label className="text-sm">Location</Label>
                  <Input
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="rounded-sm mt-1"
                    data-testid="jobs-form-location"
                  />
                </div>
                <div>
                  <Label className="text-sm">Salary range</Label>
                  <Input
                    value={form.salary_range}
                    onChange={(e) => setForm({ ...form, salary_range: e.target.value })}
                    className="rounded-sm mt-1"
                    placeholder="$80K - $120K"
                    data-testid="jobs-form-salary"
                  />
                </div>
                <div>
                  <Label className="text-sm">Employment type</Label>
                  <Select
                    value={form.employment_type}
                    onValueChange={(v) => setForm({ ...form, employment_type: v })}
                  >
                    <SelectTrigger className="rounded-sm mt-1" data-testid="jobs-form-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {employmentTypes.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm">Experience level</Label>
                  <Select
                    value={form.experience_level}
                    onValueChange={(v) => setForm({ ...form, experience_level: v })}
                  >
                    <SelectTrigger className="rounded-sm mt-1" data-testid="jobs-form-level">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {experienceLevels.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label className="text-sm">Description</Label>
                <Textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="rounded-sm mt-1"
                  data-testid="jobs-form-description"
                />
              </div>
              <div>
                <Label className="text-sm">Responsibilities (one per line)</Label>
                <Textarea
                  rows={4}
                  value={form.responsibilities}
                  onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
                  className="rounded-sm mt-1 font-mono text-sm"
                  data-testid="jobs-form-responsibilities"
                />
              </div>
              <div>
                <Label className="text-sm">Requirements (one per line)</Label>
                <Textarea
                  rows={4}
                  value={form.requirements}
                  onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                  className="rounded-sm mt-1 font-mono text-sm"
                  data-testid="jobs-form-requirements"
                />
              </div>
              <div>
                <Label className="text-sm">Benefits (one per line)</Label>
                <Textarea
                  rows={3}
                  value={form.benefits}
                  onChange={(e) => setForm({ ...form, benefits: e.target.value })}
                  className="rounded-sm mt-1 font-mono text-sm"
                  data-testid="jobs-form-benefits"
                />
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  checked={form.is_active}
                  onCheckedChange={(c) => setForm({ ...form, is_active: c })}
                  data-testid="jobs-form-active"
                />
                <Label className="text-sm">Active (visible on public careers page)</Label>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-sm"
                  onClick={() => setOpen(false)}
                  data-testid="jobs-form-cancel"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="rounded-sm bg-blue-600 hover:bg-blue-700 text-white"
                  data-testid="jobs-form-submit"
                >
                  {saving ? "Saving..." : editing ? "Update job" : "Create job"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white border border-slate-200">
        <Table data-testid="jobs-table">
          <TableHeader>
            <TableRow className="bg-slate-50">
              <TableHead>Title</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Active</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="text-center text-slate-500 py-8">Loading...</TableCell></TableRow>
            ) : jobs.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center text-slate-500 py-8">No jobs yet. Create your first one.</TableCell></TableRow>
            ) : (
              jobs.map((j) => (
                <TableRow key={j.id} data-testid={`job-row-${j.id}`}>
                  <TableCell className="font-medium text-slate-900">{j.title}</TableCell>
                  <TableCell className="text-slate-600">{j.department}</TableCell>
                  <TableCell className="text-slate-600">{j.location}</TableCell>
                  <TableCell className="text-slate-600">{j.employment_type}</TableCell>
                  <TableCell>
                    <Switch
                      checked={j.is_active}
                      onCheckedChange={() => toggleActive(j)}
                      data-testid={`job-toggle-${j.id}`}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="rounded-sm h-8 w-8"
                        onClick={() => openEdit(j)}
                        data-testid={`job-edit-${j.id}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="rounded-sm h-8 w-8 text-red-600 hover:bg-red-50"
                        onClick={() => setConfirmDelete(j)}
                        data-testid={`job-delete-${j.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!confirmDelete} onOpenChange={() => setConfirmDelete(null)}>
        <DialogContent className="rounded-sm max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">Delete this job?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            &quot;{confirmDelete?.title}&quot; will be permanently removed. This cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" className="rounded-sm" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button
              className="rounded-sm bg-red-600 hover:bg-red-700 text-white"
              onClick={() => handleDelete(confirmDelete.id)}
              data-testid="job-delete-confirm"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
