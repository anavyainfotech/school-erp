"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Search, Bell, User } from "lucide-react";

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  "/admin/dashboard": {
    title: "Admin Dashboard",
    subtitle: "Overview of school operations, attendance, and finance",
  },
  "/admin/admission-enquiry": { title: "Admission Enquiry", subtitle: "Manage incoming admission enquiries" },
  "/admin/all-students": { title: "All Students", subtitle: "Directory of all enrolled students" },
  "/admin/new-admission": { title: "New Admission", subtitle: "Register a new student admission" },
  "/admin/passed-out": { title: "Passed Out", subtitle: "Alumni and passed-out student records" },
  "/admin/promotion": { title: "Promotion", subtitle: "Promote students to the next academic class" },
  "/admin/fee-structure": { title: "Fee Structure", subtitle: "Configure class-wise fee heads and slabs" },
  "/admin/fee-collection": { title: "Fee Collection", subtitle: "Collect fees and view payment receipts" },
  "/admin/whatsapp-reminder": { title: "WhatsApp Reminder", subtitle: "Send automated fee reminders via WhatsApp" },
  "/admin/expenses": { title: "Expenses", subtitle: "Track school operational expenses" },
  "/admin/attendance": { title: "Attendance", subtitle: "Mark and manage daily attendance" },
  "/admin/attendance-report": { title: "Attendance Report", subtitle: "View monthly and class-wise attendance reports" },
  "/admin/exams": { title: "Exams", subtitle: "Manage examinations and grading" },
  "/admin/class-results": { title: "Class Results", subtitle: "View and publish class-wise results" },
  "/admin/subjects": { title: "Subjects", subtitle: "Manage subjects and curriculum" },
  "/admin/timetable": { title: "Timetable", subtitle: "Manage weekly class schedules and periods" },
  "/admin/exam-schedule": { title: "Exam Schedule", subtitle: "Configure exam dates and timetables" },
  "/admin/staff-management": { title: "Staff Management", subtitle: "Manage teachers and non-teaching staff" },
  "/admin/staff-attendance": { title: "Staff Attendance", subtitle: "Track daily teacher and staff check-in & leave" },
  "/admin/salary-management": { title: "Salary Management", subtitle: "Process monthly staff salaries" },
  "/admin/salary-report": { title: "Salary Report", subtitle: "View payroll summaries and payslips" },
  "/admin/notices": { title: "Notices", subtitle: "Publish and manage school notices" },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const [activeItem, setActiveItem] = useState("Dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const pathname = usePathname();

  const currentPage = PAGE_TITLES[pathname] ?? {
    title: "Admin Panel",
    subtitle: "School ERP Management",
  };

  return (
    <div className="flex h-screen bg-stone-100 overflow-hidden">
      <AdminSidebar activeItem={activeItem} setActiveItem={setActiveItem} />
      <AdminLayout>
        <div className="p-4 flex flex-col gap-3">
          {/* Shared Top Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-stone-200">
            <div>
              <h1 className="text-xl font-semibold text-stone-800">{currentPage.title}</h1>
              <p className="text-xs text-stone-500">{currentPage.subtitle}</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search students, staff..."
                  className="pl-9 pr-3 py-1.5 text-sm bg-stone-200 border border-stone-200 rounded-full focus:outline-none focus:ring-2 focus:ring-stone-300 w-72 sm:w-80"
                />
              </div>
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="p-2 rounded-full bg-stone-200 border border-stone-200 text-stone-600 hover:bg-stone-300 transition relative"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="w-2 h-2 bg-blue-600 rounded-full absolute top-1.5 right-1.5" />
              </button>
              <div className="w-8 h-8 rounded-full bg-stone-200 flex items-center justify-center text-stone-600">
                <User className="w-4 h-4" />
              </div>
            </div>
          </div>

          {children}
        </div>
      </AdminLayout>
    </div>
  );
}
