import React, { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  usePortalMe,
  usePortalLogout,
  getPortalMeQueryKey,
  useListAnnouncements,
  usePortalListEvents,
  usePortalRecognition,
  usePortalMyRequests,
  getPortalMyRequestsQueryKey,
  usePortalSubmitRequest,
  useGetSettings,
  type PortalSession,
} from "@workspace/api-client-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SocialLinks } from "@/components/social-links";
import { useToast } from "@/hooks/use-toast";
import {
  LayoutDashboard, User, Zap, Trophy, BookOpen,
  LogOut, Star, Building2, Calendar, Clock, Users,
  Megaphone, AlertTriangle, TrendingUp, Plane, MessageSquare,
  ExternalLink, Shield, ShieldCheck, Award,
  GraduationCap, FileText, HelpCircle, CheckCircle, XCircle, Timer,
  Lock,
} from "lucide-react";
import { FaDiscord } from "react-icons/fa";

// ── Types ──────────────────────────────────────────────────────────────────────
type Section = "overview" | "profile" | "actions" | "recognition" | "resources";

// ── Helpers ────────────────────────────────────────────────────────────────────
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function fmtDateTime(iso: string) {
  const d = new Date(iso);
  return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })} · ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
}

const EVENT_CONFIG: Record<string, { label: string; color: string }> = {
  training:  { label: "Training",  color: "text-blue-400   border-blue-400/30   bg-blue-400/10"   },
  shift:     { label: "Shift",     color: "text-green-400  border-green-400/30  bg-green-400/10"  },
  meeting:   { label: "Meeting",   color: "text-purple-400 border-purple-400/30 bg-purple-400/10" },
  community: { label: "Community", color: "text-orange-400 border-orange-400/30 bg-orange-400/10" },
  general:   { label: "Event",     color: "text-primary    border-primary/30    bg-primary/10"    },
};

const REQUEST_CONFIG: Record<string, { label: string; description: string; icon: React.ReactNode; cls: string }> = {
  loa:       { label: "Request Leave (LOA)",    description: "Request a leave of absence",      icon: <Plane className="w-5 h-5" />,        cls: "border-blue-500/30   bg-blue-500/10   hover:bg-blue-500/20   text-blue-400"   },
  promotion: { label: "Promotion Request",       description: "Submit for promotion review",     icon: <TrendingUp className="w-5 h-5" />,    cls: "border-green-500/30  bg-green-500/10  hover:bg-green-500/20  text-green-400"  },
  issue:     { label: "Report an Issue",         description: "Report a problem or concern",     icon: <AlertTriangle className="w-5 h-5" />, cls: "border-yellow-500/30 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400" },
  ticket:    { label: "Open Support Ticket",     description: "Get help from leadership",        icon: <HelpCircle className="w-5 h-5" />,    cls: "border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400" },
};

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending:  { label: "Pending",  color: "text-yellow-400 border-yellow-400/30 bg-yellow-400/10", icon: <Timer className="w-3 h-3" />       },
  approved: { label: "Approved", color: "text-green-400  border-green-400/30  bg-green-400/10",  icon: <CheckCircle className="w-3 h-3" /> },
  denied:   { label: "Denied",   color: "text-red-400    border-red-400/30    bg-red-400/10",    icon: <XCircle className="w-3 h-3" />    },
};

// ── Small Components ───────────────────────────────────────────────────────────

