import { Suspense } from "react";
import { getBranchContext } from "@/lib/access";
import AdminShell from "@/components/admin/AdminShell";
import { logoutAction } from "@/app/logout/actions";

async function AuthenticatedAdmin({ children }: { children: React.ReactNode }) {
  const context = await getBranchContext();
  const { user } = context;
  if (!["school_admin", "branch_admin"].includes(user.role))
    return (
      <p className="p-6">This account does not have administrator access.</p>
    );
  if (user.role === "branch_admin" && !context.activeBranchId) {
    return (
      <div className="p-6 text-sm">
        <p>
          No branch is assigned to your account. Contact your school
          administrator.
        </p>
        <form action={logoutAction}>
          <button className="mt-3 rounded bg-blue-700 px-3 py-2 text-white">
            Sign out
          </button>
        </form>
      </div>
    );
  }
  return (
    <AdminShell
      key={`${user.id}:${context.activeBranchId ?? "all"}`}
      user={{ name: user.name, email: user.email ?? "", role: user.role }}
      branchSelection={{
        branches: context.branches,
        activeBranchId: context.activeBranchId,
        canSwitch: user.role === "school_admin",
      }}
    >
      {children}
    </AdminShell>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-stone-500">
          Loading your account...
        </div>
      }
    >
      <AuthenticatedAdmin>{children}</AuthenticatedAdmin>
    </Suspense>
  );
}
