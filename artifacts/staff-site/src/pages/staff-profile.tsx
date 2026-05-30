import React from "react";
import { useParams, Link } from "wouter";
import { useGetStaff, getGetStaffQueryKey } from "@workspace/api-client-react";
import { SocialLinks } from "@/components/social-links";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ShieldAlert, Calendar } from "lucide-react";

export default function StaffProfile() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id ?? "0", 10);

  const { data: member, isLoading, isError } = useGetStaff(id, {
    query: { enabled: !!id, queryKey: getGetStaffQueryKey(id) },
  });

  const initials = member?.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase() ?? "??";

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 pt-6">
        <Skeleton className="h-10 w-32" />
        <div className="flex items-center gap-6">
          <Skeleton className="w-28 h-28 rounded-full" />
          <div className="space-y-3">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-5 w-32" />
          </div>
        </div>
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !member) {
    return (
      <div className="flex flex-col items-center gap-4 py-24 text-center">
        <ShieldAlert className="w-12 h-12 text-destructive" />
        <h2 className="text-xl font-semibold">Staff member not found</h2>
        <Button asChild variant="outline">
          <Link href="/">Back to Directory</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pt-6 space-y-10">
      <Button variant="ghost" size="sm" asChild className="text-muted-foreground hover:text-white -ml-2">
        <Link href="/">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Directory
        </Link>
      </Button>

      {/* Profile header */}
      <div className="relative rounded-2xl border border-white/10 bg-card/50 p-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent pointer-events-none" />
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <Avatar className="w-24 h-24 border-4 border-primary/30 shadow-2xl shadow-primary/20">
            <AvatarImage src={member.avatarUrl || undefined} alt={member.name} />
            <AvatarFallback className="bg-primary/20 text-primary font-bold text-3xl">{initials}</AvatarFallback>
          </Avatar>
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-white">{member.name}</h1>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-sm font-medium text-primary">
              <ShieldAlert className="w-3.5 h-3.5" />
              {member.role}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground pt-1">
              <Calendar className="w-3.5 h-3.5" />
              Joined {new Date(member.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long" })}
            </div>
          </div>
        </div>
      </div>

      {/* Bio */}
      {member.bio && (
        <div className="rounded-xl border border-white/10 bg-card/40 p-6">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">About</h2>
          <p className="text-base text-white/80 leading-relaxed">{member.bio}</p>
        </div>
      )}

      {/* Social links */}
      {(member.discordUrl || member.discordUsername || member.robloxUrl || member.robloxUsername ||
        member.twitterUrl || member.youtubeUrl || member.twitchUrl || member.githubUrl || member.websiteUrl) && (
        <div className="rounded-xl border border-white/10 bg-card/40 p-6">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">Connect</h2>
          <SocialLinks staff={member} size="lg" />
        </div>
      )}
    </div>
  );
}
