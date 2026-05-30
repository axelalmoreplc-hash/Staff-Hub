import React from "react";
import { useListStaff, useGetStaffStats } from "@workspace/api-client-react";
import { StaffCard } from "@/components/staff-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Shield } from "lucide-react";

function StatCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-card/40 px-6 py-4 backdrop-blur-sm">
      <span className="text-2xl font-bold text-primary">{value}</span>
      <span className="mt-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">{label}</span>
    </div>
  );
}

export default function Home() {
  const { data: staff, isLoading: staffLoading } = useListStaff();
  const { data: stats, isLoading: statsLoading } = useGetStaffStats();

  return (
    <div className="space-y-12">
      {/* Hero */}
      <div className="pt-6 pb-2 text-center space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
          <Shield className="w-3.5 h-3.5" />
          Official Team
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-br from-white via-white/90 to-white/50 bg-clip-text text-transparent">
          Meet Our Staff
        </h1>
        <p className="mx-auto max-w-xl text-base text-muted-foreground">
          The dedicated team keeping our community thriving. Click any card to view their full profile and connect on Discord, Roblox, and more.
        </p>
      </div>

      {/* Stats */}
      {!statsLoading && stats && (
        <div className="flex flex-wrap justify-center gap-4">
          <StatCard label="Total Staff" value={stats.total} />
          {stats.roleBreakdown.map((r) => (
            <StatCard key={r.role} label={r.role} value={r.count} />
          ))}
        </div>
      )}

      {/* Grid */}
      {staffLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-xl" />
          ))}
        </div>
      ) : staff && staff.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {staff.map((member) => (
            <StaffCard key={member.id} staff={member} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 py-24 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Users className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-xl font-semibold text-white">No staff yet</h2>
          <p className="text-sm text-muted-foreground">Head to the Admin panel to add your first team member.</p>
        </div>
      )}
    </div>
  );
}
