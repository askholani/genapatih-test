"use client";

import { SidebarProvider } from "@/components/ui/sidebar";
import { ProtectedSidebar } from "./_components/sidebar";
import { useAuth } from "@/contexts/auth-context";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { Processing } from "@/components/loading";
import { ADMIN_ROUTE } from "./constant";

export default function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const defaultOpen = true;
  const { user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isAuthorized = useMemo(() => {
    if (!user) {
      return true;
    }

    const matchedRoute = Object.keys(ADMIN_ROUTE).find((route) =>
      pathname.startsWith(route)
    );

    if (matchedRoute) {
      const config = ADMIN_ROUTE[matchedRoute];

      if (config.roles && config.roles.length > 0) {
        const normalizedUserRole = user.role?.toLowerCase();
        const normalizedRequiredRoles = config.roles.map((role) =>
          role.toLowerCase()
        );
        return normalizedRequiredRoles.includes(normalizedUserRole);
      }
    }

    return true;
  }, [pathname, user]);

  useEffect(() => {
    if (!isAuthorized) {
      router.push("/unauthorized");
    }
  }, [isAuthorized, router]);

  if (!user) {
    return <Processing />;
  }

  if (!isAuthorized) {
    return <Processing />;
  }

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <ProtectedSidebar />
      <main className="w-full">{children}</main>
    </SidebarProvider>
  );
}
