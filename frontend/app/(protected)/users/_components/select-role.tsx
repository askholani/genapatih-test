import * as React from "react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface SelectRoleProps {
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
}

export function SelectRole({
  value,
  onValueChange,
  placeholder = "Select a role",
}: SelectRoleProps) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="md:w-[180px] w-full">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Roles</SelectLabel>
          <SelectItem value="user">User</SelectItem>
          <SelectItem value="admin">Admin</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
