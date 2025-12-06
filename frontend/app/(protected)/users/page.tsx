"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../../lib/api";

type User = {
  id?: number | string;
  name?: string;
  email?: string;
};

export default function UsersPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err: unknown) {
      console.error("Logout error", err);
    } finally {
      router.replace("/login");
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 py-10 dark:bg-black">
      <div className="mx-auto w-full max-w-3xl rounded bg-white p-6 shadow dark:bg-[#0b0b0b]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            Users
          </h2>
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/")}
              className="rounded border px-3 py-1 text-sm"
            >
              Home
            </button>
            <button
              onClick={handleLogout}
              className="rounded bg-foreground px-3 py-1 text-sm text-white"
            >
              Logout
            </button>
          </div>
        </div>

        {loading && <div className="py-6 text-center">Loading users...</div>}

        {error && (
          <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && (
          <table className="w-full table-auto">
            <thead>
              <tr className="text-left text-sm text-zinc-600">
                <th className="py-2">ID</th>
                <th className="py-2">Name</th>
                <th className="py-2">Email</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="py-6 text-center text-sm text-zinc-500"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={String(u.id)} className="border-t">
                    <td className="py-2 text-sm text-zinc-700">
                      {String(u.id)}
                    </td>
                    <td className="py-2 text-sm text-zinc-700">{u.name}</td>
                    <td className="py-2 text-sm text-zinc-700">{u.email}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
