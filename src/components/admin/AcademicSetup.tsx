"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { CalendarDays, GraduationCap, Layers3 } from "lucide-react";
import {
  saveAcademicSession,
  saveClass,
  saveSection,
  type AcademicResult,
} from "@/app/admin/settings/academics/actions";
import type { academicSessions, classes, sections } from "@/lib/turso/schema";

type Session = typeof academicSessions.$inferSelect;
type SchoolClass = typeof classes.$inferSelect;
type Section = typeof sections.$inferSelect;
type Branch = { id: string; name: string };
type SetupProps = {
  sessions: Session[];
  classes: SchoolClass[];
  sections: Section[];
  branches: Branch[];
  activeBranchId: string | null;
};
const inputClass =
  "mt-1 w-full rounded border border-stone-200 bg-white px-2.5 py-2 text-xs text-stone-800 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100";
const labelClass = "text-xs font-medium text-stone-600";
const initialState: AcademicResult = { success: false, message: "" };

function SaveButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:cursor-wait disabled:opacity-60"
    >
      {pending ? "Saving..." : label}
    </button>
  );
}

function SetupForm({
  action,
  recordId,
  label,
  children,
}: {
  action: (previous: AcademicResult, data: FormData) => Promise<AcademicResult>;
  recordId?: string;
  label: string;
  children: (values: Record<string, string> | undefined) => React.ReactNode;
}) {
  const [state, formAction] = useActionState(action, initialState);
  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="id" value={recordId ?? ""} />
      {children(state.values)}
      <div className="flex flex-wrap items-center gap-3">
        <SaveButton label={label} />
        {state.message && (
          <p
            role={state.success ? "status" : "alert"}
            className={`text-xs ${state.success ? "text-emerald-700" : "text-rose-700"}`}
          >
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}

function SessionForm({ session }: { session?: Session }) {
  return (
    <SetupForm
      action={saveAcademicSession}
      recordId={session?.id}
      label={session ? "Save session" : "Add session"}
    >
      {(values) => (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className={labelClass}>
              Session name
              <input
                name="name"
                required
                maxLength={120}
                placeholder="2026-27"
                defaultValue={values?.name ?? session?.name ?? ""}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Start date
              <input
                type="date"
                name="startDate"
                required
                defaultValue={values?.startDate ?? session?.startDate ?? ""}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              End date
              <input
                type="date"
                name="endDate"
                required
                defaultValue={values?.endDate ?? session?.endDate ?? ""}
                className={inputClass}
              />
            </label>
          </div>
          <label className="flex items-center gap-2 text-xs text-stone-700">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={
                values ? values.isActive === "on" : (session?.isActive ?? false)
              }
              className="h-4 w-4 accent-blue-700"
            />
            Set as active session
          </label>
        </>
      )}
    </SetupForm>
  );
}

function ClassForm({ schoolClass }: { schoolClass?: SchoolClass }) {
  return (
    <SetupForm
      action={saveClass}
      recordId={schoolClass?.id}
      label={schoolClass ? "Save class" : "Add class"}
    >
      {(values) => (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={labelClass}>
            Class name
            <input
              name="name"
              required
              maxLength={120}
              placeholder="Class 1"
              defaultValue={values?.name ?? schoolClass?.name ?? ""}
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            Display order
            <input
              type="number"
              name="displayOrder"
              min={0}
              max={100000}
              step={1}
              required
              defaultValue={
                values?.displayOrder ?? schoolClass?.displayOrder ?? 0
              }
              className={inputClass}
            />
            <span className="mt-1 block font-normal text-stone-500">
              Lower numbers appear first.
            </span>
          </label>
        </div>
      )}
    </SetupForm>
  );
}

function SectionForm({
  section,
  sessions,
  schoolClasses,
  branches,
  activeBranchId,
}: {
  section?: Section;
  sessions: Session[];
  schoolClasses: SchoolClass[];
  branches: Branch[];
  activeBranchId: string | null;
}) {
  const defaultSessionId =
    sessions.find((session) => session.isActive)?.id ?? "";
  return (
    <SetupForm
      action={saveSection}
      recordId={section?.id}
      label={section ? "Save section" : "Add section"}
    >
      {(values) => (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className={labelClass}>
            Branch
            <select
              name="branchId"
              required
              defaultValue={
                values?.branchId ?? section?.branchId ?? activeBranchId ?? ""
              }
              className={inputClass}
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
          <label className={labelClass}>
            Academic session
            <select
              name="sessionId"
              required
              defaultValue={
                values?.sessionId ?? section?.sessionId ?? defaultSessionId
              }
              className={inputClass}
            >
              <option value="" disabled>
                Choose session
              </option>
              {sessions.map((session) => (
                <option key={session.id} value={session.id}>
                  {session.name}
                  {session.isActive ? " (Active)" : ""}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            Class
            <select
              name="classId"
              required
              defaultValue={values?.classId ?? section?.classId ?? ""}
              className={inputClass}
            >
              <option value="" disabled>
                Choose class
              </option>
              {schoolClasses.map((schoolClass) => (
                <option key={schoolClass.id} value={schoolClass.id}>
                  {schoolClass.name}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            Section name
            <input
              name="name"
              required
              maxLength={120}
              placeholder="A"
              defaultValue={values?.name ?? section?.name ?? ""}
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            Capacity (optional)
            <input
              name="capacity"
              type="number"
              min={1}
              max={100000}
              step={1}
              placeholder="40"
              defaultValue={values?.capacity ?? section?.capacity ?? ""}
              className={inputClass}
            />
          </label>
        </div>
      )}
    </SetupForm>
  );
}

export function AcademicSetup({
  sessions,
  classes: schoolClasses,
  sections: schoolSections,
  branches,
  activeBranchId,
}: SetupProps) {
  const selectedBranch = branches.find(
    (branch) => branch.id === activeBranchId,
  );
  const canAddSection =
    branches.length > 0 && sessions.length > 0 && schoolClasses.length > 0;
  const sectionOptions = { sessions, schoolClasses, branches, activeBranchId };
  return (
    <div className="space-y-4 text-stone-800">
      <section className="space-y-4 rounded-xl border border-stone-200 bg-stone-100 p-4">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <CalendarDays
              className="h-4 w-4 text-blue-700"
              aria-hidden="true"
            />
            Academic sessions
          </h2>
          <p className="mt-1 text-xs leading-5 text-stone-500">
            Sessions apply to every branch. Activating a session replaces the
            current active session.
          </p>
        </div>
        <SessionForm />
        <div className="space-y-2">
          {sessions.map((session) => (
            <details
              key={JSON.stringify(session)}
              className="rounded border border-stone-200 bg-white p-3"
            >
              <summary className="cursor-pointer text-xs font-semibold">
                <span className="ml-1">{session.name}</span>
                {session.isActive && (
                  <span className="ml-2 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] text-blue-700">
                    Active
                  </span>
                )}
                <span className="ml-2 font-normal text-stone-500">
                  {session.startDate} to {session.endDate}
                </span>
              </summary>
              <div className="mt-3">
                <SessionForm session={session} />
              </div>
            </details>
          ))}
          {!sessions.length && (
            <p className="text-xs text-stone-500">
              No academic sessions added yet.
            </p>
          )}
        </div>
      </section>
      <section className="space-y-4 rounded-xl border border-stone-200 bg-stone-100 p-4">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <GraduationCap
              className="h-4 w-4 text-blue-700"
              aria-hidden="true"
            />
            Classes
          </h2>
          <p className="mt-1 text-xs leading-5 text-stone-500">
            Create the classes used across your school, such as Nursery, KG and
            Class 1.
          </p>
        </div>
        <ClassForm />
        <div className="space-y-2">
          {schoolClasses.map((schoolClass) => (
            <details
              key={JSON.stringify(schoolClass)}
              className="rounded border border-stone-200 bg-white p-3"
            >
              <summary className="cursor-pointer text-xs font-semibold">
                <span className="ml-1">{schoolClass.name}</span>
                <span className="ml-2 font-normal text-stone-500">
                  Order {schoolClass.displayOrder}
                </span>
              </summary>
              <div className="mt-3">
                <ClassForm schoolClass={schoolClass} />
              </div>
            </details>
          ))}
          {!schoolClasses.length && (
            <p className="text-xs text-stone-500">No classes added yet.</p>
          )}
        </div>
      </section>
      <section className="space-y-4 rounded-xl border border-stone-200 bg-stone-100 p-4">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Layers3 className="h-4 w-4 text-blue-700" aria-hidden="true" />
            Sections
          </h2>
          <p className="mt-1 text-xs leading-5 text-stone-500">
            {selectedBranch
              ? `Showing sections for ${selectedBranch.name}.`
              : "Showing sections across all branches."}{" "}
            Each section belongs to a branch, session and class.
          </p>
        </div>
        {canAddSection ? (
          <SectionForm
            key={`${activeBranchId}:${sessions.find((session) => session.isActive)?.id}`}
            {...sectionOptions}
          />
        ) : (
          <p className="text-xs leading-5 text-stone-500">
            Add a branch, academic session and class before creating sections.{" "}
            {!branches.length && (
              <Link
                href="/admin/settings/branches"
                className="font-semibold text-blue-700 underline"
              >
                Set up branches
              </Link>
            )}
          </p>
        )}
        <div className="space-y-2">
          {schoolSections.map((section) => (
            <details
              key={JSON.stringify(section)}
              className="rounded border border-stone-200 bg-white p-3"
            >
              <summary className="cursor-pointer text-xs font-semibold">
                <span className="ml-1">
                  {
                    schoolClasses.find(
                      (schoolClass) => schoolClass.id === section.classId,
                    )?.name
                  }{" "}
                  - {section.name}
                </span>
                <span className="ml-2 font-normal text-stone-500">
                  {
                    branches.find((branch) => branch.id === section.branchId)
                      ?.name
                  }{" "}
                  /{" "}
                  {
                    sessions.find((session) => session.id === section.sessionId)
                      ?.name
                  }
                  {section.capacity !== null
                    ? ` / Capacity ${section.capacity}`
                    : ""}
                </span>
              </summary>
              <div className="mt-3">
                <SectionForm section={section} {...sectionOptions} />
              </div>
            </details>
          ))}
          {!schoolSections.length && canAddSection && (
            <p className="text-xs text-stone-500">
              No sections added for this branch selection.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
