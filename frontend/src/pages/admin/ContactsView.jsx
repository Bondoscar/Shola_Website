import { useEffect, useState } from "react";
import api, { formatApiErrorDetail } from "@/lib/api";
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
import { Eye, Trash2 } from "lucide-react";
import { toast } from "sonner";

const statuses = ["new", "in_review", "responded", "archived"];
const statusColors = {
  new: "bg-blue-50 text-blue-700 border-blue-200",
  in_review: "bg-amber-50 text-amber-700 border-amber-200",
  responded: "bg-emerald-50 text-emerald-700 border-emerald-200",
  archived: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function ContactsView() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [viewing, setViewing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const params = filter === "all" ? {} : { status: filter };
      const { data } = await api.get("/admin/contacts", { params });
      setContacts(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filter]); // eslint-disable-line

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/admin/contacts/${id}`, { status });
      toast.success("Status updated");
      load();
      if (viewing?.id === id) setViewing({ ...viewing, status });
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Update failed");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/contacts/${id}`);
      toast.success("Deleted");
      setConfirmDelete(null);
      load();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Delete failed");
    }
  };

  return (
    <div className="p-8 lg:p-12">
      <div className="flex items-center justify-between mb-10">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] font-bold text-blue-600 mb-2">
            Inbound
          </div>
          <h1 className="text-3xl lg:text-4xl font-display font-medium tracking-tight text-slate-900">
            Contact Enquiries
          </h1>
          <p className="text-slate-500 text-sm mt-2">
            {loading ? "Loading..." : `${contacts.length} message${contacts.length === 1 ? "" : "s"}`}
          </p>
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-[200px] rounded-sm" data-testid="contacts-filter">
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
        <Table data-testid="contacts-table">
          <TableHeader>
            <TableRow className="bg-slate-50">
              <TableHead>Name</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Service</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Received</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={7} className="text-center text-slate-500 py-8">Loading...</TableCell></TableRow>
            ) : contacts.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center text-slate-500 py-8">No enquiries yet.</TableCell></TableRow>
            ) : (
              contacts.map((c) => (
                <TableRow key={c.id} data-testid={`contact-row-${c.id}`}>
                  <TableCell className="font-medium text-slate-900">{c.name}</TableCell>
                  <TableCell className="text-slate-600">{c.company || "—"}</TableCell>
                  <TableCell className="text-slate-600 max-w-[200px] truncate">{c.subject}</TableCell>
                  <TableCell className="text-slate-600 text-xs">{c.service_interest || "—"}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`rounded-sm border ${statusColors[c.status] || ""}`}>
                      {c.status?.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-slate-500 text-xs font-mono">
                    {new Date(c.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="rounded-sm h-8 w-8"
                        onClick={() => setViewing(c)}
                        data-testid={`contact-view-${c.id}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="rounded-sm h-8 w-8 text-red-600 hover:bg-red-50"
                        onClick={() => setConfirmDelete(c)}
                        data-testid={`contact-delete-${c.id}`}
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
            <DialogTitle className="font-display">{viewing?.subject}</DialogTitle>
          </DialogHeader>
          {viewing && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider">From</div>
                  <div className="text-slate-900">{viewing.name}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider">Status</div>
                  <Select
                    value={viewing.status}
                    onValueChange={(v) => updateStatus(viewing.id, v)}
                  >
                    <SelectTrigger className="rounded-sm h-8 mt-1" data-testid="contact-detail-status">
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
                  <div className="text-slate-900 font-mono">{viewing.phone || "—"}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider">Company</div>
                  <div className="text-slate-900">{viewing.company || "—"}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider">Service</div>
                  <div className="text-slate-900">{viewing.service_interest || "—"}</div>
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 uppercase tracking-wider mb-2">Message</div>
                <div className="text-slate-700 bg-slate-50 border border-slate-200 p-4 whitespace-pre-wrap rounded-sm">
                  {viewing.message}
                </div>
              </div>
              <a
                href={`mailto:${viewing.email}?subject=Re: ${encodeURIComponent(viewing.subject)}`}
                className="inline-flex items-center"
              >
                <Button className="rounded-sm bg-blue-600 hover:bg-blue-700 text-white">
                  Reply via email
                </Button>
              </a>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!confirmDelete} onOpenChange={() => setConfirmDelete(null)}>
        <DialogContent className="rounded-sm max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">Delete enquiry?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            Message from {confirmDelete?.name} will be permanently removed.
          </p>
          <DialogFooter>
            <Button variant="outline" className="rounded-sm" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button
              className="rounded-sm bg-red-600 hover:bg-red-700 text-white"
              onClick={() => handleDelete(confirmDelete.id)}
              data-testid="contact-delete-confirm"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
