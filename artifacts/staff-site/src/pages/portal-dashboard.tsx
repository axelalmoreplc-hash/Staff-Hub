import React from "react";
import { useLocation } from "wouter";
import {
  usePortalMe,
  usePortalLogout,
  getPortalMeQueryKey,
  type PortalSession,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SocialLinks } from "@/components/social-links";
import {
  ShieldCheck,
  LogOut,
  Users,
  Building2,
  Calendar,
  Star,
  Lock,
} from "lucide-react";
import { FaDiscord } from "react-icons/fa";

function InfoCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-card/40 px-4 py-3">
      <div className="mt-0.5 text-primary">{icon}</div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-sm font-medium text-white">{value}</p>
      </div>
    </div>
  );
}

function DashboardContent({ staff }: { staff: PortalSession }) {
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  const logout = usePortalLogout();

  const initials = staff.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const hasSocials =
    staff.discordUrl || staff.discordUsername ||
    staff.robloxUrl || staff.robloxUsername ||
    staff.twitterUrl || staff.youtubeUrl ||
    staff.twitchUrl || staff.githubUrl || staff.websiteUrl;

  const handleLogout = () => {
    logout.mutate(
      undefined,
      {
        onSettled: () => {
          queryClient.removeQueries({ queryKey: getPortalMeQueryKey() });
          navigate("/portal");
        },
      }
    );
  };

  return (
    <div className="min-h-[100dvh] bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            <span className="font-bold text-sm tracking-tight text-white">Staff Portal</span>
            <span className="hidden sm:inline-flex items-center ml-2 rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary uppercase tracking-widest">
              Authenticated
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild className="text-muted-foreground hover:text-white text-xs">
              <a href="/">View Directory</a>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={logout.isPending}
              className="border-white/10 text-muted-foreground hover:text-white text-xs"
            >
              <LogOut className="w-3.5 h-3.5 mr-1.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-10 max-w-3xl space-y-8">
        {/* Profile hero */}
        <div className="relative rounded-2xl border border-white/10 bg-card/50 p-8 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-transparent pointer-events-none" />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <Avatar className="w-24 h-24 border-4 border-primary/30 shadow-2xl shadow-primary/20 shrink-0">
              <AvatarImage src={staff.avatarUrl || undefined} alt={staff.name} />
              <AvatarFallback className="bg-primary/20 text-primary font-bold text-3xl">{initials}</AvatarFallback>
            </Avatar>
            <div className="space-y-2">
              <h1 className="text-3xl font-extrabold tracking-tight text-white">{staff.name}</h1>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
                  <Star className="w-3.5 h-3.5" />
                  {staff.role}
                </span>
                {staff.department && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm font-medium text-white/80">
                    <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                    {staff.department}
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

        {/* Bio */}
        {staff.bio && (
          <div className="rounded-xl border border-white/10 bg-card/40 p-6">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">About Me</h2>
            <p className="text-base text-white/80 leading-relaxed">{staff.bio}</p>
          </div>
        )}

        {/* Department info */}
        {(staff.department || staff.departmentRole || staff.discordUsername) && (
          <div className="rounded-xl border border-[#5865F2]/20 bg-[#5865F2]/5 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <FaDiscord className="w-5 h-5 text-[#5865F2]" />
              <h2 className="text-sm font-bold text-white">Department Info</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {staff.department && (
                <div className="rounded-lg border border-white/10 bg-background/40 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Department</p>
                  <p className="mt-1 text-base font-bold text-white">{staff.department}</p>
                </div>
              )}
              {staff.departmentRole && (
                <div className="rounded-lg border border-white/10 bg-background/40 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Department Role</p>
                  <p className="mt-1 text-base font-bold text-white">{staff.departmentRole}</p>
                </div>
              )}
              {staff.discordUsername && (
                <div className="rounded-lg border border-white/10 bg-background/40 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Discord Tag</p>
                  <p className="mt-1 text-base font-mono text-[#5865F2] font-bold">{staff.discordUsername}</p>
                </div>
              )}
              {staff.portalUsername && (
                <div className="rounded-lg border border-white/10 bg-background/40 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Portal Username</p>
                  <p className="mt-1 text-base font-mono text-white/70 font-medium flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-muted-foreground" />
                    {staff.portalUsername}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Linked accounts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoCard icon={<Users className="w-4 h-4" />} label="Roblox" value={staff.robloxUsername} />
        </div>

        {/* Social links */}
        {hasSocials && (
          <div className="rounded-xl border border-white/10 bg-card/40 p-6">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">Your Links</h2>
            <SocialLinks staff={staff as any} size="lg" />
          </div>
        )}

        {/* Fine print */}
        <p className="text-center text-xs text-muted-foreground/50 pb-4">
          Staff Portal — authorized personnel only. Session expires after 7 days of inactivity.
          Contact Leadership to update your credentials or profile information.
        </p>
      </div>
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
      <div className="min-h-[100dvh] flex items-center justify-center">
        <div className="space-y-4 w-full max-w-sm">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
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
