const ADMIN_ROUTE: Record<string, { roles?: string[] }> = {
  "/users": { roles: ["admin"] },
};

export { ADMIN_ROUTE };
