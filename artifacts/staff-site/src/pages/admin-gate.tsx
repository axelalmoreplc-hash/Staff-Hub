import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearch } from "wouter";
import Admin from "./admin";
import { Button } from "@/components/ui/button";
import { FaDiscord } from "react-icons/fa";
import { Shield, ShieldAlert, ShieldX, LogOut, Loader2 } from "lucide-react";

type AdminSession = { id: string; username: string; avatar: string | null };

const ERROR_MESSAGES: Record<string, string> = {
  discord_denied: "You cancelled the Discord login.",
  invalid_state: "OAuth state mismatch. Please try again.",
  not_configured: "Discord admin access is not yet configured. Set the required environment variables.",
  token_exchange_failed: "Could not exchange Discord code. Please try again.",
  user_fetch_failed: "Could not fetch your Discord profile. Please try again.",
  not_in_server: "You must be a member of the Macco's Restaurant Discord server to access the admin panel.",
  insufficient_permissions: "Your Discord roles don't grant you admin access. Contact the server owner.",
};

async function fetchAdminSession(): Promise<AdminSession | null> {
  const res = await fetch("/api/auth/admin/me");
  if (res.status === 401) return null;
  if (!res.ok) throw new Error("Failed to check session");
  return res.json();
}

async function logout(): Promise<void> {
  await fetch("/api/auth/admin/logout", { method: "POST" });
}

function DiscordLoginPage({ errorKey }: { errorKey?: string }) {
  const errorMsg = errorKey ? ERROR_MESSAGES[errorKey] : null;

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 px-4">
      <div className="w-16 h-16 rounded-2xl bg-[#5865F2]/20 border border-[#5865F2]/30 flex items-center justify-center">
        <Shield className="w-8 h-8 text-[#5865F2]" />
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl font-extrabold text-white">Admin Access Required</h1>
        <p className="text-sm text-muted-foreground max-w-sm">
          This area is restricted to authorized staff only. Sign in with Discord to verify your server role.
        </p>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive max-w-sm text-left">
          <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <Button
        asChild
        size="lg"
        className="bg-[#5865F2] hover:bg-[#5865F2]/90 text-white gap-2 shadow-lg shadow-[#5865F2]/30 font-bold"
      >
        <a href="/api/auth/discord">
          <FaDiscord className="w-5 h-5" />
          Continue with Discord
        </a>
      </Button>

      <p className="text-xs text-muted-foreground/50">
        You must be a member of the Macco's Restaurant Discord server with the appropriate role.
      </p>
    </div>
  );
}

function AccessDeniedPage({ onLogout }: { onLogout: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 px-4">
      <div className="w-16 h-16 rounded-2xl bg-destructive/10 border border-destructive/30 flex items-center justify-center">
        <ShieldX className="w-8 h-8 text-destructive" />
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl font-extrabold text-white">Access Denied</h1>
        <p className="text-sm text-muted-foreground max-w-sm">
          Your Discord account doesn't have a role with admin access. Contact the server owner if you believe this is a mistake.
        </p>
      </div>
      <Button variant="outline" onClick={onLogout} className="border-white/10 gap-2">
        <LogOut className="w-4 h-4" /> Sign Out
      </Button>
    </div>
  );
}

export default function AdminGate() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const errorKey = params.get("error") ?? undefined;

  const queryClient = useQueryClient();
  const { data: session, isLoading } = useQuery({
    queryKey: ["admin-session"],
    queryFn: fetchAdminSession,
    retry: false,
    staleTime: 60_000,
  });

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.setQueryData(["admin-session"], null);
      window.history.replaceState({}, "", "/admin");
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session) {
    return <DiscordLoginPage errorKey={errorKey} />;
  }

  return (
    <div className="space-y-0">
      {/* Admin session bar */}
      <div className="flex items-center justify-between mb-6 rounded-xl border border-[#5865F2]/20 bg-[#5865F2]/10 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          {session.avatar ? (
            <img src={session.avatar} alt={session.username} className="w-7 h-7 rounded-full border border-white/10" />
          ) : (
            <div className="w-7 h-7 rounded-full bg-[#5865F2]/30 flex items-center justify-center">
              <FaDiscord className="w-3.5 h-3.5 text-[#5865F2]" />
            </div>
          )}
          <div className="flex items-center gap-1.5 text-sm">
            <span className="text-muted-foreground">Signed in as</span>
            <span className="font-semibold text-white">{session.username}</span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#5865F2] bg-[#5865F2]/20 border border-[#5865F2]/30 px-1.5 py-0.5 rounded-full">Admin</span>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => logoutMutation.mutate()}
          className="text-muted-foreground hover:text-white gap-1.5 h-7 text-xs"
        >
          <LogOut className="w-3 h-3" /> Sign Out
        </Button>
      </div>
      <Admin />
    </div>
  );
}
