import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListStaff, useCreateStaff, useUpdateStaff, useDeleteStaff, usePortalSetPassword,
  useListAnnouncements, useCreateAnnouncement, useUpdateAnnouncement, useDeleteAnnouncement,
  useGetSettings, useUpdateSettings,
  getListStaffQueryKey, getGetStaffStatsQueryKey, getListAnnouncementsQueryKey, getGetSettingsQueryKey,
  type StaffMember, type StaffInput, type Announcement,
} from "@workspace/api-client-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  Plus, Pencil, Trash2, ShieldAlert, Users, Key, Building2, Eye, EyeOff,
  Megaphone, Settings, Star, Pin, Zap, CalendarClock, Briefcase, Bell,
} from "lucide-react";
import { FaDiscord } from "react-icons/fa";
import { SiRoblox } from "react-icons/si";

// ── Helpers ──────────────────────────────────────────────────────────────────

function FormField({ label, id, hint, children }: { label: string; id: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground/60">{hint}</p>}
    </div>
  );
}

type FormData = Omit<StaffInput, "sortOrder"> & { sortOrder: string };

const emptyForm: FormData = {
  name: "", role: "", department: "", departmentRole: "", bio: "",
  avatarUrl: "", discordUsername: "", discordUrl: "", robloxUsername: "", robloxUrl: "",
  twitterUrl: "", youtubeUrl: "", twitchUrl: "", githubUrl: "", websiteUrl: "",
  sortOrder: "0", isSpotlight: false,
};

function memberToForm(m: StaffMember): FormData {
  return {
    name: m.name, role: m.role,
    department: m.department ?? "", departmentRole: m.departmentRole ?? "",
    bio: m.bio ?? "", avatarUrl: m.avatarUrl ?? "",
    discordUsername: m.discordUsername ?? "", discordUrl: m.discordUrl ?? "",
    robloxUsername: m.robloxUsername ?? "", robloxUrl: m.robloxUrl ?? "",
    twitterUrl: m.twitterUrl ?? "", youtubeUrl: m.youtubeUrl ?? "",
    twitchUrl: m.twitchUrl ?? "", githubUrl: m.githubUrl ?? "",
    websiteUrl: m.websiteUrl ?? "", sortOrder: String(m.sortOrder ?? 0),
    isSpotlight: m.isSpotlight,
  };
}

function formToInput(f: FormData): StaffInput {
  const clean = (v: string) => v.trim() || undefined;
  return {
    name: f.name.trim(), role: f.role.trim(),
    department: clean(f.department ?? ""), departmentRole: clean(f.departmentRole ?? ""),
    bio: clean(f.bio ?? ""), avatarUrl: clean(f.avatarUrl ?? ""),
    discordUsername: clean(f.discordUsername ?? ""), discordUrl: clean(f.discordUrl ?? ""),
    robloxUsername: clean(f.robloxUsername ?? ""), robloxUrl: clean(f.robloxUrl ?? ""),
    twitterUrl: clean(f.twitterUrl ?? ""), youtubeUrl: clean(f.youtubeUrl ?? ""),
    twitchUrl: clean(f.twitchUrl ?? ""), githubUrl: clean(f.githubUrl ?? ""),
    websiteUrl: clean(f.websiteUrl ?? ""), sortOrder: parseInt(f.sortOrder, 10) || 0,
    isSpotlight: f.isSpotlight,
  };
}

// ── Staff Form Dialog ─────────────────────────────────────────────────────────

