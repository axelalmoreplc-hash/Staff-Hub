import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListStaff,
  useCreateStaff,
  useUpdateStaff,
  useDeleteStaff,
  usePortalSetPassword,
  getListStaffQueryKey,
  getGetStaffStatsQueryKey,
  type StaffMember,
  type StaffInput,
} from "@workspace/api-client-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import {
  Plus, Pencil, Trash2, ShieldAlert, Users, Key, Building2, Eye, EyeOff,
} from "lucide-react";
import { FaDiscord } from "react-icons/fa";
import { SiRoblox } from "react-icons/si";

type FormData = Omit<StaffInput, "sortOrder"> & { sortOrder: string };

const emptyForm: FormData = {
  name: "",
  role: "",
  department: "",
  departmentRole: "",
  bio: "",
  avatarUrl: "",
  discordUsername: "",
  discordUrl: "",
  robloxUsername: "",
  robloxUrl: "",
  twitterUrl: "",
  youtubeUrl: "",
  twitchUrl: "",
  githubUrl: "",
  websiteUrl: "",
  sortOrder: "0",
};

function memberToForm(m: StaffMember): FormData {
  return {
    name: m.name,
    role: m.role,
    department: m.department ?? "",
    departmentRole: m.departmentRole ?? "",
    bio: m.bio ?? "",
    avatarUrl: m.avatarUrl ?? "",
    discordUsername: m.discordUsername ?? "",
    discordUrl: m.discordUrl ?? "",
    robloxUsername: m.robloxUsername ?? "",
    robloxUrl: m.robloxUrl ?? "",
    twitterUrl: m.twitterUrl ?? "",
    youtubeUrl: m.youtubeUrl ?? "",
    twitchUrl: m.twitchUrl ?? "",
    githubUrl: m.githubUrl ?? "",
    websiteUrl: m.websiteUrl ?? "",
    sortOrder: String(m.sortOrder ?? 0),
  };
}

function formToInput(f: FormData): StaffInput {
  const clean = (v: string) => v.trim() || undefined;
  return {
    name: f.name.trim(),
    role: f.role.trim(),
    department: clean(f.department ?? ""),
    departmentRole: clean(f.departmentRole ?? ""),
    bio: clean(f.bio ?? ""),
    avatarUrl: clean(f.avatarUrl ?? ""),
    discordUsername: clean(f.discordUsername ?? ""),
    discordUrl: clean(f.discordUrl ?? ""),
    robloxUsername: clean(f.robloxUsername ?? ""),
    robloxUrl: clean(f.robloxUrl ?? ""),
    twitterUrl: clean(f.twitterUrl ?? ""),
    youtubeUrl: clean(f.youtubeUrl ?? ""),
    twitchUrl: clean(f.twitchUrl ?? ""),
    githubUrl: clean(f.githubUrl ?? ""),
    websiteUrl: clean(f.websiteUrl ?? ""),
    sortOrder: parseInt(f.sortOrder, 10) || 0,
  };
}

