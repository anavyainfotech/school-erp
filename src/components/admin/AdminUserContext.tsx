"use client";

import { createContext, useContext } from "react";

export type AdminUser = { name: string; email: string; role: string };
export const AdminUserContext = createContext<AdminUser | null>(null);
export function useAdminUser() {
  const user = useContext(AdminUserContext);
  if (!user) throw new Error("Admin user context is required");
  return user;
}
