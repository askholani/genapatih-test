"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold text-red-600">403</h1>
        <h2 className="text-2xl font-semibold">Unauthorized Access</h2>
        <p className="text-muted-foreground max-w-md">
          You don&apos;t have permission to access this page. Please contact
          your administrator if you believe this is an error.
        </p>
      </div>
      <div className="flex gap-2">
        <Button onClick={() => router.push("/profile")} variant="outline">
          Go Back
        </Button>
      </div>
    </div>
  );
}
