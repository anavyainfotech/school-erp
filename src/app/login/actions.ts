"use server";

import { compare } from "bcryptjs";
import { eq, or } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/lib/turso/client";
import { users } from "@/lib/turso/schema";
import { encrypt } from "@/lib/auth";

import { z } from "zod";

const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Identifier is required"),
  password: z.string().min(1, "Password is required"),
});

export async function loginAction(formData: FormData) {
  const result = loginSchema.safeParse({
    identifier: formData.get("email"),
    password: formData.get("password"),
  });

  if (!result.success) {
    return { success: false, error: "Invalid input" };
  }

  const { identifier, password } = result.data;

  const [user] = await db.select().from(users).where(
    or(eq(users.email, identifier), eq(users.username, identifier))
  );

  if (!user || !(await compare(password, user.passwordHash))) {
    return { success: false, error: "Invalid credentials" };
  }

  const session = await encrypt({ userId: user.id, role: user.role, schoolId: user.schoolId });
  (await cookies()).delete("active_branch");
  
  (await cookies()).set("session", session, { 
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return { success: true, role: user.role };
}
