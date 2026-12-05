import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/turso/client";
import { branches, userBranchAccess, users } from "@/lib/turso/schema";

export class AccessError extends Error {}

export async function requireUser() {
  const session = await getSession();
  if (
    !session ||
    typeof session.userId !== "string" ||
    typeof session.schoolId !== "string"
  ) {
    redirect("/login?reauth=1");
  }
  const [user] = await db
    .select({
      id: users.id,
      schoolId: users.schoolId,
      role: users.role,
      name: users.fullName,
      email: users.email,
    })
    .from(users)
    .where(
      and(eq(users.id, session.userId), eq(users.schoolId, session.schoolId)),
    );
  if (!user || user.role !== session.role) redirect("/login?reauth=1");
  return user;
}

export async function requireSchoolAdmin() {
  const user = await requireUser();
  if (user.role !== "school_admin")
    throw new AccessError(
      "Only the school administrator can manage school-wide settings and accounts.",
    );
  return user;
}

export async function getBranchContext() {
  const user = await requireUser();
  const availableBranches =
    user.role === "school_admin"
      ? await db
          .select({ id: branches.id, name: branches.name })
          .from(branches)
          .where(eq(branches.schoolId, user.schoolId))
          .orderBy(asc(branches.name))
      : await db
          .select({ id: branches.id, name: branches.name })
          .from(userBranchAccess)
          .innerJoin(
            branches,
            and(
              eq(branches.id, userBranchAccess.branchId),
              eq(branches.schoolId, userBranchAccess.schoolId),
            ),
          )
          .where(
            and(
              eq(userBranchAccess.userId, user.id),
              eq(userBranchAccess.schoolId, user.schoolId),
            ),
          );
  const requestedBranch = (await cookies()).get("active_branch")?.value;
  const activeBranchId =
    user.role === "school_admin"
      ? (availableBranches.find((branch) => branch.id === requestedBranch)
          ?.id ?? null)
      : (availableBranches[0]?.id ?? null);
  return { user, branches: availableBranches, activeBranchId };
}

// Call next to branch-scoped queries and writes. Never trust a client-supplied branch ID.
export async function requireBranchAccess(branchId: string) {
  const context = await getBranchContext();
  if (!context.branches.some((branch) => branch.id === branchId)) {
    throw new AccessError("You do not have access to this branch.");
  }
  return { ...context.user, branchId };
}