function StaffForm({ open, onClose, editing }: { open: boolean; onClose: () => void; editing: StaffMember | null }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createStaff = useCreateStaff();
  const updateStaff = useUpdateStaff();
  const [form, setForm] = useState<FormData>(editing ? memberToForm(editing) : emptyForm);

  React.useEffect(() => { setForm(editing ? memberToForm(editing) : emptyForm); }, [editing, open]);

  const set = (key: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((p) => ({ ...p, [key]: e.target.value }));

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getListStaffQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetStaffStatsQueryKey() });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.role.trim()) {
      toast({ title: "Name and Role are required", variant: "destructive" }); return;
    }
    const data = formToInput(form);
    if (editing) {
      updateStaff.mutate({ id: editing.id, data }, {
        onSuccess: () => { invalidate(); toast({ title: "Updated" }); onClose(); },
        onError: () => toast({ title: "Update failed", variant: "destructive" }),
      });
    } else {
      createStaff.mutate({ data }, {
        onSuccess: () => { invalidate(); toast({ title: "Staff member added" }); onClose(); },
        onError: () => toast({ title: "Create failed", variant: "destructive" }),
      });
    }
  };

  const isPending = createStaff.isPending || updateStaff.isPending;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto bg-card border-white/10">
        <DialogHeader>
          <DialogTitle className="text-white">{editing ? "Edit Staff Member" : "Add Staff Member"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 pt-2">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Name *" id="name">
              <Input id="name" value={form.name} onChange={set("name")} placeholder="Full name" className="bg-background border-white/10" required />
            </FormField>
            <FormField label="Role *" id="role">
              <Input id="role" value={form.role} onChange={set("role")} placeholder="e.g. Moderator" className="bg-background border-white/10" required />
            </FormField>
          </div>

          {/* Department */}
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-3">
            <div className="flex items-center gap-2 text-primary text-sm font-semibold">
              <Building2 className="w-4 h-4" /> Department
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Department" id="department">
                <Input id="department" value={form.department} onChange={set("department")} placeholder="e.g. Moderation" className="bg-background border-white/10" />
              </FormField>
              <FormField label="Dept. Role" id="departmentRole">
                <Input id="departmentRole" value={form.departmentRole} onChange={set("departmentRole")} placeholder="e.g. Head Mod" className="bg-background border-white/10" />
              </FormField>
            </div>
          </div>

          <FormField label="Bio" id="bio">
            <Textarea id="bio" value={form.bio} onChange={set("bio")} placeholder="Short bio..." rows={3} className="bg-background border-white/10 resize-none" />
          </FormField>
          <FormField label="Avatar URL" id="avatarUrl">
            <Input id="avatarUrl" value={form.avatarUrl} onChange={set("avatarUrl")} placeholder="https://..." className="bg-background border-white/10" />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Sort Order" id="sortOrder">
              <Input id="sortOrder" type="number" value={form.sortOrder} onChange={set("sortOrder")} className="bg-background border-white/10" />
            </FormField>
            <FormField label="Spotlight" id="isSpotlight" hint="Shows on homepage as Employee of the Week">
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, isSpotlight: !p.isSpotlight }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.isSpotlight ? "bg-yellow-400" : "bg-white/10"}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${form.isSpotlight ? "translate-x-6" : "translate-x-1"}`} />
                </button>
                <span className="text-xs text-muted-foreground">{form.isSpotlight ? "Featured" : "Normal"}</span>
              </div>
            </FormField>
          </div>

          {/* Discord */}
          <div className="rounded-xl border border-[#5865F2]/20 bg-[#5865F2]/5 p-4 space-y-3">
            <div className="flex items-center gap-2 text-[#5865F2] text-sm font-semibold"><FaDiscord className="w-4 h-4" /> Discord</div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Username" id="discordUsername">
                <Input id="discordUsername" value={form.discordUsername} onChange={set("discordUsername")} placeholder="user#0001" className="bg-background border-white/10" />
              </FormField>
              <FormField label="Server / Profile URL" id="discordUrl">
                <Input id="discordUrl" value={form.discordUrl} onChange={set("discordUrl")} placeholder="https://discord.gg/..." className="bg-background border-white/10" />
              </FormField>
            </div>
          </div>

          {/* Roblox */}
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-3">
            <div className="flex items-center gap-2 text-white text-sm font-semibold"><SiRoblox className="w-4 h-4" /> Roblox</div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Username" id="robloxUsername">
                <Input id="robloxUsername" value={form.robloxUsername} onChange={set("robloxUsername")} placeholder="RobloxUser123" className="bg-background border-white/10" />
              </FormField>
              <FormField label="Profile URL" id="robloxUrl">
                <Input id="robloxUrl" value={form.robloxUrl} onChange={set("robloxUrl")} placeholder="https://www.roblox.com/users/..." className="bg-background border-white/10" />
              </FormField>
            </div>
          </div>

          {/* Other socials */}
          <div className="rounded-xl border border-white/10 bg-card/30 p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Other Links</p>
            <div className="grid grid-cols-2 gap-3">
              {(["twitterUrl", "youtubeUrl", "twitchUrl", "githubUrl", "websiteUrl"] as const).map((field) => (
                <FormField key={field} label={field.replace("Url", "").replace(/([A-Z])/g, " $1").trim() + " URL"} id={field}>
                  <Input id={field} value={(form as any)[field]} onChange={set(field)} placeholder="https://..." className="bg-background border-white/10" />
                </FormField>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} className="border-white/10">Cancel</Button>
            <Button type="submit" disabled={isPending} className="bg-primary text-white">
              {isPending ? "Saving..." : editing ? "Save Changes" : "Add Member"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Portal Credentials Dialog ─────────────────────────────────────────────────

function PortalCredDialog({ member, onClose }: { member: StaffMember | null; onClose: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const setPassword = usePortalSetPassword();
  const [username, setUsername] = useState(member?.portalUsername ?? "");
  const [password, setPasswordVal] = useState("");
  const [showPw, setShowPw] = useState(false);

  React.useEffect(() => { if (member) { setUsername(member.portalUsername ?? ""); setPasswordVal(""); } }, [member]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!member || !username.trim() || password.length < 6) {
      toast({ title: "Username required and password must be 6+ chars", variant: "destructive" }); return;
    }
    setPassword.mutate({ data: { staffId: member.id, username: username.trim(), password } }, {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListStaffQueryKey() }); toast({ title: "Portal credentials set" }); onClose(); },
      onError: () => toast({ title: "Failed", variant: "destructive" }),
    });
  };

  return (
    <Dialog open={!!member} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm bg-card border-white/10">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2"><Key className="w-4 h-4 text-primary" /> Set Portal Credentials</DialogTitle>
        </DialogHeader>
        {member && (
          <form onSubmit={handleSubmit} className="space-y-4 pt-1">
            <p className="text-sm text-muted-foreground">Set credentials for <span className="font-semibold text-white">{member.name}</span> to access the Staff Portal.</p>
            <FormField label="Portal Username" id="pUser">
              <Input id="pUser" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. alex.johnson" className="bg-background border-white/10" required />
            </FormField>
            <FormField label="Password" id="pPass">
              <div className="relative">
                <Input id="pPass" type={showPw ? "text" : "password"} value={password} onChange={(e) => setPasswordVal(e.target.value)} placeholder="Min. 6 characters" className="bg-background border-white/10 pr-10" required minLength={6} />
                <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white" tabIndex={-1}>
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </FormField>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} className="border-white/10">Cancel</Button>
              <Button type="submit" disabled={setPassword.isPending} className="bg-primary text-white">
                {setPassword.isPending ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ── Staff Tab ─────────────────────────────────────────────────────────────────

function StaffTab() {
  const { data: staff, isLoading } = useListStaff();
  const deleteStaff = useDeleteStaff();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [portalMember, setPortalMember] = useState<StaffMember | null>(null);

  const confirmDelete = () => {
    if (deletingId === null) return;
    deleteStaff.mutate({ id: deletingId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListStaffQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStaffStatsQueryKey() });
        toast({ title: "Removed" }); setDeletingId(null);
      },
      onError: () => { toast({ title: "Delete failed", variant: "destructive" }); setDeletingId(null); },
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => { setEditing(null); setFormOpen(true); }} className="bg-primary text-white hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> Add Member
        </Button>
      </div>
      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : staff && staff.length > 0 ? (
        <div className="space-y-3">
          {staff.map((member) => {
            const initials = member.name.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase();
            return (
              <div key={member.id} className="flex items-center gap-4 rounded-xl border border-white/10 bg-card/50 px-5 py-4 hover:bg-card/80 transition-colors">
                <Avatar className="w-12 h-12 border border-white/10 shrink-0">
                  <AvatarImage src={member.avatarUrl || undefined} alt={member.name} />
                  <AvatarFallback className="bg-primary/20 text-primary font-bold">{initials}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-white truncate">{member.name}</span>
                    {member.isSpotlight && <Badge variant="outline" className="border-yellow-400/30 text-yellow-400 text-[10px] px-1.5 py-0 h-4"><Star className="w-2.5 h-2.5 mr-0.5" />Spotlight</Badge>}
                    {member.portalEnabled && <Badge variant="outline" className="border-primary/30 text-primary text-[10px] px-1.5 py-0 h-4">Portal Active</Badge>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><ShieldAlert className="w-3 h-3 text-primary" />{member.role}</span>
                    {member.department && <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{member.department}{member.departmentRole ? ` · ${member.departmentRole}` : ""}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => setPortalMember(member)} className="text-muted-foreground hover:text-primary h-8 w-8" title="Portal credentials"><Key className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => { setEditing(member); setFormOpen(true); }} className="text-muted-foreground hover:text-white h-8 w-8"><Pencil className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => setDeletingId(member.id)} className="text-muted-foreground hover:text-destructive h-8 w-8"><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 py-16 text-center rounded-2xl border border-dashed border-white/10">
          <Users className="w-10 h-10 text-primary/40" />
          <p className="text-sm text-muted-foreground">No staff members yet.</p>
          <Button onClick={() => { setEditing(null); setFormOpen(true); }} className="bg-primary text-white"><Plus className="w-4 h-4 mr-2" />Add First Member</Button>
        </div>
      )}
      <StaffForm open={formOpen} onClose={() => { setFormOpen(false); setEditing(null); }} editing={editing} />
      <PortalCredDialog member={portalMember} onClose={() => setPortalMember(null)} />
      <AlertDialog open={deletingId !== null} onOpenChange={(v) => !v && setDeletingId(null)}>
        <AlertDialogContent className="bg-card border-white/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Remove Staff Member?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 text-white">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-white">Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ── Announcements Tab ─────────────────────────────────────────────────────────

const ANN_TYPES = [
  { value: "announcement", label: "Announcement", icon: <Megaphone className="w-3.5 h-3.5" /> },
  { value: "update",       label: "Update",       icon: <Zap className="w-3.5 h-3.5" /> },
  { value: "hiring",       label: "Hiring",       icon: <Briefcase className="w-3.5 h-3.5" /> },
  { value: "event",        label: "Event",        icon: <CalendarClock className="w-3.5 h-3.5" /> },
];

type AnnForm = { title: string; content: string; type: string; pinned: boolean };
const emptyAnn: AnnForm = { title: "", content: "", type: "announcement", pinned: false };

function AnnForm({ open, onClose, editing }: { open: boolean; onClose: () => void; editing: Announcement | null }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const create = useCreateAnnouncement();
  const update = useUpdateAnnouncement();
  const [form, setForm] = useState<AnnForm>(editing ? { title: editing.title, content: editing.content, type: editing.type, pinned: editing.pinned } : emptyAnn);

  React.useEffect(() => {
    setForm(editing ? { title: editing.title, content: editing.content, type: editing.type, pinned: editing.pinned } : emptyAnn);
  }, [editing, open]);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListAnnouncementsQueryKey() });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) { toast({ title: "Title and content required", variant: "destructive" }); return; }
    if (editing) {
      update.mutate({ id: editing.id, data: form as any }, { onSuccess: () => { invalidate(); toast({ title: "Updated" }); onClose(); }, onError: () => toast({ title: "Failed", variant: "destructive" }) });
    } else {
      create.mutate({ data: form as any }, { onSuccess: () => { invalidate(); toast({ title: "Announcement posted" }); onClose(); }, onError: () => toast({ title: "Failed", variant: "destructive" }) });
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg bg-card border-white/10">
        <DialogHeader><DialogTitle className="text-white">{editing ? "Edit Announcement" : "New Announcement"}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <FormField label="Title *" id="annTitle">
            <Input id="annTitle" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="Announcement title" className="bg-background border-white/10" required />
          </FormField>
          <FormField label="Content *" id="annContent">
            <Textarea id="annContent" value={form.content} onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))} placeholder="Write your announcement..." rows={4} className="bg-background border-white/10 resize-none" required />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Type" id="annType">
              <Select value={form.type} onValueChange={(v) => setForm((p) => ({ ...p, type: v }))}>
                <SelectTrigger className="bg-background border-white/10"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-card border-white/10">
                  {ANN_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Pin to top" id="annPinned">
              <div className="flex items-center gap-2 pt-1">
                <button type="button" onClick={() => setForm((p) => ({ ...p, pinned: !p.pinned }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.pinned ? "bg-primary" : "bg-white/10"}`}>
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${form.pinned ? "translate-x-6" : "translate-x-1"}`} />
                </button>
                <span className="text-xs text-muted-foreground">{form.pinned ? "Pinned" : "Normal"}</span>
              </div>
            </FormField>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} className="border-white/10">Cancel</Button>
            <Button type="submit" disabled={create.isPending || update.isPending} className="bg-primary text-white">
              {create.isPending || update.isPending ? "Saving..." : editing ? "Save Changes" : "Post"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AnnouncementsTab() {
  const { data: announcements, isLoading } = useListAnnouncements();
  const deleteAnn = useDeleteAnnouncement();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const TYPE_COLOR: Record<string, string> = {
    announcement: "text-primary", update: "text-yellow-400",
    hiring: "text-green-400", event: "text-pink-400",
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => { setEditing(null); setFormOpen(true); }} className="bg-primary text-white hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> New Announcement
        </Button>
      </div>
      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
      ) : announcements && announcements.length > 0 ? (
        <div className="space-y-3">
          {announcements.map((ann) => (
            <div key={ann.id} className="flex items-start gap-4 rounded-xl border border-white/10 bg-card/50 px-5 py-4 hover:bg-card/80 transition-colors">
              <Bell className={`w-4 h-4 mt-0.5 shrink-0 ${TYPE_COLOR[ann.type] ?? "text-primary"}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-white truncate">{ann.title}</span>
                  {ann.pinned && <Badge variant="outline" className="border-primary/30 text-primary text-[10px] px-1.5 py-0 h-4"><Pin className="w-2.5 h-2.5 mr-0.5" />Pinned</Badge>}
                  <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-4 border-white/10 ${TYPE_COLOR[ann.type] ?? ""}`}>{ann.type}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{ann.content}</p>
                <p className="text-xs text-muted-foreground/50 mt-1">{new Date(ann.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Button variant="ghost" size="icon" onClick={() => { setEditing(ann); setFormOpen(true); }} className="text-muted-foreground hover:text-white h-8 w-8"><Pencil className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => setDeletingId(ann.id)} className="text-muted-foreground hover:text-destructive h-8 w-8"><Trash2 className="w-4 h-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 py-16 text-center rounded-2xl border border-dashed border-white/10">
          <Megaphone className="w-10 h-10 text-primary/40" />
          <p className="text-sm text-muted-foreground">No announcements yet.</p>
          <Button onClick={() => { setEditing(null); setFormOpen(true); }} className="bg-primary text-white"><Plus className="w-4 h-4 mr-2" />Post First Announcement</Button>
        </div>
      )}
      <AnnForm open={formOpen} onClose={() => { setFormOpen(false); setEditing(null); }} editing={editing} />
      <AlertDialog open={deletingId !== null} onOpenChange={(v) => !v && setDeletingId(null)}>
        <AlertDialogContent className="bg-card border-white/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Announcement?</AlertDialogTitle>
            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 text-white">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => {
              if (deletingId === null) return;
              deleteAnn.mutate({ id: deletingId }, {
                onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListAnnouncementsQueryKey() }); toast({ title: "Deleted" }); setDeletingId(null); },
                onError: () => { toast({ title: "Failed", variant: "destructive" }); setDeletingId(null); },
              });
            }} className="bg-destructive text-white">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ── Settings Tab ──────────────────────────────────────────────────────────────

function SettingsTab() {
  const { data: settings, isLoading } = useGetSettings();
  const update = useUpdateSettings();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [form, setForm] = useState<Record<string, string>>({});

  React.useEffect(() => {
    if (settings) setForm({ ...settings });
  }, [settings]);

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((p) => ({ ...p, [key]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    update.mutate({ data: form as any }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
        toast({ title: "Settings saved" });
      },
      onError: () => toast({ title: "Save failed", variant: "destructive" }),
    });
  };

  if (isLoading) return <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)}</div>;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
      {/* Branding */}
      <div className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Branding</p>
        <FormField label="Site Name" id="site_name">
          <Input id="site_name" value={form.site_name ?? ""} onChange={set("site_name")} className="bg-background border-white/10" />
        </FormField>
        <FormField label="Tagline" id="tagline">
          <Input id="tagline" value={form.tagline ?? ""} onChange={set("tagline")} className="bg-background border-white/10" />
        </FormField>
        <FormField label="Description" id="description">
          <Textarea id="description" value={form.description ?? ""} onChange={set("description")} rows={3} className="bg-background border-white/10 resize-none" />
        </FormField>
      </div>

      {/* Links */}
      <div className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Links</p>
        <FormField label="Discord Invite URL" id="discord_invite_url">
          <Input id="discord_invite_url" value={form.discord_invite_url ?? ""} onChange={set("discord_invite_url")} placeholder="https://discord.gg/..." className="bg-background border-white/10" />
        </FormField>
        <FormField label="Roblox Group URL" id="roblox_group_url">
          <Input id="roblox_group_url" value={form.roblox_group_url ?? ""} onChange={set("roblox_group_url")} placeholder="https://www.roblox.com/groups/..." className="bg-background border-white/10" />
        </FormField>
      </div>

      {/* Hiring */}
      <div className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Hiring Banner</p>
        <FormField label="Hiring Open" id="hiring_open" hint='Set to "true" to show the Now Hiring banner on the homepage'>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, hiring_open: p.hiring_open === "true" ? "false" : "true" }))}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.hiring_open === "true" ? "bg-green-500" : "bg-white/10"}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${form.hiring_open === "true" ? "translate-x-6" : "translate-x-1"}`} />
            </button>
            <span className="text-xs text-muted-foreground">{form.hiring_open === "true" ? "Showing" : "Hidden"}</span>
          </div>
        </FormField>
        <FormField label="Hiring Description" id="hiring_description">
          <Textarea id="hiring_description" value={form.hiring_description ?? ""} onChange={set("hiring_description")} rows={3} className="bg-background border-white/10 resize-none" />
        </FormField>
      </div>

      <Button type="submit" disabled={update.isPending} className="bg-primary text-white">
        {update.isPending ? "Saving..." : "Save Settings"}
      </Button>
    </form>
  );
}

