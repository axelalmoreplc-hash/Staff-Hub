import React from "react";
import { Link } from "wouter";
import { useGetSettings } from "@workspace/api-client-react";
import { Users, Shield, ShieldCheck, LogIn } from "lucide-react";
import { FaDiscord } from "react-icons/fa";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { data: settings } = useGetSettings();
  const siteName   = settings?.site_name ?? "Macco's Restaurant";
  const discordUrl = settings?.discord_invite_url ?? "#";

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
              <Shield className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-base tracking-tight bg-gradient-to-br from-white to-white/70 bg-clip-text text-transparent">
              {siteName}
            </span>
          </Link>

          <nav className="flex items-center gap-4">
            <a
              href={discordUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-[#5865F2] hover:text-[#5865F2]/80 transition-colors"
            >
              <FaDiscord className="w-4 h-4" />
              Discord
            </a>
            <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">Directory</span>
            </Link>
            <Link href="/admin" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
            <Link href="/portal" className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors flex items-center gap-1.5 border border-primary/30 rounded-full px-3 py-1 bg-primary/10 hover:bg-primary/20">
              <LogIn className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Staff Portal</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>

      <footer className="border-t border-white/10 py-8 mt-auto">
        <div className="container mx-auto px-4 text-center space-y-2">
          <p className="text-sm font-semibold text-white">{siteName}</p>
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} {siteName}. All rights reserved. · A Roblox Community
          </p>
        </div>
      </footer>
    </div>
  );
}
