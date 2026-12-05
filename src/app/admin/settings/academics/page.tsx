import { Suspense } from "react";
import { and, asc, desc, eq } from "drizzle-orm";
import { getBranchContext } from "@/lib/access";
import { db } from "@/lib/turso/client";
import { academicSessions, classes, sections } from "@/lib/turso/schema";
import { AcademicSetup } from "@/components/admin/AcademicSetup";

async function AcademicSettings() {
  const context = await getBranchContext();
  if (context.user.role !== "school_admin")
    return (
      <p className="text-sm text-stone-600">
        Academic setup is managed by your school administrator.
      </p>
    );
  const schoolId = context.user.schoolId;
  const [sessions, schoolClasses, schoolSections] = await Promise.all([
    db
      .select()
      .from(academicSessions)
      .where(eq(academicSessions.schoolId, schoolId))
      .orderBy(desc(academicSessions.startDate)),
    db
      .select()
      .from(classes)
      .where(eq(classes.schoolId, schoolId))
      .orderBy(asc(classes.displayOrder), asc(classes.name)),
    db
      .select()
      .from(sections)
      .where(
        and(
          eq(sections.schoolId, schoolId),
          context.activeBranchId
            ? eq(sections.branchId, context.activeBranchId)
            : undefined,
        ),
      )
      .orderBy(asc(sections.name)),
  ]);
  return (
    <AcademicSetup
      sessions={sessions}
      classes={schoolClasses}
      sections={schoolSections}
      branches={context.branches}
      activeBranchId={context.activeBranchId}
    />
  );
}

export default function AcademicSettingsPage() {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-stone-500">Loading academic setup...</p>
      }
    >
      <AcademicSettings />
    </Suspense>
  );
}
