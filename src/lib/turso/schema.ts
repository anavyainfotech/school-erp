import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// 1. Schools (Tenant - Multi-tenancy support)
export const schools = sqliteTable("schools", {
  id: text("id").primaryKey(), // e.g. "school_01"
  name: text("name").notNull(),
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
    enum: ["school_admin", "teacher", "accountant", "student"],
  }).notNull().default("student"),
  createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
});
