import React from "react";
import { FaDiscord, FaTwitter, FaYoutube, FaTwitch, FaGithub } from "react-icons/fa";
import { SiRoblox } from "react-icons/si";
import { Link as LinkIcon, Copy, Check } from "lucide-react";
import { StaffMember } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface SocialLinksProps {
  staff: StaffMember;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function SocialLinks({ staff, size = "md", className = "" }: SocialLinksProps) {
  const { toast } = useToast();
  const [copiedDiscord, setCopiedDiscord] = React.useState(false);

  const iconClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  };

  const btnClasses = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-12 w-12",
  };

  const copyDiscord = (username: string) => {
    navigator.clipboard.writeText(username);
    setCopiedDiscord(true);
    toast({
      title: "Copied to clipboard",
      description: `Discord username ${username} copied.`,
    });
    setTimeout(() => setCopiedDiscord(false), 2000);
  };

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {(staff.discordUrl || staff.discordUsername) && (
        <Tooltip>
          <TooltipTrigger asChild>
            {staff.discordUrl ? (
              <Button variant="outline" size="icon" className={`rounded-full bg-[#5865F2]/10 text-[#5865F2] hover:bg-[#5865F2] hover:text-white border-[#5865F2]/20 ${btnClasses[size]}`} asChild>
                <a href={staff.discordUrl} target="_blank" rel="noreferrer" data-testid={`link-discord-${staff.id}`}>
                  <FaDiscord className={iconClasses[size]} />
                </a>
              </Button>
            ) : (
              <Button 
                variant="outline" 
                size="icon" 
                className={`rounded-full bg-[#5865F2]/10 text-[#5865F2] hover:bg-[#5865F2] hover:text-white border-[#5865F2]/20 ${btnClasses[size]}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  copyDiscord(staff.discordUsername!);
                }}
                data-testid={`btn-copy-discord-${staff.id}`}
              >
                {copiedDiscord ? <Check className={iconClasses[size]} /> : <FaDiscord className={iconClasses[size]} />}
              </Button>
            )}
          </TooltipTrigger>
          <TooltipContent>
            <p>{staff.discordUsername || 'Discord'}</p>
          </TooltipContent>
        </Tooltip>
      )}

      {(staff.robloxUrl || staff.robloxUsername) && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" className={`rounded-full bg-white/5 text-white hover:bg-white hover:text-black border-white/10 ${btnClasses[size]}`} asChild>
              <a 
                href={staff.robloxUrl || `https://www.roblox.com/users/search?keyword=${encodeURIComponent(staff.robloxUsername!)}`} 
                target="_blank" 
                rel="noreferrer"
                data-testid={`link-roblox-${staff.id}`}
              >
                <SiRoblox className={iconClasses[size]} />
              </a>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>{staff.robloxUsername || 'Roblox'}</p>
          </TooltipContent>
        </Tooltip>
      )}

      {staff.twitterUrl && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" className={`rounded-full bg-[#1DA1F2]/10 text-[#1DA1F2] hover:bg-[#1DA1F2] hover:text-white border-[#1DA1F2]/20 ${btnClasses[size]}`} asChild>
              <a href={staff.twitterUrl} target="_blank" rel="noreferrer" data-testid={`link-twitter-${staff.id}`}>
                <FaTwitter className={iconClasses[size]} />
              </a>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Twitter / X</p>
          </TooltipContent>
        </Tooltip>
      )}

      {staff.youtubeUrl && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" className={`rounded-full bg-[#FF0000]/10 text-[#FF0000] hover:bg-[#FF0000] hover:text-white border-[#FF0000]/20 ${btnClasses[size]}`} asChild>
              <a href={staff.youtubeUrl} target="_blank" rel="noreferrer" data-testid={`link-youtube-${staff.id}`}>
                <FaYoutube className={iconClasses[size]} />
              </a>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>YouTube</p>
          </TooltipContent>
        </Tooltip>
      )}

      {staff.twitchUrl && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" className={`rounded-full bg-[#9146FF]/10 text-[#9146FF] hover:bg-[#9146FF] hover:text-white border-[#9146FF]/20 ${btnClasses[size]}`} asChild>
              <a href={staff.twitchUrl} target="_blank" rel="noreferrer" data-testid={`link-twitch-${staff.id}`}>
                <FaTwitch className={iconClasses[size]} />
              </a>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Twitch</p>
          </TooltipContent>
        </Tooltip>
      )}

      {staff.githubUrl && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" className={`rounded-full bg-white/5 text-white hover:bg-white hover:text-black border-white/10 ${btnClasses[size]}`} asChild>
              <a href={staff.githubUrl} target="_blank" rel="noreferrer" data-testid={`link-github-${staff.id}`}>
                <FaGithub className={iconClasses[size]} />
              </a>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>GitHub</p>
          </TooltipContent>
        </Tooltip>
      )}

      {staff.websiteUrl && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" className={`rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-white border-primary/20 ${btnClasses[size]}`} asChild>
              <a href={staff.websiteUrl} target="_blank" rel="noreferrer" data-testid={`link-website-${staff.id}`}>
                <LinkIcon className={iconClasses[size]} />
              </a>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Website</p>
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