function StatCard({ icon, label, value, warn }: { icon: React.ReactNode; label: string; value: string | number; warn?: boolean }) {
  return (
    <div className={`rounded-xl border p-4 space-y-2 ${warn ? "border-red-500/20 bg-red-500/10" : "border-white/10 bg-card/40"}`}>
      <div className={`flex items-center gap-2 ${warn ? "text-red-400" : "text-muted-foreground"}`}>
        {icon}
        <span className="text-xs font-semibold uppercase tracking-widest">{label}</span>
      </div>
      <p className={`text-2xl font-extrabold ${warn ? "text-red-400" : "text-white"}`}>{value}</p>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">{children}</h2>;
}

function AnnouncementBadge({ type }: { type: string }) {
  const colors: Record<string, string> = {
    announcement: "bg-primary/20 text-primary border-primary/30",
    update:       "bg-blue-500/20 text-blue-400 border-blue-500/30",
    hiring:       "bg-green-500/20 text-green-400 border-green-500/30",
    event:        "bg-purple-500/20 text-purple-400 border-purple-500/30",
  };
  return (
    <span className={`text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded border ${colors[type] ?? colors.announcement}`}>
      {type}
    </span>
  );
}

// ── Request Dialog ─────────────────────────────────────────────────────────────

function RequestDialog({ type, open, onClose }: { type: string; open: boolean; onClose: () => void }) {
  const cfg = REQUEST_CONFIG[type];
  const [message, setMessage] = useState("");
  const submit = usePortalSubmitRequest();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 10) return;
    submit.mutate(
      { data: { type: type as "loa" | "promotion" | "issue" | "ticket", message: message.trim() } },
      {
        onSuccess: () => {
          toast({ title: `${cfg?.label ?? "Request"} submitted!` });
          queryClient.invalidateQueries({ queryKey: getPortalMyRequestsQueryKey() });
          setMessage("");
          onClose();
        },
        onError: () => toast({ title: "Failed to submit. Try again.", variant: "destructive" }),
      }
    );
  };

  const placeholders: Record<string, string> = {
    loa: "Include your reason and expected return date...",
    promotion: "Describe your qualifications and why you deserve a promotion...",
    issue: "Describe the issue in detail...",
    ticket: "Describe what you need help with...",
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="bg-card border-white/10">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            {cfg?.icon}
            {cfg?.label}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Message / Details</Label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={placeholders[type] ?? "Describe your request..."}
              rows={5}
              className="bg-background border-white/10 resize-none"
            />
            <p className="text-xs text-muted-foreground">
              Min 10 characters — {message.trim().length} / 10
            </p>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose} className="border-white/10">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submit.isPending || message.trim().length < 10}
              className="bg-primary text-white"
            >
              {submit.isPending ? "Submitting…" : "Submit Request"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Overview ───────────────────────────────────────────────────────────────────

function OverviewSection({ staff }: { staff: PortalSession }) {
  const { data: announcements } = useListAnnouncements();
  const { data: events } = usePortalListEvents();

  const memberSince = new Date(staff.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white">
          {getGreeting()}, {staff.name.split(" ")[0]}! 👋
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Here's what's happening at Macco's Restaurant.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={<Star className="w-4 h-4" />}         label="Rank"         value={staff.role}                   />
        <StatCard icon={<Calendar className="w-4 h-4" />}     label="Member Since" value={memberSince}                  />
        <StatCard icon={<Clock className="w-4 h-4" />}        label="Shifts"       value={staff.shiftsCompleted}        />
        <StatCard icon={<GraduationCap className="w-4 h-4" />} label="Trainings"  value={staff.trainingsCompleted}      />
      </div>
      {(staff.awardsEarned > 0 || staff.warningCount > 0) && (
        <div className="grid grid-cols-2 gap-3">
          {staff.awardsEarned > 0 && (
            <StatCard icon={<Award className="w-4 h-4" />} label="Awards" value={staff.awardsEarned} />
          )}
          {staff.warningCount > 0 && (
            <StatCard icon={<AlertTriangle className="w-4 h-4" />} label="Warnings" value={staff.warningCount} warn />
          )}
        </div>
      )}

      {/* Two-column: Announcements + Events */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Announcements */}
        <div>
          <SectionTitle>Latest Announcements</SectionTitle>
          {!announcements ? (
            <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
          ) : announcements.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-muted-foreground">
              No announcements yet.
            </div>
          ) : (
            <div className="space-y-2">
              {announcements.slice(0, 4).map((a) => (
                <div
                  key={a.id}
                  className={`rounded-xl border p-3 space-y-1 ${a.pinned ? "border-primary/30 bg-primary/5" : "border-white/10 bg-card/40"}`}
                >
                  <div className="flex items-center gap-2">
                    <AnnouncementBadge type={a.type} />
                    {a.pinned && (
                      <span className="text-[10px] text-primary font-bold uppercase tracking-widest">Pinned</span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-white leading-snug">{a.title}</p>
                  <p className="text-xs text-muted-foreground line-clamp-2">{a.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Events */}
        <div>
          <SectionTitle>Upcoming Events</SectionTitle>
          {!events ? (
            <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
          ) : events.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-muted-foreground">
              No upcoming events scheduled.
            </div>
          ) : (
            <div className="space-y-2">
              {events.slice(0, 5).map((ev) => {
                const ecfg = EVENT_CONFIG[ev.type] ?? EVENT_CONFIG.general;
                return (
                  <div key={ev.id} className="rounded-xl border border-white/10 bg-card/40 p-3 flex items-start gap-3">
                    <span className={`rounded-lg border px-2 py-0.5 text-[10px] font-bold mt-0.5 shrink-0 uppercase tracking-wide ${ecfg.color}`}>
                      {ecfg.label}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{ev.title}</p>
                      <p className="text-xs text-muted-foreground">{fmtDateTime(ev.startAt)}</p>
                      {ev.location && (
                        <p className="text-xs text-muted-foreground/70">📍 {ev.location}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Profile ────────────────────────────────────────────────────────────────────

function ProfileSection({ staff }: { staff: PortalSession }) {
  const initials = staff.name.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase();
  const hasSocials =
    staff.discordUrl || staff.robloxUrl || staff.twitterUrl ||
    staff.youtubeUrl || staff.twitchUrl || staff.githubUrl || staff.websiteUrl;

  return (
    <div className="space-y-6">
      {/* Profile hero */}
      <div className="relative rounded-2xl border border-white/10 bg-card/50 p-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-transparent pointer-events-none" />
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <Avatar className="w-24 h-24 border-4 border-primary/30 shadow-2xl shrink-0">
            <AvatarImage src={staff.avatarUrl || undefined} alt={staff.name} />
            <AvatarFallback className="bg-primary/20 text-primary font-bold text-3xl">{initials}</AvatarFallback>
          </Avatar>
          <div className="space-y-2 min-w-0">
            <h2 className="text-2xl font-extrabold text-white">{staff.name}</h2>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
                <Star className="w-3.5 h-3.5" />{staff.role}
              </span>
              {staff.department && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-white/80">
                  <Building2 className="w-3.5 h-3.5 text-muted-foreground" />{staff.department}
                </span>
              )}
              {staff.isSpotlight && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-400/30 bg-yellow-400/10 px-3 py-1 text-sm font-semibold text-yellow-400">
                  <Trophy className="w-3.5 h-3.5" />Spotlight
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              Member since {new Date(staff.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long" })}
            </p>
          </div>
        </div>
      </div>

      {staff.bio && (
        <div className="rounded-xl border border-white/10 bg-card/40 p-5">
          <SectionTitle>About Me</SectionTitle>
          <p className="text-sm text-white/80 leading-relaxed">{staff.bio}</p>
        </div>
      )}

      {/* Stats */}
      <div>
        <SectionTitle>Personal Statistics</SectionTitle>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard icon={<Clock className="w-4 h-4" />}         label="Shifts"    value={staff.shiftsCompleted}   />
          <StatCard icon={<GraduationCap className="w-4 h-4" />} label="Trainings" value={staff.trainingsCompleted} />
          <StatCard icon={<Award className="w-4 h-4" />}         label="Awards"    value={staff.awardsEarned}      />
          {staff.warningCount > 0 && (
            <StatCard icon={<AlertTriangle className="w-4 h-4" />} label="Warnings" value={staff.warningCount} warn />
          )}
        </div>
      </div>

      {/* Details grid */}
      <div>
        <SectionTitle>Details</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {staff.departmentRole && (
            <div className="rounded-xl border border-white/10 bg-card/40 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Department Role</p>
              <p className="mt-1 font-semibold text-white">{staff.departmentRole}</p>
            </div>
          )}
          {staff.discordUsername && (
            <div className="rounded-xl border border-[#5865F2]/20 bg-[#5865F2]/5 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Discord</p>
              <p className="mt-1 font-mono font-semibold text-[#5865F2]">{staff.discordUsername}</p>
            </div>
          )}
          {staff.robloxUsername && (
            <div className="rounded-xl border border-white/10 bg-card/40 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Roblox</p>
              <p className="mt-1 font-semibold text-white">{staff.robloxUsername}</p>
            </div>
          )}
          {staff.timezone && (
            <div className="rounded-xl border border-white/10 bg-card/40 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Timezone</p>
              <p className="mt-1 font-semibold text-white">{staff.timezone}</p>
            </div>
          )}
          {staff.favoriteRole && (
            <div className="rounded-xl border border-white/10 bg-card/40 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Favorite Role</p>
              <p className="mt-1 font-semibold text-white">{staff.favoriteRole}</p>
            </div>
          )}
          <div className="rounded-xl border border-white/10 bg-card/40 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Portal Username</p>
            <p className="mt-1 font-mono text-white/70 font-medium flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-muted-foreground" />{staff.portalUsername}
            </p>
          </div>
        </div>
      </div>

      {hasSocials && (
        <div className="rounded-xl border border-white/10 bg-card/40 p-5">
          <SectionTitle>Links</SectionTitle>
          <SocialLinks staff={staff as any} size="lg" />
        </div>
      )}

      <p className="text-center text-xs text-muted-foreground/40 pb-2">
        Contact Leadership to update your profile information.
      </p>
    </div>
  );
}

// ── Actions ────────────────────────────────────────────────────────────────────

function ActionsSection({ staff, settings }: { staff: PortalSession; settings: Record<string, string> | undefined }) {
  const [dialogType, setDialogType] = useState<string | null>(null);
  const { data: myRequests, isLoading } = usePortalMyRequests();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-white">Quick Actions</h2>
        <p className="text-sm text-muted-foreground mt-1">Submit requests or access key resources.</p>
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {Object.entries(REQUEST_CONFIG).map(([type, cfg]) => (
          <button
            key={type}
            onClick={() => setDialogType(type)}
            className={`rounded-xl border p-4 text-left transition-colors flex items-start gap-3 ${cfg.cls}`}
          >
            <div className="mt-0.5 shrink-0">{cfg.icon}</div>
            <div>
              <p className="font-semibold text-sm text-white">{cfg.label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{cfg.description}</p>
            </div>
          </button>
        ))}
        {settings?.staff_handbook_url && (
          <a
            href={settings.staff_handbook_url}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-4 flex items-start gap-3 transition-colors"
          >
            <FileText className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-sm text-white">View Handbook</p>
              <p className="text-xs text-muted-foreground mt-0.5">Staff policies and guidelines</p>
            </div>
            <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
          </a>
        )}
        {settings?.discord_invite_url && (
          <a
            href={settings.discord_invite_url}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-[#5865F2]/30 bg-[#5865F2]/10 hover:bg-[#5865F2]/20 p-4 flex items-start gap-3 transition-colors"
          >
            <FaDiscord className="w-5 h-5 text-[#5865F2] mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-sm text-white">Discord Server</p>
              <p className="text-xs text-muted-foreground mt-0.5">Join the community Discord</p>
            </div>
            <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
          </a>
        )}
      </div>

      {/* My Requests */}
      <div>
        <SectionTitle>My Submitted Requests</SectionTitle>
        {isLoading ? (
          <div className="space-y-2">{[1, 2].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
        ) : !myRequests || myRequests.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-muted-foreground">
            You haven't submitted any requests yet.
          </div>
        ) : (
          <div className="space-y-2">
            {myRequests.map((r) => {
              const rcfg = REQUEST_CONFIG[r.type];
              const scfg = STATUS_CONFIG[r.status] ?? STATUS_CONFIG.pending;
              return (
                <div key={r.id} className="rounded-xl border border-white/10 bg-card/40 px-4 py-3 flex items-start gap-3">
                  <div className="mt-0.5 text-muted-foreground shrink-0">
                    {rcfg?.icon ?? <MessageSquare className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-white">{rcfg?.label ?? r.type}</p>
                      <span className={`inline-flex items-center gap-1 text-xs font-bold px-1.5 py-0.5 rounded border ${scfg.color}`}>
                        {scfg.icon}{scfg.label}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{r.message}</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">{fmtDate(r.createdAt)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {dialogType && (
        <RequestDialog type={dialogType} open={true} onClose={() => setDialogType(null)} />
      )}
    </div>
  );
}

// ── Recognition ────────────────────────────────────────────────────────────────

function RecognitionSection({ staff }: { staff: PortalSession }) {
  const { data: recognized, isLoading } = usePortalRecognition();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Staff Recognition</h2>
        <p className="text-sm text-muted-foreground mt-1">Spotlighted members and top performers.</p>
      </div>

      {staff.isSpotlight && (
        <div className="relative rounded-2xl border border-yellow-400/30 bg-yellow-400/10 p-6 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/10 to-transparent pointer-events-none" />
          <div className="relative flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-yellow-400/20 border border-yellow-400/30 flex items-center justify-center shrink-0">
              <Trophy className="w-6 h-6 text-yellow-400" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-yellow-400 mb-1">You're Featured! ⭐</p>
              <p className="text-white font-semibold">
                You are currently spotlighted as a top performer. Keep up the amazing work!
              </p>
            </div>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      ) : !recognized || recognized.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/10 p-10 text-center text-sm text-muted-foreground">
          No staff recognition yet. Check back soon!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {recognized.map((s) => {
            const si = s.name.split(" ").map((n: string) => n[0]).join("").substring(0, 2).toUpperCase();
            return (
              <div key={s.id} className="rounded-xl border border-yellow-400/20 bg-yellow-400/5 p-4 flex items-center gap-3">
                <Avatar className="w-12 h-12 border-2 border-yellow-400/30 shrink-0">
                  <AvatarImage src={s.avatarUrl || undefined} alt={s.name} />
                  <AvatarFallback className="bg-yellow-400/20 text-yellow-400 font-bold">{si}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="font-semibold text-white truncate">{s.name}</p>
                    {s.id === staff.id && (
                      <span className="text-[10px] font-bold text-primary bg-primary/10 border border-primary/20 px-1 rounded shrink-0">You</span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{s.role}</p>
                  {(s.awardsEarned ?? 0) > 0 && (
                    <p className="text-xs text-yellow-400 flex items-center gap-1 mt-0.5">
                      <Award className="w-3 h-3" />{s.awardsEarned} award{s.awardsEarned !== 1 ? "s" : ""}
                    </p>
                  )}
                </div>
                <Trophy className="w-5 h-5 text-yellow-400 shrink-0" />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Resources ──────────────────────────────────────────────────────────────────

function ResourcesSection({ settings }: { settings: Record<string, string> | undefined }) {
  const LINKS = [
    { key: "staff_handbook_url",  label: "Staff Handbook",    desc: "Policies, rules, and guidelines",  icon: <FileText className="w-5 h-5" />,      cls: "border-blue-500/30   bg-blue-500/10   text-blue-400"   },
    { key: "training_guide_url",  label: "Training Guide",    desc: "How to complete trainings",         icon: <GraduationCap className="w-5 h-5" />, cls: "border-green-500/30  bg-green-500/10  text-green-400"  },
    { key: "rulebook_url",        label: "Rulebook",          desc: "Server rules and conduct",          icon: <Shield className="w-5 h-5" />,        cls: "border-red-500/30    bg-red-500/10    text-red-400"    },
    { key: "application_form_url",label: "Application Form",  desc: "Apply for a new rank",              icon: <FileText className="w-5 h-5" />,      cls: "border-purple-500/30 bg-purple-500/10 text-purple-400" },
  ];
  const DISCORD_LINKS = [
    { key: "discord_invite_url",  label: "Main Discord",   desc: "Community Discord server"  },
    { key: "discord_staff_url",   label: "Staff Discord",  desc: "Staff-only channels"       },
  ];

  const available = LINKS.filter((r) => settings?.[r.key]);
  const discordAvailable = DISCORD_LINKS.filter((r) => settings?.[r.key]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-white">Resources</h2>
        <p className="text-sm text-muted-foreground mt-1">Handbooks, guides, and useful links.</p>
      </div>

      {available.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/10 p-10 text-center text-sm text-muted-foreground">
          No resources configured yet — ask an admin to add links in Settings.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {available.map((r) => (
            <a
              key={r.key}
              href={settings![r.key]}
              target="_blank"
              rel="noreferrer"
              className={`rounded-xl border p-4 flex items-start gap-3 hover:opacity-80 transition-opacity ${r.cls}`}
            >
              <div className="mt-0.5 shrink-0">{r.icon}</div>
              <div className="flex-1">
                <p className="font-semibold text-white text-sm">{r.label}</p>
                <p className="text-xs text-muted-foreground">{r.desc}</p>
              </div>
              <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
            </a>
          ))}
        </div>
      )}

      {discordAvailable.length > 0 && (
        <div>
          <SectionTitle>Communication Hub</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {discordAvailable.map((r) => (
              <a
                key={r.key}
                href={settings![r.key]}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl border border-[#5865F2]/30 bg-[#5865F2]/10 hover:bg-[#5865F2]/20 p-4 flex items-start gap-3 transition-colors"
              >
                <FaDiscord className="w-5 h-5 text-[#5865F2] mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="font-semibold text-white text-sm">{r.label}</p>
                  <p className="text-xs text-muted-foreground">{r.desc}</p>
                </div>
                <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Navigation ─────────────────────────────────────────────────────────────────

const NAV: { id: Section; label: string; Icon: React.ElementType }[] = [
  { id: "overview",    label: "Overview",    Icon: LayoutDashboard },
  { id: "profile",     label: "Profile",     Icon: User            },
  { id: "actions",     label: "Actions",     Icon: Zap             },
  { id: "recognition", label: "Recognition", Icon: Trophy          },
  { id: "resources",   label: "Resources",   Icon: BookOpen        },
];

// ── Main ───────────────────────────────────────────────────────────────────────

function DashboardContent({ staff }: { staff: PortalSession }) {
  const [section, setSection] = useState<Section>("overview");
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  const logout = usePortalLogout();
  const { data: settings } = useGetSettings();
  const settingsMap = settings as Record<string, string> | undefined;
  const initials = staff.name.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSettled: () => {
        queryClient.removeQueries({ queryKey: getPortalMeQueryKey() });
        navigate("/portal");
      },
    });
  };

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      {/* Top header */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-background/80 backdrop-blur-md shrink-0">
        <div className="h-14 flex items-center justify-between px-4 max-w-screen-xl mx-auto">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            <span className="font-bold text-sm text-white tracking-tight">Staff Portal</span>
            <span className="hidden sm:inline-flex items-center ml-1 rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary uppercase tracking-widest">
              Authenticated
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Avatar className="w-7 h-7 border border-white/10">
              <AvatarImage src={staff.avatarUrl || undefined} />
              <AvatarFallback className="bg-primary/20 text-primary text-xs font-bold">{initials}</AvatarFallback>
            </Avatar>
            <span className="hidden sm:block text-sm font-medium text-white truncate max-w-[120px]">{staff.name}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={logout.isPending}
              className="border-white/10 text-muted-foreground hover:text-white text-xs h-7 px-2"
            >
              <LogOut className="w-3.5 h-3.5 mr-1" />Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 min-h-0 max-w-screen-xl mx-auto w-full">
        {/* Sidebar — desktop only */}
        <aside className="hidden md:flex flex-col w-52 shrink-0 border-r border-white/10 py-5 px-3 gap-1">
          <div className="px-2 pb-4 mb-2 border-b border-white/10">
            <p className="text-sm font-bold text-white truncate">{staff.name}</p>
            <p className="text-xs text-primary truncate">{staff.role}</p>
          </div>
          {NAV.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setSection(id)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left w-full ${
                section === id
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </button>
          ))}
          <div className="mt-auto pt-4 border-t border-white/10 px-2">
            <a href="/" className="text-xs text-muted-foreground hover:text-white transition-colors flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />View Directory
            </a>
          </div>
        </aside>

        {/* Content */}
        <main className="flex-1 overflow-auto p-4 md:p-8 pb-24 md:pb-8">
          {section === "overview"    && <OverviewSection    staff={staff} />}
          {section === "profile"     && <ProfileSection     staff={staff} />}
          {section === "actions"     && <ActionsSection     staff={staff} settings={settingsMap} />}
          {section === "recognition" && <RecognitionSection staff={staff} />}
          {section === "resources"   && <ResourcesSection   settings={settingsMap} />}
        </main>
      </div>

      {/* Mobile bottom tab bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t border-white/10 bg-background/95 backdrop-blur-md z-50 flex items-center justify-around px-1 py-1">
        {NAV.map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setSection(id)}
            className={`flex flex-col items-center gap-0.5 px-2 py-2 rounded-lg transition-colors flex-1 ${
              section === id ? "text-primary" : "text-muted-foreground"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[9px] font-semibold">{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function PortalDashboard() {
  const { data: staff, isLoading, isError } = usePortalMe({
    query: { queryKey: getPortalMeQueryKey(), retry: false },
  });
  const [, navigate] = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-background">
        <div className="space-y-4 w-full max-w-sm px-4">
          <Skeleton className="h-14 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !staff) {
    navigate("/portal");
    return null;
  }

  return <DashboardContent staff={staff} />;
}
