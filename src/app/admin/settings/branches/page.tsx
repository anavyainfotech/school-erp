import { Suspense } from "react";
import { and, asc, eq } from "drizzle-orm";
import { requireUser } from "@/lib/access";
import { db } from "@/lib/turso/client";
import { branches, userBranchAccess, users } from "@/lib/turso/schema";
import { BranchManagement } from "@/components/admin/BranchManagement";

async function BranchSettings() {
  const owner = await requireUser();
  if (owner.role !== "school_admin")
    return (
      <p className="p-4 text-sm text-stone-600">
        Only the school administrator can manage branches and account access.
      </p>
    );
  const [schoolBranches, accounts] = await Promise.all([
    db
      .select({
        id: branches.id,
        name: branches.name,
        address: branches.address,
        phone: branches.phone,
      })
      .from(branches)
      .where(eq(branches.schoolId, owner.schoolId))
      .orderBy(asc(branches.name)),
    db
      .select({
        id: users.id,
        name: users.fullName,
        email: users.email,
        role: users.role,
        branchId: userBranchAccess.branchId,
      })
      .from(users)
      .leftJoin(
        userBranchAccess,
        and(
          eq(userBranchAccess.userId, users.id),
          eq(userBranchAccess.schoolId, users.schoolId),
        ),
      )
      .where(eq(users.schoolId, owner.schoolId))
      .orderBy(asc(users.fullName)),
  ]);
  return <BranchManagement branches={schoolBranches} accounts={accounts} />;
}
export default function BranchSettingsPage() {
  return (
    <Suspense
      fallback={<p className="text-sm text-stone-500">Loading branches...</p>}
    >
      <BranchSettings />
    </Suspense>
  );
}
