import { sqliteTable, text, integer, uniqueIndex, foreignKey, check } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// 1. Schools (Tenant - Multi-tenancy support)
export const schools = sqliteTable("schools", {
  id: text("id").primaryKey(), // e.g. "school_01"
  name: text("name").notNull(),
  logoUrl: text("logo_url"),
  address: text("address"),
  email: text("email"),
  phone: text("phone"),
  createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
});

// 2. Users (Role-based access control)
export const users = sqliteTable("users", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  schoolId: text("school_id").notNull().references(() => schools.id, { onDelete: "cascade" }),
  email: text("email").unique(),
  username: text("username").unique(), // Admission number for students
  passwordHash: text("password_hash").notNull(),
  fullName: text("full_name").notNull(),
  // Defined roles for RBAC
  role: text("role", {
    enum: ["school_admin", "branch_admin", "teacher", "accountant", "student"],
  }).notNull().default("student"),
  createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [uniqueIndex("users_school_id_unique").on(table.schoolId, table.id)]);

export const branches = sqliteTable("branches", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  schoolId: text("school_id").notNull().references(() => schools.id),
  name: text("name").notNull(),
  address: text("address"),
  phone: text("phone"),
  createdAt: text("created_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
}, (t) => [
  uniqueIndex("branches_school_id_unique").on(t.schoolId, t.id),
  uniqueIndex("branches_school_name_unique").on(t.schoolId, sql`lower(trim(${t.name}))`),
  check("branches_name_required", sql`length(trim(${t.name})) > 0`),
]);

export const academicSessions = sqliteTable("academic_sessions", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  schoolId: text("school_id").notNull().references(() => schools.id),
  name: text("name").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
}, (t) => [
  uniqueIndex("sessions_school_id_unique").on(t.schoolId, t.id),
  uniqueIndex("sessions_school_name_unique").on(t.schoolId, sql`lower(trim(${t.name}))`),
  uniqueIndex("sessions_one_active_per_school").on(t.schoolId).where(sql`${t.isActive} = 1`),
  check("sessions_name_required", sql`length(trim(${t.name})) > 0`),
  check("sessions_active_boolean", sql`${t.isActive} in (0, 1)`),
  check("sessions_valid_dates", sql`date(${t.startDate}, '+0 days') is not null and date(${t.endDate}, '+0 days') is not null and ${t.startDate} = date(${t.startDate}, '+0 days') and ${t.endDate} = date(${t.endDate}, '+0 days') and ${t.endDate} > ${t.startDate}`),
]);

export const classes = sqliteTable("classes", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  schoolId: text("school_id").notNull().references(() => schools.id),
  name: text("name").notNull(),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: text("created_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
}, (t) => [
  uniqueIndex("classes_school_id_unique").on(t.schoolId, t.id),
  uniqueIndex("classes_school_name_unique").on(t.schoolId, sql`lower(trim(${t.name}))`),
  check("classes_name_required", sql`length(trim(${t.name})) > 0`),
  check("classes_order_valid", sql`typeof(${t.displayOrder}) = 'integer' and ${t.displayOrder} >= 0`),
]);

export const sections = sqliteTable("sections", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  schoolId: text("school_id").notNull().references(() => schools.id),
  branchId: text("branch_id").notNull(),
  sessionId: text("session_id").notNull(),
  classId: text("class_id").notNull(),
  name: text("name").notNull(),
  capacity: integer("capacity"),
  createdAt: text("created_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
}, (t) => [
  foreignKey({ columns: [t.schoolId, t.branchId], foreignColumns: [branches.schoolId, branches.id] }),
  foreignKey({ columns: [t.schoolId, t.sessionId], foreignColumns: [academicSessions.schoolId, academicSessions.id] }),
  foreignKey({ columns: [t.schoolId, t.classId], foreignColumns: [classes.schoolId, classes.id] }),
  uniqueIndex("sections_scope_name_unique").on(t.schoolId, t.branchId, t.sessionId, t.classId, sql`lower(trim(${t.name}))`),
  check("sections_name_required", sql`length(trim(${t.name})) > 0`),
  check("sections_capacity_valid", sql`${t.capacity} is null or (typeof(${t.capacity}) = 'integer' and ${t.capacity} > 0)`),
]);

// One assigned branch per restricted account. School admins have school-wide access.
export const userBranchAccess = sqliteTable("user_branch_access", {
  userId: text("user_id").primaryKey(),
  schoolId: text("school_id").notNull(),
  branchId: text("branch_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
  foreignKey({ columns: [table.schoolId, table.userId], foreignColumns: [users.schoolId, users.id] }).onDelete("cascade"),
  foreignKey({ columns: [table.schoolId, table.branchId], foreignColumns: [branches.schoolId, branches.id] }),
]);
