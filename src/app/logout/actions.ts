"use server";

import { cookies } from "next/headers";
import { redirect, RedirectType } from "next/navigation";

export async function logoutAction() {
  (await cookies()).delete("session");
  (await cookies()).delete("active_branch");
  redirect("/login", RedirectType.replace);
}
