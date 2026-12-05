"use client";

import { useActionState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2 } from "lucide-react";
import { switchBranch } from "@/app/admin/settings/branches/actions";

export type BranchSelection = {
  branches: { id: string; name: string }[];
  activeBranchId: string | null;
  canSwitch: boolean;
};
export function BranchSwitcher({
  branches,
  activeBranchId,
  canSwitch,
}: BranchSelection) {
  const pathname = usePathname();
  const [state, action, pending] = useActionState(switchBranch, {
    success: false,
    message: "",
  });
  if (!canSwitch)
    return (
      <span className="flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-100 px-3 py-1.5 text-xs text-stone-700">
        <Building2 className="h-3.5 w-3.5" />
        {branches[0]?.name ?? "No branch assigned"}
      </span>
    );
  if (!branches.length && pathname === "/admin/settings/branches") return null;
  if (!branches.length)
    return (
      <Link
        href="/admin/settings/branches"
        className="rounded-full border border-stone-200 px-3 py-1.5 text-xs text-blue-700"
      >
        Set up branches
      </Link>
    );
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <label className="flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-100 px-3 py-1.5 text-xs text-stone-700">
        <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="sr-only">Active branch</span>
        <select
          key={activeBranchId ?? "all"}
          name="branchId"
          defaultValue={activeBranchId ?? ""}
          disabled={pending}
          onChange={(event) => event.currentTarget.form?.requestSubmit()}
          className="max-w-40 bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-blue-200"
        >
          <option value="">All branches</option>
          {branches.map((branch) => (
            <option key={branch.id} value={branch.id}>
              {branch.name}
            </option>
          ))}
        </select>
      </label>
      {pending && (
        <span role="status" className="text-xs text-stone-500">
          Switching...
        </span>
      )}
      {!state.success && state.message && (
        <span role="alert" className="text-xs text-rose-700">
          {state.message}
        </span>
      )}
    </form>
  );
}
