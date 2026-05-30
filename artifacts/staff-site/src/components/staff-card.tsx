import React from "react";
import { Link } from "wouter";
import { StaffMember } from "@workspace/api-client-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SocialLinks } from "./social-links";
import { ShieldAlert } from "lucide-react";

interface StaffCardProps {
  staff: StaffMember;
}

export function StaffCard({ staff }: StaffCardProps) {
  const initials = staff.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <Link href={`/staff/${staff.id}`} className="block group h-full">
      <Card className="h-full bg-card/50 hover:bg-card/80 border-white/5 hover:border-primary/50 transition-all duration-300 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-100 transition-opacity" />
        <CardHeader className="pb-4 flex flex-row items-start gap-4">
          <Avatar className="w-16 h-16 border-2 border-white/10 group-hover:border-primary/50 transition-colors">
            <AvatarImage src={staff.avatarUrl || undefined} alt={staff.name} />
            <AvatarFallback className="bg-primary/20 text-primary font-bold text-xl">{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-col flex justify-center pt-1">
            <h3 className="font-bold text-xl leading-none text-white group-hover:text-primary transition-colors">{staff.name}</h3>
            <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-muted-foreground w-fit">
              <ShieldAlert className="w-3 h-3 text-primary" />
              {staff.role}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {staff.bio && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {staff.bio}
            </p>
          )}
          
          <div className="pt-2 border-t border-white/5" onClick={(e) => e.preventDefault()}>
            <SocialLinks staff={staff} size="sm" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
