import { Suspense } from "react";
import { getBranchContext } from "@/lib/access";
import { logoutAction } from "@/app/logout/actions";

async function AssignedBranch({
  children,
  role,
}: {
  children: React.ReactNode;
  role: "teacher" | "accountant" | "student";
}) {
  const context = await getBranchContext();
  if (context.user.role !== role)
    return (
      <p className="p-6">This account does not have access to this portal.</p>
    );
  return (
    <div>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-white p-4 text-sm">
        <div>
          <p className="font-semibold">{context.user.name}</p>
          <p className="text-xs text-stone-500">
            {context.branches[0]?.name ?? "No branch assigned"}
          </p>
        </div>
        <form action={logoutAction}>
          <button className="rounded border border-stone-200 px-3 py-2 text-xs">
            Sign out
          </button>
        </form>
      </header>
      {context.activeBranchId ? (
        children
      ) : (
        <p className="p-6 text-sm">
          No branch is assigned to your account. Contact your school
          administrator.
        </p>
      )}
    </div>
  );
}
export function AssignedBranchLayout({
  children,
  role,
}: {
  children: React.ReactNode;
  role: "teacher" | "accountant" | "student";
}) {
  return (
    <Suspense fallback={<p className="p-6 text-sm">Loading your account...</p>}>
      <AssignedBranch role={role}>{children}</AssignedBranch>
    </Suspense>
  );
}
