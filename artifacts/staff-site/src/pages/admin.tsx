import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListStaff,
  useCreateStaff,
  useUpdateStaff,
  useDeleteStaff,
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
import { Plus, Pencil, Trash2, ShieldAlert, Users } from "lucide-react";
import { FaDiscord } from "react-icons/fa";
import { SiRoblox } from "react-icons/si";

type FormData = Omit<StaffInput, "sortOrder"> & { sortOrder: string };

const emptyForm: FormData = {
  name: "",
  role: "",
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
            <Button type="button" variant="outline" onClick={onClose} className="border-white/10">
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="bg-primary text-white">
              {isPending ? "Saving..." : editing ? "Save Changes" : "Add Member"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Admin() {
  const { data: staff, isLoading } = useListStaff();
  const deleteStaff = useDeleteStaff();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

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
          <p className="mt-1 text-sm text-muted-foreground">Add, edit, or remove staff members from the public directory.</p>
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
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white truncate">{member.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <ShieldAlert className="w-3 h-3 text-primary" />
                    <span className="text-xs text-muted-foreground truncate">{member.role}</span>
                  </div>
                  {member.bio && (
                    <p className="text-xs text-muted-foreground/70 truncate mt-0.5">{member.bio}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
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

      {/* Staff form dialog */}
      <StaffForm open={formOpen} onClose={closeForm} editing={editing} />

      {/* Delete confirm */}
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
