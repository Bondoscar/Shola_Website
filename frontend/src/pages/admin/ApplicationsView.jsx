import { useEffect, useState } from "react";
import api, { API, formatApiErrorDetail } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Download, Eye, Trash2 } from "lucide-react";
import { toast } from "sonner";

const statuses = ["new", "in_review", "shortlisted", "rejected", "hired"];
const statusColors = {
  new: "bg-blue-50 text-blue-700 border-blue-200",
  in_review: "bg-amber-50 text-amber-700 border-amber-200",
  shortlisted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  hired: "bg-slate-900 text-white border-slate-900",
};

export default function ApplicationsView() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [viewing, setViewing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const params = filter === "all" ? {} : { status: filter };
      const { data } = await api.get("/admin/applications", { params });
      setApps(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filter]); // eslint-disable-line

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/admin/applications/${id}`, { status });
      toast.success("Status updated");
      load();
      if (viewing?.id === id) setViewing({ ...viewing, status });
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Update failed");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/applications/${id}`);
      toast.success("Application deleted");
      setConfirmDelete(null);
      load();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Delete failed");
    }
  };

  const downloadResume = async (app) => {
    try {
      const token = localStorage.getItem("nx_token");
      const res = await fetch(`${API}/admin/applications/${app.id}/resume`, {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = app.resume_filename || "resume.pdf";
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error("Could not download resume");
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
            Applications
          </h1>
          <p className="text-slate-500 text-sm mt-2">
            {loading ? "Loading..." : `${apps.length} application${apps.length === 1 ? "" : "s"}`}
          </p>
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-[200px] rounded-sm" data-testid="applications-filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {statuses.map((s) => (
              <SelectItem key={s} value={s}>{s.replace("_", " ")}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="bg-white border border-slate-200">
        <Table data-testid="applications-table">
          <TableHeader>
            <TableRow className="bg-slate-50">
              <TableHead>Candidate</TableHead>
              <TableHead>Position</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="text-center text-slate-500 py-8">Loading...</TableCell></TableRow>
            ) : apps.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center text-slate-500 py-8">No applications yet.</TableCell></TableRow>
            ) : (
              apps.map((a) => (
                <TableRow key={a.id} data-testid={`application-row-${a.id}`}>
                  <TableCell className="font-medium text-slate-900">{a.full_name}</TableCell>
                  <TableCell className="text-slate-600">{a.job_title}</TableCell>
                  <TableCell className="text-slate-600 font-mono text-xs">{a.email}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`rounded-sm border ${statusColors[a.status] || ""}`}>
                      {a.status?.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-slate-500 text-xs font-mono">
                    {new Date(a.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="rounded-sm h-8 w-8"
                        onClick={() => setViewing(a)}
                        data-testid={`application-view-${a.id}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="rounded-sm h-8 w-8"
                        onClick={() => downloadResume(a)}
                        data-testid={`application-download-${a.id}`}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="rounded-sm h-8 w-8 text-red-600 hover:bg-red-50"
                        onClick={() => setConfirmDelete(a)}
                        data-testid={`application-delete-${a.id}`}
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

      <Dialog open={!!viewing} onOpenChange={() => setViewing(null)}>
        <DialogContent className="max-w-2xl rounded-sm">
          <DialogHeader>
            <DialogTitle className="font-display">{viewing?.full_name}</DialogTitle>
          </DialogHeader>
          {viewing && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider">Position</div>
                  <div className="text-slate-900">{viewing.job_title}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider">Status</div>
                  <Select
                    value={viewing.status}
                    onValueChange={(v) => updateStatus(viewing.id, v)}
                  >
                    <SelectTrigger className="rounded-sm h-8 mt-1" data-testid="application-detail-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((s) => (
                        <SelectItem key={s} value={s}>{s.replace("_", " ")}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider">Email</div>
                  <div className="text-slate-900 font-mono">{viewing.email}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider">Phone</div>
                  <div className="text-slate-900 font-mono">{viewing.phone}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider">Experience</div>
                  <div className="text-slate-900">{viewing.years_experience || "—"}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider">LinkedIn</div>
                  <div className="text-blue-600 truncate">{viewing.linkedin_url || "—"}</div>
                </div>
              </div>
              {viewing.cover_letter && (
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider mb-2">Cover letter</div>
                  <div className="text-slate-700 bg-slate-50 border border-slate-200 p-4 whitespace-pre-wrap rounded-sm">
                    {viewing.cover_letter}
                  </div>
                </div>
              )}
              <Button
                className="w-full rounded-sm bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() => downloadResume(viewing)}
                data-testid="application-detail-download"
              >
                <Download className="h-4 w-4 mr-2" /> Download resume ({viewing.resume_filename})
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!confirmDelete} onOpenChange={() => setConfirmDelete(null)}>
        <DialogContent className="rounded-sm max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">Delete application?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            Application from {confirmDelete?.full_name} will be permanently removed.
          </p>
          <DialogFooter>
            <Button variant="outline" className="rounded-sm" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button
              className="rounded-sm bg-red-600 hover:bg-red-700 text-white"
              onClick={() => handleDelete(confirmDelete.id)}
              data-testid="application-delete-confirm"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
