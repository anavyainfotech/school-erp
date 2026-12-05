"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  assignUserBranch,
  createBranchAccount,
  saveBranch,
  type ActionResult,
} from "@/app/admin/settings/branches/actions";

export type BranchRecord = {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
};
type Account = {
  id: string;
  name: string;
  email: string | null;
  role: string;
  branchId: string | null;
};
const initialState: ActionResult = { success: false, message: "" };
const inputClass =
  "mt-1 w-full rounded border border-stone-200 bg-white px-2.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-100";
const roles = [
  { value: "branch_admin", label: "Branch admin" },
  { value: "teacher", label: "Teacher" },
  { value: "accountant", label: "Accountant" },
  { value: "student", label: "Student" },
];

function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
    >
      {pending ? "Saving..." : children}
    </button>
  );
}
function Feedback({ state }: { state: ActionResult }) {
  if (!state.message) return null;
  return (
    <p
      role={state.success ? "status" : "alert"}
      className={`text-xs ${state.success ? "text-emerald-700" : "text-rose-700"}`}
    >
      {state.message}
    </p>
  );
}
function BranchForm({ branch }: { branch?: BranchRecord }) {
  const [state, action] = useActionState(saveBranch, initialState);
  return (
    <form
      action={action}
      className="space-y-3 rounded-xl border border-stone-200 bg-white p-4"
    >
      <h3 className="text-sm font-semibold">
        {branch ? branch.name : "Add branch"}
      </h3>
      <input type="hidden" name="id" value={branch?.id ?? ""} />
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-xs text-stone-600">
          Branch name
          <input
            name="name"
            defaultValue={branch?.name}
            required
            maxLength={120}
            className={inputClass}
            placeholder="Main Branch"
          />
        </label>
        <label className="text-xs text-stone-600">
          Address
          <input
            name="address"
            defaultValue={branch?.address ?? ""}
            maxLength={500}
            className={inputClass}
          />
        </label>
        <label className="text-xs text-stone-600">
          Contact number
          <input
            name="phone"
            type="tel"
            defaultValue={branch?.phone ?? ""}
            maxLength={30}
            className={inputClass}
          />
        </label>
      </div>
      <Feedback state={state} />
      <Submit>{branch ? "Save branch" : "Add branch"}</Submit>
    </form>
  );
}
function AccountForm({ branches }: { branches: BranchRecord[] }) {
  const [state, action] = useActionState(createBranchAccount, initialState);
  return (
    <form
      action={action}
      className="space-y-3 rounded-xl border border-stone-200 bg-white p-4"
    >
      <h2 className="text-sm font-semibold">Create branch account</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-xs text-stone-600">
          Full name
          <input
            name="name"
            required
            maxLength={120}
            className={inputClass}
            autoComplete="off"
          />
        </label>
        <label className="text-xs text-stone-600">
          Email
          <input
            name="email"
            type="email"
            required
            className={inputClass}
            autoComplete="off"
          />
        </label>
        <label className="text-xs text-stone-600">
          Password
          <input
            name="password"
            type="password"
            required
            minLength={10}
            maxLength={72}
            autoComplete="new-password"
            className={inputClass}
          />
          <span className="mt-1 block">At least 10 characters.</span>
        </label>
        <label className="text-xs text-stone-600">
          Role
          <select name="role" className={inputClass}>
            {roles.map((role) => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-stone-600">
          Assigned branch
          <select
            name="branchId"
            required
            className={inputClass}
            defaultValue=""
          >
            <option value="" disabled>
              Choose branch
            </option>
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Feedback state={state} />
      <Submit>Create account</Submit>
    </form>
  );
}
function AccountAssignment({
  account,
  branches,
}: {
  account: Account;
  branches: BranchRecord[];
}) {
  const [state, action] = useActionState(assignUserBranch, initialState);
  return (
    <form action={action} className="space-y-2 border-t border-stone-100 py-3">
      <input type="hidden" name="userId" value={account.id} />
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{account.name}</p>
          <p className="break-all text-xs text-stone-500">
            {account.email ?? "No email"} &middot;{" "}
            {account.role.replaceAll("_", " ")}
          </p>
        </div>
        {account.role === "school_admin" ? (
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">
            All branches
          </span>
        ) : (
          <>
            <label className="text-xs text-stone-600">
              Assigned branch
              <select
                name="branchId"
                defaultValue={account.branchId ?? ""}
                className={inputClass}
              >
                <option value="">No branch access</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </label>
            <Submit>Save access</Submit>
          </>
        )}
      </div>
      <Feedback state={state} />
    </form>
  );
}
export function BranchManagement({
  branches,
  accounts,
}: {
  branches: BranchRecord[];
  accounts: Account[];
}) {
  return (
    <div className="space-y-4 text-stone-800">
      <BranchForm />
      {branches.map((branch) => (
        <BranchForm key={JSON.stringify(branch)} branch={branch} />
      ))}
      {branches.length ? (
        <AccountForm branches={branches} />
      ) : (
        <p className="text-sm text-stone-500">
          Add your first branch to create branch accounts.
        </p>
      )}
      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h2 className="text-sm font-semibold">Account access</h2>
        <p className="mb-3 mt-1 text-xs leading-5 text-stone-500">
          School admins can access all branches. Other accounts access their
          assigned branch using their own login.
        </p>
        {accounts.map((account) => (
          <AccountAssignment
            key={`${account.id}:${account.branchId}`}
            account={account}
            branches={branches}
          />
        ))}
      </section>
    </div>
  );
}
