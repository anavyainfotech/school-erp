"use server";

import { and, eq } from "drizzle-orm";
import { hash } from "bcryptjs";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  AccessError,
  requireBranchAccess,
  requireSchoolAdmin,
  requireUser,
} from "@/lib/access";
import { db } from "@/lib/turso/client";
import { branches, userBranchAccess, users } from "@/lib/turso/schema";

export type ActionResult = { success: boolean; message: string };
const branchSchema = z.object({
  name: z.string().trim().min(1).max(120),
  address: z.string().trim().max(500),
  phone: z.string().trim().max(30),
});
const accountSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z
    .string()
    .min(10)
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "Password must fit within 72 bytes.",
    ),
  role: z.enum(["branch_admin", "teacher", "accountant", "student"]),
  branchId: z.string().min(1),
});

function failure(error: unknown): ActionResult {
  if (error instanceof AccessError)
    return { success: false, message: error.message };
  return {
    success: false,
    message:
      "Could not save. Check for an existing name or email and try again.",
  };
}

export async function saveBranch(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireSchoolAdmin();
  const parsed = branchSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    return {
      success: false,
      message:
        "Enter a branch name (up to 120 characters) and valid contact details.",
    };
  const id = formData.get("id");
  try {
    if (typeof id === "string" && id) {
      const updated = await db
        .update(branches)
        .set(parsed.data)
        .where(and(eq(branches.id, id), eq(branches.schoolId, user.schoolId)))
        .returning({ id: branches.id });
      if (!updated.length) throw new AccessError("Branch not found.");
    } else {
      await db
        .insert(branches)
        .values({ ...parsed.data, schoolId: user.schoolId });
    }
  } catch (error) {
    return failure(error);
  }
  revalidatePath("/admin", "layout");
  return { success: true, message: "Branch saved." };
}

export async function createBranchAccount(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const owner = await requireSchoolAdmin();
  const parsed = accountSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    return {
      success: false,
      message:
        "Enter a name, valid email, branch and a password of at least 10 characters (maximum 72 bytes).",
    };
  try {
    const { name, email, password, role, branchId } = parsed.data;
    await requireBranchAccess(branchId);
    const passwordHash = await hash(password, 12);
    await db.transaction(async (tx) => {
      const [user] = await tx
        .insert(users)
        .values({
          schoolId: owner.schoolId,
          fullName: name,
          email,
          passwordHash,
          role,
        })
        .returning({ id: users.id });
      await tx
        .insert(userBranchAccess)
        .values({ userId: user.id, schoolId: owner.schoolId, branchId });
    });
  } catch (error) {
    return failure(error);
  }
  revalidatePath("/admin/settings/branches");
  return {
    success: true,
    message:
      "Account created. The user can sign in with this email and password.",
  };
}

export async function assignUserBranch(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const owner = await requireSchoolAdmin();
  const userId = formData.get("userId");
  const branchId = formData.get("branchId");
  if (typeof userId !== "string" || typeof branchId !== "string")
    return { success: false, message: "Choose an account and branch." };
  try {
    const [target] = await db
      .select({ role: users.role })
      .from(users)
      .where(and(eq(users.id, userId), eq(users.schoolId, owner.schoolId)));
    if (!target || target.role === "school_admin")
      throw new AccessError(
        "Choose a branch admin, teacher, accountant or student account.",
      );
    if (branchId) {
      await requireBranchAccess(branchId);
      await db
        .insert(userBranchAccess)
        .values({ userId, schoolId: owner.schoolId, branchId })
        .onConflictDoUpdate({
          target: userBranchAccess.userId,
          set: { branchId },
        });
    } else {
      await db
        .delete(userBranchAccess)
        .where(
          and(
            eq(userBranchAccess.userId, userId),
            eq(userBranchAccess.schoolId, owner.schoolId),
          ),
        );
    }
  } catch (error) {
    return failure(error);
  }
  revalidatePath("/admin", "layout");
  return {
    success: true,
    message: branchId ? "Branch access updated." : "Branch access removed.",
  };
}

export async function switchBranch(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser();
  if (user.role !== "school_admin")
    return {
      success: false,
      message: "Your account is limited to its assigned branch.",
    };
  const branchId = formData.get("branchId");
  if (typeof branchId !== "string")
    return { success: false, message: "Choose a branch." };
  try {
    if (branchId) await requireBranchAccess(branchId);
    (await cookies()).set("active_branch", branchId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });
  } catch (error) {
    return failure(error);
  }
  revalidatePath("/admin", "layout");
  return { success: true, message: "Branch switched." };
}