// ── Access Tab (Admin Allowlist) ──────────────────────────────────────────────

type AllowlistEntry = {
  discordId: string;
  discordUsername: string;
  discordAvatar: string | null;
  addedAt: string;
};

function AccessTab() {
  const { toast } = useToast();
  const [entries, setEntries] = useState<AllowlistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [newId, setNewId] = useState("");
  const [newName, setNewName] = useState("");
  const [adding, setAdding] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/admin/allowlist");
      if (res.ok) setEntries(await res.json());
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => { load(); }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newId.trim() || !newName.trim()) return;
    setAdding(true);
    try {
      const res = await fetch("/api/auth/admin/allowlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ discordId: newId.trim(), discordUsername: newName.trim() }),
      });
      if (res.ok) {
        toast({ title: "User added to admin access" });
        setNewId(""); setNewName("");
        await load();
      } else {
        toast({ title: "Failed to add user", variant: "destructive" });
      }
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (discordId: string) => {
    setRemovingId(discordId);
    try {
      const res = await fetch(`/api/auth/admin/allowlist/${discordId}`, { method: "DELETE" });
      if (res.ok) {
        toast({ title: "User removed" });
        setEntries((prev) => prev.filter((e) => e.discordId !== discordId));
      } else {
        toast({ title: "Failed to remove user", variant: "destructive" });
      }
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-xl">
      <div className="rounded-xl border border-[#5865F2]/20 bg-[#5865F2]/5 p-4 space-y-1">
        <p className="text-sm font-semibold text-white">How access works</p>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Anyone on this list can sign in with Discord and access the admin panel — regardless of their server roles. People with the configured admin roles can also always get in.
        </p>
        <p className="text-xs text-muted-foreground/60 mt-1">
          To find a Discord User ID: open Discord → User Settings → Advanced → enable Developer Mode, then right-click any user and choose "Copy User ID".
        </p>
      </div>

      {/* Add form */}
      <form onSubmit={handleAdd} className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Add Person</p>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Discord User ID" id="newId">
            <Input
              id="newId"
              value={newId}
              onChange={(e) => setNewId(e.target.value)}
              placeholder="e.g. 123456789012345678"
              className="bg-background border-white/10"
            />
          </FormField>
          <FormField label="Display Name" id="newName" hint="Their Discord username">
            <Input
              id="newName"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Niki"
              className="bg-background border-white/10"
            />
          </FormField>
        </div>
        <Button
          type="submit"
          disabled={adding || !newId.trim() || !newName.trim()}
          className="bg-primary text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          {adding ? "Adding..." : "Add to Admin Access"}
        </Button>
      </form>

      {/* Current list */}
      <div className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
          Current Access List
          {entries.length > 0 && (
            <span className="ml-2 text-primary font-bold">{entries.length}</span>
          )}
        </p>
        {loading ? (
          <div className="space-y-2">
            {[1, 2].map((i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
          </div>
        ) : entries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 py-10 text-center text-sm text-muted-foreground">
            No individual users added yet. Anyone with the configured Discord roles can still access admin.
          </div>
        ) : (
          <div className="space-y-2">
            {entries.map((entry) => (
              <div
                key={entry.discordId}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-card/50 px-4 py-3"
              >
                {entry.discordAvatar ? (
                  <img
                    src={entry.discordAvatar}
                    alt={entry.discordUsername}
                    className="w-9 h-9 rounded-full border border-white/10 shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-[#5865F2]/20 flex items-center justify-center shrink-0">
                    <FaDiscord className="w-4 h-4 text-[#5865F2]" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white text-sm truncate">{entry.discordUsername}</p>
                  <p className="text-xs text-muted-foreground font-mono">{entry.discordId}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemove(entry.discordId)}
                  disabled={removingId === entry.discordId}
                  className="text-muted-foreground hover:text-destructive h-8 w-8 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main Admin Page ───────────────────────────────────────────────────────────

export default function Admin() {
  return (
    <div className="max-w-4xl mx-auto space-y-6 pt-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Admin Panel</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage staff, announcements, and site settings.</p>
      </div>
      <Tabs defaultValue="staff">
        <TabsList className="bg-card/50 border border-white/10">
          <TabsTrigger value="staff" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
            <Users className="w-3.5 h-3.5 mr-1.5" /> Staff
          </TabsTrigger>
          <TabsTrigger value="announcements" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
            <Megaphone className="w-3.5 h-3.5 mr-1.5" /> Announcements
          </TabsTrigger>
          <TabsTrigger value="settings" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
            <Settings className="w-3.5 h-3.5 mr-1.5" /> Settings
          </TabsTrigger>
          <TabsTrigger value="access" className="data-[state=active]:bg-[#5865F2]/20 data-[state=active]:text-[#5865F2]">
            <FaDiscord className="w-3.5 h-3.5 mr-1.5" /> Access
          </TabsTrigger>
        </TabsList>
        <TabsContent value="staff" className="mt-6"><StaffTab /></TabsContent>
        <TabsContent value="announcements" className="mt-6"><AnnouncementsTab /></TabsContent>
        <TabsContent value="settings" className="mt-6"><SettingsTab /></TabsContent>
        <TabsContent value="access" className="mt-6"><AccessTab /></TabsContent>
      </Tabs>
    </div>
  );
}
