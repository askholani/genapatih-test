"use client";

import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import React from "react";
import { BreadcrumbItemType } from "@/types/api";

export function ProtectedBreadcrumb({
  items,
}: {
  items: BreadcrumbItemType[];
}) {
  const renderItems = (nodes: BreadcrumbItemType[]) => {
    const flat: BreadcrumbItemType[] = [];

    const flatten = (list: BreadcrumbItemType[]) => {
      for (const item of list) {
        flat.push(item);
        if (item.children) flatten(item.children);
      }
    };

    flatten(nodes);
    return flat;
  };

  const flatItems = renderItems(items);

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {flatItems.map((item, index) => (
          <React.Fragment key={index}>
            <BreadcrumbItem>
              {item.href ? (
                <BreadcrumbLink asChild>
                  <Link href={item.href}>{item.label}</Link>
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage>{item.label}</BreadcrumbPage>
              )}
            </BreadcrumbItem>

            {index !== flatItems.length - 1 && <BreadcrumbSeparator />}
          </React.Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
