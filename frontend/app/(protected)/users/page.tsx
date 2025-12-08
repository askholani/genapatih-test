"use client";

import { useFetch } from "@/hooks/use-fetch";
import { ProtectedBreadcrumb } from "../_components/breadcrum";
import { createColumns } from "./_components/columns";
import { DataTable } from "./_components/data-table";
import { api } from "@/lib/api";
import { User } from "@/types/api";
import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import useDebounce from "@/hooks/use-debounce";

export default function UsersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = React.useState(searchParams.get("search") || "");
  const debouncedSearch = useDebounce(search, 250);
  const [limit, setLimit] = React.useState(
    Number(searchParams.get("limit")) || 10
  );
  const [page, setPage] = React.useState(Number(searchParams.get("page")) || 1);

  React.useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (limit !== 20) params.set("limit", limit.toString());
    if (page !== 1) params.set("page", page.toString());

    const queryString = params.toString();
    const newUrl = queryString ? `/users?${queryString}` : "/users";
    router.push(newUrl, { scroll: false });
  }, [debouncedSearch, limit, page, router]);

  const endpoint = React.useCallback(
    () =>
      api.get<User>(
        `/users?search=${debouncedSearch}&limit=${limit}&page=${page}`
      ),
    [debouncedSearch, limit, page]
  );

  const {
    formattedData: users,
    isLoading,
    pagination,
    refetch,
  } = useFetch<
    User,
    {
      no: number;
      id: string;
      email: string;
      name: string;
      phone: string;
      address: string;
      birthDate: Date;
      createdAt: Date;
      updatedAt: Date;
      role: string;
      isActive: boolean;
    }[]
  >({
    endpoint,
    dependencyArray: [endpoint],
    formatData: React.useCallback((data: User[] | User | null) => {
      if (!data) return [];
      const array = Array.isArray(data) ? data : [data];
      return array.map((item, index) => ({ ...item, no: index + 1 }));
    }, []),
  });

  const columns = React.useMemo(
    () => createColumns(refetch, router),
    [refetch, router]
  );

  const handleLimitChange = React.useCallback((newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  }, []);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <div className="px-8 mt-4 grid grid-cols-12">
      <div className="flex flex-col space-y-4 py-2 col-span-12">
        <ProtectedBreadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "User", href: "/users" },
          ]}
        />

        <DataTable
          onLimitChange={handleLimitChange}
          limit={limit}
          onPageChange={setPage}
          page={page}
          isLoading={isLoading}
          onSearchChange={handleSearchChange}
          search={search}
          columns={columns}
          data={users || []}
          pagination={pagination}
        />
      </div>
    </div>
  );
}