function FormField({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}

// ── Staff Add/Edit Form ──────────────────────────────────────────────────────

interface StaffFormProps {
  open: boolean;
  onClose: () => void;
  editing: StaffMember | null;
}

function StaffForm({ open, onClose, editing }: StaffFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createStaff = useCreateStaff();
  const updateStaff = useUpdateStaff();
  const [form, setForm] = useState<FormData>(editing ? memberToForm(editing) : emptyForm);

  React.useEffect(() => {
    setForm(editing ? memberToForm(editing) : emptyForm);
  }, [editing, open]);

  const set = (key: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getListStaffQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetStaffStatsQueryKey() });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.role.trim()) {
      toast({ title: "Required fields missing", description: "Name and Role are required.", variant: "destructive" });
      return;
    }
    const data = formToInput(form);
    if (editing) {
      updateStaff.mutate(
        { id: editing.id, data },
        {
          onSuccess: () => { invalidate(); toast({ title: "Staff member updated" }); onClose(); },
          onError: () => toast({ title: "Update failed", variant: "destructive" }),
        }
      );
    } else {
      createStaff.mutate(
        { data },
        {
          onSuccess: () => { invalidate(); toast({ title: "Staff member added" }); onClose(); },
          onError: () => toast({ title: "Create failed", variant: "destructive" }),
        }
      );
    }
  };

  const isPending = createStaff.isPending || updateStaff.isPending;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto bg-card border-white/10">
        <DialogHeader>
          <DialogTitle className="text-white">{editing ? "Edit Staff Member" : "Add Staff Member"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-2">
          {/* Core */}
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
              <FormField label="Department Name" id="department">
                <Input id="department" value={form.department} onChange={set("department")} placeholder="e.g. Moderation" className="bg-background border-white/10" />
              </FormField>
              <FormField label="Department Role" id="departmentRole">
                <Input id="departmentRole" value={form.departmentRole} onChange={set("departmentRole")} placeholder="e.g. Head Moderator" className="bg-background border-white/10" />
              </FormField>
            </div>
          </div>

          <FormField label="Bio" id="bio">
            <Textarea id="bio" value={form.bio} onChange={set("bio")} placeholder="Short bio..." rows={3} className="bg-background border-white/10 resize-none" />
          </FormField>
          <FormField label="Avatar URL" id="avatarUrl">
            <Input id="avatarUrl" value={form.avatarUrl} onChange={set("avatarUrl")} placeholder="https://..." className="bg-background border-white/10" />
          </FormField>
          <FormField label="Sort Order" id="sortOrder">
            <Input id="sortOrder" type="number" value={form.sortOrder} onChange={set("sortOrder")} placeholder="0" className="bg-background border-white/10 w-28" />
          </FormField>

          {/* Discord */}
          <div className="rounded-xl border border-[#5865F2]/20 bg-[#5865F2]/5 p-4 space-y-3">
            <div className="flex items-center gap-2 text-[#5865F2] text-sm font-semibold">
              <FaDiscord className="w-4 h-4" /> Discord
            </div>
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
            <div className="flex items-center gap-2 text-white text-sm font-semibold">
              <SiRoblox className="w-4 h-4" /> Roblox
            </div>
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
              <FormField label="Twitter / X URL" id="twitterUrl">
                <Input id="twitterUrl" value={form.twitterUrl} onChange={set("twitterUrl")} placeholder="https://twitter.com/..." className="bg-background border-white/10" />
              </FormField>
              <FormField label="YouTube URL" id="youtubeUrl">
                <Input id="youtubeUrl" value={form.youtubeUrl} onChange={set("youtubeUrl")} placeholder="https://youtube.com/..." className="bg-background border-white/10" />
              </FormField>
              <FormField label="Twitch URL" id="twitchUrl">
                <Input id="twitchUrl" value={form.twitchUrl} onChange={set("twitchUrl")} placeholder="https://twitch.tv/..." className="bg-background border-white/10" />
              </FormField>
              <FormField label="GitHub URL" id="githubUrl">
                <Input id="githubUrl" value={form.githubUrl} onChange={set("githubUrl")} placeholder="https://github.com/..." className="bg-background border-white/10" />
              </FormField>
              <FormField label="Website URL" id="websiteUrl">
                <Input id="websiteUrl" value={form.websiteUrl} onChange={set("websiteUrl")} placeholder="https://..." className="bg-background border-white/10" />
              </FormField>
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

// ── Portal Credentials Dialog ────────────────────────────────────────────────

interface PortalCredDialogProps {
  member: StaffMember | null;
  onClose: () => void;
}

function PortalCredDialog({ member, onClose }: PortalCredDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const setPassword = usePortalSetPassword();
  const [username, setUsername] = useState(member?.portalUsername ?? "");
  const [password, setPassword2] = useState("");
  const [showPw, setShowPw] = useState(false);

  React.useEffect(() => {
    if (member) {
      setUsername(member.portalUsername ?? "");
      setPassword2("");
    }
  }, [member]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!member) return;
    if (!username.trim()) {
      toast({ title: "Username required", variant: "destructive" });
      return;
    }
    if (password.length < 6) {
      toast({ title: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }
    setPassword.mutate(
      { data: { staffId: member.id, username: username.trim(), password } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListStaffQueryKey() });
          toast({ title: "Portal credentials set", description: `${member.name} can now log in to the portal.` });
          onClose();
        },
        onError: () => toast({ title: "Failed to set credentials", variant: "destructive" }),
      }
    );
  };

  return (
    <Dialog open={!!member} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm bg-card border-white/10">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Key className="w-4 h-4 text-primary" />
            Set Portal Credentials
          </DialogTitle>
        </DialogHeader>
        {member && (
          <form onSubmit={handleSubmit} className="space-y-5 pt-1">
            <p className="text-sm text-muted-foreground">
              Assign a username and password so <span className="text-white font-semibold">{member.name}</span> can log in to the Staff Portal.
            </p>
            <FormField label="Portal Username" id="pUsername">
              <Input
                id="pUsername"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. alex.johnson"
                className="bg-background border-white/10"
                required
              />
            </FormField>
            <FormField label="Password" id="pPassword">
              <div className="relative">
                <Input
                  id="pPassword"
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword2(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="bg-background border-white/10 pr-10"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                  tabIndex={-1}
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </FormField>
            <p className="text-xs text-muted-foreground/60 leading-relaxed">
              Share these credentials securely with the staff member. They can log in at <span className="text-primary">/portal</span>. You can reset credentials anytime.
            </p>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} className="border-white/10">Cancel</Button>
              <Button type="submit" disabled={setPassword.isPending} className="bg-primary text-white">
                {setPassword.isPending ? "Saving..." : "Save Credentials"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ── Main Admin Page ──────────────────────────────────────────────────────────

export default function Admin() {
  const { data: staff, isLoading } = useListStaff();
  const deleteStaff = useDeleteStaff();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [portalMember, setPortalMember] = useState<StaffMember | null>(null);

  const openAdd = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (m: StaffMember) => { setEditing(m); setFormOpen(true); };
  const closeForm = () => { setFormOpen(false); setEditing(null); };

  const confirmDelete = () => {
    if (deletingId === null) return;
    deleteStaff.mutate(
      { id: deletingId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListStaffQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetStaffStatsQueryKey() });
          toast({ title: "Staff member removed" });
          setDeletingId(null);
        },
        onError: () => { toast({ title: "Delete failed", variant: "destructive" }); setDeletingId(null); },
      }
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pt-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Admin Panel</h1>
          <p className="mt-1 text-sm text-muted-foreground">Add, edit, remove staff, and manage portal access credentials.</p>
        </div>
        <Button onClick={openAdd} className="bg-primary text-white hover:bg-primary/90 shrink-0">
          <Plus className="w-4 h-4 mr-2" /> Add Member
        </Button>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
      ) : staff && staff.length > 0 ? (
        <div className="space-y-3">
          {staff.map((member) => {
            const initials = member.name.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase();
            return (
              <div
                key={member.id}
                className="flex items-center gap-4 rounded-xl border border-white/10 bg-card/50 px-5 py-4 hover:bg-card/80 transition-colors"
              >
                <Avatar className="w-12 h-12 border border-white/10 shrink-0">
                  <AvatarImage src={member.avatarUrl || undefined} alt={member.name} />
                  <AvatarFallback className="bg-primary/20 text-primary font-bold">{initials}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-white truncate">{member.name}</span>
                    {member.portalEnabled && (
                      <Badge variant="outline" className="border-primary/30 text-primary text-[10px] px-1.5 py-0 h-4 font-semibold">
                        Portal Active
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3 text-primary" />
                      <span className="text-xs text-muted-foreground">{member.role}</span>
                    </div>
                    {member.department && (
                      <div className="flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{member.department}</span>
                        {member.departmentRole && (
                          <span className="text-xs text-muted-foreground/60">· {member.departmentRole}</span>
                        )}
                      </div>
                    )}
                  </div>
                  {member.bio && (
                    <p className="text-xs text-muted-foreground/60 truncate">{member.bio}</p>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setPortalMember(member)}
                    className="text-muted-foreground hover:text-primary h-8 w-8"
                    title="Set portal credentials"
                  >
                    <Key className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => openEdit(member)} className="text-muted-foreground hover:text-white h-8 w-8">
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => setDeletingId(member.id)} className="text-muted-foreground hover:text-destructive h-8 w-8">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 py-24 text-center rounded-2xl border border-dashed border-white/10">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Users className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-xl font-semibold text-white">No staff members yet</h2>
          <p className="text-sm text-muted-foreground">Get started by adding your first team member.</p>
          <Button onClick={openAdd} className="bg-primary text-white">
            <Plus className="w-4 h-4 mr-2" /> Add First Member
          </Button>
        </div>
      )}

      <StaffForm open={formOpen} onClose={closeForm} editing={editing} />
      <PortalCredDialog member={portalMember} onClose={() => setPortalMember(null)} />

      <AlertDialog open={deletingId !== null} onOpenChange={(v) => !v && setDeletingId(null)}>
        <AlertDialogContent className="bg-card border-white/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Remove Staff Member?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove them from the public directory. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 text-white">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-white hover:bg-destructive/90">
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
