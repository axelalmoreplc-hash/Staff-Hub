import React from "react";
import { Link } from "wouter";
import {
  useListStaff,
  useGetStaffStats,
  useListAnnouncements,
  useGetSettings,
} from "@workspace/api-client-react";
import { StaffCard } from "@/components/staff-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Users, Shield, Megaphone, Briefcase, Star, ChevronRight,
  Pin, Bell, Zap, CalendarClock, ExternalLink,
} from "lucide-react";
import { FaDiscord } from "react-icons/fa";
import { SiRoblox } from "react-icons/si";

const TYPE_META: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  announcement: { label: "Announcement", icon: <Megaphone className="w-3.5 h-3.5" />, color: "text-primary border-primary/30 bg-primary/10" },
  update:        { label: "Update",       icon: <Zap className="w-3.5 h-3.5" />,       color: "text-yellow-400 border-yellow-400/30 bg-yellow-400/10" },
  hiring:        { label: "Hiring",       icon: <Briefcase className="w-3.5 h-3.5" />, color: "text-green-400 border-green-400/30 bg-green-400/10" },
  event:         { label: "Event",        icon: <CalendarClock className="w-3.5 h-3.5" />, color: "text-pink-400 border-pink-400/30 bg-pink-400/10" },
};

export default function Home() {
  const { data: staff, isLoading: staffLoading } = useListStaff();
  const { data: stats } = useGetStaffStats();
  const { data: announcements, isLoading: annLoading } = useListAnnouncements();
  const { data: settings } = useGetSettings();

  const siteName      = settings?.site_name ?? "Macco's Restaurant";
  const tagline       = settings?.tagline ?? "The #1 Roblox Restaurant Experience";
  const description   = settings?.description ?? "Welcome to our community.";
  const discordUrl    = settings?.discord_invite_url ?? "#";
  const robloxUrl     = settings?.roblox_group_url ?? "#";
  const hiringOpen    = settings?.hiring_open === "true";
  const hiringDesc    = settings?.hiring_description ?? "We're looking for passionate people to join our team.";

  const spotlight     = staff?.find((m) => m.isSpotlight);
  const leadership    = staff?.filter((m) => !m.isSpotlight).slice(0, 3) ?? [];

  return (
    <div className="space-y-20">

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative pt-10 pb-4 text-center space-y-6 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -top-20 flex items-start justify-center">
          <div className="w-[700px] h-[400px] rounded-full bg-primary/15 blur-3xl" />
        </div>
        <div className="relative space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
            <Shield className="w-3.5 h-3.5" />
            Official Community Site
          </div>
          <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight bg-gradient-to-br from-white via-white/90 to-white/40 bg-clip-text text-transparent leading-tight">
            {siteName}
          </h1>
          <p className="mx-auto max-w-xl text-lg font-medium text-primary/80">{tagline}</p>
          <p className="mx-auto max-w-2xl text-base text-muted-foreground leading-relaxed">
            {description}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button asChild size="lg" className="bg-[#5865F2] hover:bg-[#5865F2]/90 text-white gap-2 shadow-lg shadow-[#5865F2]/30">
              <a href={discordUrl} target="_blank" rel="noreferrer">
                <FaDiscord className="w-5 h-5" />
                Join Our Discord
                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/10 text-white gap-2 hover:bg-white/5">
              <a href={robloxUrl} target="_blank" rel="noreferrer">
                <SiRoblox className="w-4 h-4" />
                Roblox Group
                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* ── STATS ────────────────────────────────────────────────────────── */}
      {stats && (
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="col-span-2 sm:col-span-1 flex flex-col items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 px-6 py-6">
            <span className="text-4xl font-extrabold text-primary">{stats.total}</span>
            <span className="mt-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Staff Members</span>
          </div>
          {stats.roleBreakdown.slice(0, 3).map((r) => (
            <div key={r.role} className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-card/40 px-4 py-6">
              <span className="text-3xl font-extrabold text-white">{r.count}</span>
              <span className="mt-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground text-center">{r.role}</span>
            </div>
          ))}
        </section>
      )}

      {/* ── SPOTLIGHT ────────────────────────────────────────────────────── */}
      {spotlight && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-yellow-400" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-yellow-400">Employee of the Week</h2>
          </div>
          <Link href={`/staff/${spotlight.id}`}>
            <div className="group relative rounded-2xl border border-yellow-400/20 bg-gradient-to-br from-yellow-400/10 via-card/50 to-card/30 p-6 sm:p-8 overflow-hidden cursor-pointer hover:border-yellow-400/40 transition-all duration-300">
              <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-yellow-400/5 blur-3xl pointer-events-none" />
              <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-6">
                <div className="relative shrink-0">
                  {spotlight.avatarUrl ? (
                    <img
                      src={spotlight.avatarUrl}
                      alt={spotlight.name}
                      className="w-20 h-20 rounded-full border-4 border-yellow-400/40 object-cover shadow-xl"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full border-4 border-yellow-400/40 bg-yellow-400/20 flex items-center justify-center text-yellow-400 text-2xl font-bold">
                      {spotlight.name.split(" ").map((n) => n[0]).join("").substring(0, 2)}
                    </div>
                  )}
                  <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-yellow-400 flex items-center justify-center shadow-lg">
                    <Star className="w-3.5 h-3.5 text-black fill-black" />
                  </div>
                </div>
                <div className="space-y-1 flex-1">
                  <p className="text-xs font-bold uppercase tracking-widest text-yellow-400">This Week's Spotlight</p>
                  <h3 className="text-2xl font-extrabold text-white group-hover:text-yellow-300 transition-colors">{spotlight.name}</h3>
                  <p className="text-sm font-medium text-yellow-300/70">{spotlight.role}{spotlight.department ? ` · ${spotlight.department}` : ""}</p>
                  {spotlight.bio && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{spotlight.bio}</p>}
                </div>
                <ChevronRight className="w-5 h-5 text-yellow-400/50 group-hover:text-yellow-400 transition-colors shrink-0 hidden sm:block" />
              </div>
            </div>
          </Link>
        </section>
      )}

      {/* ── ANNOUNCEMENTS ────────────────────────────────────────────────── */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-primary" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-primary">Announcements</h2>
          </div>
        </div>
        {annLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        ) : announcements && announcements.length > 0 ? (
          <div className="space-y-3">
            {announcements.slice(0, 5).map((ann) => {
              const meta = TYPE_META[ann.type] ?? TYPE_META.announcement;
              return (
                <div
                  key={ann.id}
                  className={`rounded-xl border bg-card/40 p-5 space-y-2 transition-colors hover:bg-card/60 ${ann.pinned ? "border-primary/20" : "border-white/10"}`}
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    {ann.pinned && (
                      <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-primary">
                        <Pin className="w-3 h-3" /> Pinned
                      </span>
                    )}
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.color}`}>
                      {meta.icon} {meta.label}
                    </span>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {new Date(ann.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                  </div>
                  <h3 className="font-bold text-white">{ann.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{ann.content}</p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-white/10 py-10 text-center text-sm text-muted-foreground">
            No announcements yet. Check back soon!
          </div>
        )}
      </section>

      {/* ── NOW HIRING ───────────────────────────────────────────────────── */}
      {hiringOpen && (
        <section>
          <div className="relative rounded-2xl border border-green-400/20 bg-gradient-to-br from-green-400/10 via-card/50 to-card/30 p-8 overflow-hidden text-center space-y-4">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-green-400/5 to-transparent" />
            <div className="relative space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-green-400/30 bg-green-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-green-400">
                <Briefcase className="w-3.5 h-3.5" />
                Now Hiring
              </div>
              <h2 className="text-2xl font-extrabold text-white">Join Our Team at {siteName}</h2>
              <p className="mx-auto max-w-lg text-sm text-muted-foreground leading-relaxed">{hiringDesc}</p>
              <div className="pt-2">
                <Button asChild size="lg" className="bg-green-500 hover:bg-green-400 text-black font-bold gap-2">
                  <a href={discordUrl} target="_blank" rel="noreferrer">
                    <FaDiscord className="w-4 h-4" />
                    Apply via Discord
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── STAFF DIRECTORY ──────────────────────────────────────────────── */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-primary">Our Team</h2>
          </div>
          {staff && staff.length > 6 && (
            <Link href="/staff" className="text-xs text-muted-foreground hover:text-white transition-colors flex items-center gap-1">
              View All <ChevronRight className="w-3 h-3" />
            </Link>
          )}
        </div>
        {staffLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-52 rounded-xl" />)}
          </div>
        ) : staff && staff.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {staff.map((member) => <StaffCard key={member.id} staff={member} />)}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 py-24 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Users className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold text-white">No staff yet</h3>
            <p className="text-sm text-muted-foreground">Check back soon for team updates.</p>
          </div>
        )}
      </section>

      {/* ── DISCORD CTA ──────────────────────────────────────────────────── */}
      <section className="rounded-2xl border border-[#5865F2]/20 bg-gradient-to-br from-[#5865F2]/15 via-card/40 to-card/20 p-10 text-center space-y-5">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#5865F2]/20 border border-[#5865F2]/30">
          <FaDiscord className="w-7 h-7 text-[#5865F2]" />
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-white">Join the {siteName} Community!</h2>
          <p className="mt-2 max-w-lg mx-auto text-sm text-muted-foreground leading-relaxed">
            Meet new friends, participate in events, earn exclusive rewards, and stay updated on all the latest restaurant developments.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg" className="bg-[#5865F2] hover:bg-[#5865F2]/90 text-white gap-2 shadow-lg shadow-[#5865F2]/30 font-bold">
            <a href={discordUrl} target="_blank" rel="noreferrer">
              <FaDiscord className="w-5 h-5" />
              Join Our Discord Server
            </a>
          </Button>
        </div>
        <p className="text-xs text-muted-foreground/60">
          Exclusive giveaways · Special roles · Sneak peeks · Community events
        </p>
      </section>

    </div>
  );
}
