"use client";

import AuthLayer from "@/components/AuthLayer";

export default function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <AuthLayer />
      {children}
    </>
  );
}
