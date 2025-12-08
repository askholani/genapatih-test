"use client";

import * as React from "react";
import { MessageCircleCode, Users } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { NavMain } from "./nav-main";
import { TeamSwitcher } from "./team-switcher";

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  teams: [
    {
      name: "Acme Inc",
      fulllogo: "/images/full-logo-navbar.webp",
      logo: "/images/logo-navbar.webp",
      plan: "Enterprise",
    },
  ],
  navMain: [
    {
      role: "admin",
      title: "User",
      url: "/users",
      icon: Users,
    },
    {
      title: "Talking",
      url: "/talking",
      icon: MessageCircleCode,
    },
  ],
};

export function ProtectedSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
