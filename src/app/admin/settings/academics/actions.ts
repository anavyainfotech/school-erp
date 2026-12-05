"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AccessError, requireSchoolAdmin } from "@/lib/access";
import { db } from "@/lib/turso/client";
import {
  academicSessions,
  branches,
  classes,
  sections,
} from "@/lib/turso/schema";

export type AcademicResult = {
  success: boolean;
  message: string;
  values?: Record<string, string>;
};

const name = z
  .string()
  .trim()
  .min(1, "Enter a name.")
  .max(120, "Use at most 120 characters.");
const id = z.string().default("");
const sessionSchema = z
  .object({
    id,
    name,
    startDate: z.iso.date("Enter a valid start date."),
    endDate: z.iso.date("Enter a valid end date."),
    isActive: z
      .enum(["on", "off"])
      .default("off")
      .transform((value) => value === "on"),
  })
  .refine((session) => session.endDate > session.startDate, {
    message: "End date must be after start date.",
    path: ["endDate"],
  });
const classSchema = z.object({
  id,
  name,
  displayOrder: z
    .string()
    .regex(/^\d+$/, "Enter a whole number of zero or more.")
    .transform(Number)
    .pipe(z.number().int().min(0).max(100000)),
});
const sectionSchema = z.object({
  id,
  name,
  branchId: z.string().min(1, "Choose a branch."),
  sessionId: z.string().min(1, "Choose an academic session."),
  classId: z.string().min(1, "Choose a class."),
  capacity: z
    .string()
    .trim()
    .regex(
      /^(|[1-9]\d*)$/,
      "Capacity must be a positive whole number, or blank.",
    )
    .transform((value) => (value === "" ? null : Number(value)))
    .pipe(z.number().int().positive().max(100000).nullable()),
});

function failed(formData: FormData, message: string): AcademicResult {
  const values: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (typeof value === "string" && !key.startsWith("$ACTION"))
      values[key] = value;
  }
  values.isActive ??= "off";
  return { success: false, message, values };
}

function saveFailure(error: unknown, formData: FormData): AcademicResult {
  if (error instanceof AccessError) return failed(formData, error.message);
  return failed(
    formData,
    "Could not save. A record with this name may already exist in the selected school, branch, session and class. Check the details and try again.",
  );
}

export async function saveAcademicSession(
  _previous: AcademicResult,
  formData: FormData,
): Promise<AcademicResult> {
  const user = await requireSchoolAdmin();
  const parsed = sessionSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return failed(formData, parsed.error.issues[0].message);
  const { id, ...values } = parsed.data;
  try {
    // The old session is deactivated and the new one saved in a single transaction.
    // If validation or the save fails, the previous active session is retained.
    await db.transaction(async (tx) => {
      if (id) {
        const [existing] = await tx
          .select({ id: academicSessions.id })
          .from(academicSessions)
          .where(
            and(
              eq(academicSessions.id, id),
              eq(academicSessions.schoolId, user.schoolId),
            ),
          );
        if (!existing) throw new AccessError("Academic session not found.");
      }
      if (values.isActive) {
        await tx
          .update(academicSessions)
          .set({ isActive: false })
          .where(
            and(
              eq(academicSessions.schoolId, user.schoolId),
              eq(academicSessions.isActive, true),
            ),
          );
      }
      if (id) {
        await tx
          .update(academicSessions)
          .set(values)
          .where(
            and(
              eq(academicSessions.id, id),
              eq(academicSessions.schoolId, user.schoolId),
            ),
          );
      } else {
        await tx
          .insert(academicSessions)
          .values({ ...values, schoolId: user.schoolId });
      }
    });
  } catch (error) {
    return saveFailure(error, formData);
  }
  revalidatePath("/admin/settings/academics");
  return { success: true, message: "Academic session saved." };
}

export async function saveClass(
  _previous: AcademicResult,
  formData: FormData,
): Promise<AcademicResult> {
  const user = await requireSchoolAdmin();
  const parsed = classSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return failed(formData, parsed.error.issues[0].message);
  const { id, ...values } = parsed.data;
  try {
    if (id) {
      const updated = await db
        .update(classes)
        .set(values)
        .where(and(eq(classes.id, id), eq(classes.schoolId, user.schoolId)))
        .returning({ id: classes.id });
      if (!updated.length) throw new AccessError("Class not found.");
    } else {
      await db.insert(classes).values({ ...values, schoolId: user.schoolId });
    }
  } catch (error) {
    return saveFailure(error, formData);
  }
  revalidatePath("/admin/settings/academics");
  return { success: true, message: "Class saved." };
}

export async function saveSection(
  _previous: AcademicResult,
  formData: FormData,
): Promise<AcademicResult> {
  const user = await requireSchoolAdmin();
  const parsed = sectionSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return failed(formData, parsed.error.issues[0].message);
  const { id, ...values } = parsed.data;
  try {
    const [branch, session, schoolClass] = await Promise.all([
      db
        .select({ id: branches.id })
        .from(branches)
        .where(
          and(
            eq(branches.id, values.branchId),
            eq(branches.schoolId, user.schoolId),
          ),
        ),
      db
        .select({ id: academicSessions.id })
        .from(academicSessions)
        .where(
          and(
            eq(academicSessions.id, values.sessionId),
            eq(academicSessions.schoolId, user.schoolId),
          ),
        ),
      db
        .select({ id: classes.id })
        .from(classes)
        .where(
          and(
            eq(classes.id, values.classId),
            eq(classes.schoolId, user.schoolId),
          ),
        ),
    ]);
    if (!branch.length || !session.length || !schoolClass.length)
      throw new AccessError(
        "Choose a branch, session and class belonging to your school.",
      );
    if (id) {
      const updated = await db
        .update(sections)
        .set(values)
        .where(and(eq(sections.id, id), eq(sections.schoolId, user.schoolId)))
        .returning({ id: sections.id });
      if (!updated.length) throw new AccessError("Section not found.");
    } else {
      await db.insert(sections).values({ ...values, schoolId: user.schoolId });
    }
  } catch (error) {
    return saveFailure(error, formData);
  }
  revalidatePath("/admin/settings/academics");
  return { success: true, message: "Section saved." };
}
