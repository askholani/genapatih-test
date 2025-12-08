"use client";

import React from "react";
import { useFetch } from "@/hooks/use-fetch";
import { api } from "@/lib/api";
import { User } from "@/types/api";
import { useParams, useRouter } from "next/navigation";
import { ProtectedBreadcrumb } from "../../_components/breadcrum";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  User as UserIcon,
  Mail,
  Phone,
  Calendar,
  MapPin,
  CheckCircle,
  XCircle,
  Clock,
  Edit,
} from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { SelectRole } from "../_components/select-role";
import { useMutate } from "@/hooks/use-mutate";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { mutate, isLoading: isMutating } = useMutate();
  console.log("isMutating:", isMutating);
  const userId = params.id as string;
  const [role, setRole] = React.useState<string | undefined>(undefined);

  const endpoint = React.useCallback(
    () => api.get<User>(`/users/${userId}`),
    [userId]
  );

  const { dataSingle: user, isLoading } = useFetch({
    endpoint,
    dependencyArray: [userId],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 mt-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-lg">User not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const onSubmitRoleChange = async () => {
    try {
      await mutate(
        () =>
          api.put<User>(`/users/${userId}/role`, {
            role: role,
          }),
        {
          onSuccess: () => {
            router.refresh();
          },
        }
      );
    } catch (error) {
      console.error("Failed to update role:", error);
    }
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      {/* Breadcrumb */}
      <div className="mb-4 sm:mb-6">
        <ProtectedBreadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Users", href: "/users" },
          ]}
        />
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-4 mb-6 sm:mb-8">
        <Button
          variant="outline"
          onClick={() => router.back()}
          size="sm"
          className="w-full sm:w-auto"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Personal Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information Card */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg sm:text-xl">
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span>Email</span>
                  </div>
                  <p className="text-sm sm:text-base font-medium break-all">
                    {user.email}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    <span>Phone</span>
                  </div>
                  <p className="text-sm sm:text-base font-medium">
                    {user.phone || "-"}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Birth Date</span>
                  </div>
                  <p className="text-sm sm:text-base font-medium">
                    {user.birthDate
                      ? new Date(user.birthDate).toLocaleDateString()
                      : "-"}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>Status</span>
                  </div>
                  <div>
                    {user.isActive ? (
                      <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Active
                      </Badge>
                    ) : (
                      <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
                        <XCircle className="mr-1 h-3 w-3" />
                        Inactive
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Address */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>Address</span>
                </div>
                <p className="text-sm sm:text-base">{user.address || "-"}</p>
              </div>
            </CardContent>
          </Card>

          {/* Account Information Card */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg sm:text-xl">
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>Created At</span>
                  </div>
                  <p className="text-sm sm:text-base">
                    {new Date(user.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Edit className="h-4 w-4" />
                    <span>Updated At</span>
                  </div>
                  <p className="text-sm sm:text-base">
                    {new Date(user.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Role Management */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg sm:text-xl">
                Role Management
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="text-sm font-medium">Current Role</div>
                <Badge
                  variant="outline"
                  className="text-lg px-4 py-2 capitalize"
                >
                  {role || user.role}
                </Badge>
              </div>

              <div className="space-y-3">
                <div className="text-sm font-medium">Update Role</div>
                <SelectRole value={role || user.role} onValueChange={setRole} />
                <p className="text-xs text-muted-foreground">
                  Select a new role for this user
                </p>
              </div>

              <Button
                onClick={onSubmitRoleChange}
                disabled={isMutating}
                className="w-full"
              >
                {isMutating ? (
                  <>
                    <Spinner className="mr-2 h-4 w-4" />
                    Updating Role...
                  </>
                ) : (
                  "Update"
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
