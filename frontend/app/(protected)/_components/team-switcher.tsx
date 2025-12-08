"use client";

import * as React from "react";
import { LogOut, UserCogIcon } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import Image from "next/image";
import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";

export function TeamSwitcher({
  teams,
}: {
  teams: {
    name: string;
    logo: React.ElementType | string;
    fulllogo: React.ElementType | string;
    plan: string;
  }[];
}) {
  const { logout } = useAuth();
  const router = useRouter();

  const { isMobile, state } = useSidebar();
  const activeTeam = teams[0];

  if (!activeTeam) {
    return null;
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              {typeof activeTeam.fulllogo === "string" &&
              typeof activeTeam.logo === "string" ? (
                <Image
                  width={200}
                  height={200}
                  src={
                    state === "expanded" ? activeTeam.fulllogo : activeTeam.logo
                  }
                  alt={activeTeam.name}
                />
              ) : state === "expanded" ? (
                <activeTeam.fulllogo className="size-4" />
              ) : (
                <activeTeam.logo className="size-4" />
              )}
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            align="start"
            side={isMobile ? "bottom" : "right"}
            sideOffset={4}
          >
            <DropdownMenuItem onClick={() => router.push("/profile")}>
              <UserCogIcon />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => logout()}>
              <LogOut />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
