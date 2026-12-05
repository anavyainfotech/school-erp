"use client";

import { AdminUserContext, type AdminUser } from "./AdminUserContext";
import { useState, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { BranchSwitcher, type BranchSelection } from "./BranchSwitcher";
import { logoutAction } from "@/app/logout/actions";
import { Search, Bell, User, LogOut, X, Building2, ShieldCheck, Save, CheckCircle2 } from "lucide-react";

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
  "/admin/transport": { title: "Transport Management", subtitle: "Manage buses, routes, student allocation, and live tracking" },
  "/admin/settings/branches": { title: "Branches & Access", subtitle: "Manage branches and account permissions" },
  "/admin/settings/academics": { title: "Academic Setup", subtitle: "Manage sessions, classes and sections" },
  "/admin/settings": { title: "Settings", subtitle: "Configure school, branches, notifications, and security" },
};

export default function AdminRootLayout({ children, user, branchSelection }: { children: React.ReactNode; user: AdminUser; branchSelection: BranchSelection }) {
  const [activeItem, setActiveItem] = useState("Dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: "1", title: "Q3 Fee Payment Received", desc: "Aarav Sharma (Class 10-A) paid ₹12,500", time: "5m ago", unread: true, href: "/admin/fee-collection" },
    { id: "2", title: "Staff Leave Request", desc: "Priya Verma applied for 1 day leave", time: "1h ago", unread: true, href: "/admin/staff-attendance" },
    { id: "3", title: "New Admission Enquiry", desc: "Enquiry #ENQ-204 for Class 6", time: "3h ago", unread: false, href: "/admin/admission-enquiry" },
  ]);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileTab, setProfileTab] = useState<"personal" | "school" | "security">("personal");
  const [profileSavedMsg, setProfileSavedMsg] = useState("");
  const [personal, setPersonal] = useState({
    name: user.name,
    email: user.email,
    phone: "+91 98765 43210",
    designation: "Principal / School Admin",
  });
  const [school, setSchool] = useState({
    schoolName: "Anavya Public School",
    udiseCode: "UDISE-091234001",
    academicYear: "2026-27",
    address: "Sector 14, New Delhi - 110001",
  });
  const [security, setSecurity] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const pathname = usePathname();
  const router = useRouter();

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return Object.entries(PAGE_TITLES)
      .filter(
        ([, meta]) =>
          meta.title.toLowerCase().includes(q) || meta.subtitle.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [searchQuery]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const currentPage = PAGE_TITLES[pathname] ?? {
    title: "Admin Panel",
    subtitle: "School ERP Management",
  };

  return (
    <div className="flex h-screen bg-stone-100 overflow-hidden">
      <AdminSidebar activeItem={activeItem} setActiveItem={setActiveItem} />
      <AdminLayout><AdminUserContext.Provider value={user}>
        <div className="flex flex-col">
          {/* Shared Top Header (Fixed/Sticky) */}
          <div className="sticky top-0 z-20 bg-white px-4 pt-4 pb-2 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
                  placeholder="Search pages, students, staff..."
                  className="pl-9 pr-3 py-1.5 text-sm bg-stone-100 border border-stone-200 rounded-full focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-300 w-72 sm:w-80 transition"
                />
                {searchQuery.trim() && (
                  <div className="absolute left-0 top-full mt-2 w-full bg-white border border-stone-200 rounded-xl shadow-lg py-1.5 z-50 text-xs max-h-64 overflow-y-auto">
                    {searchResults.length === 0 ? (
                      <div className="px-3 py-2 text-stone-400">No matching modules found.</div>
                    ) : (
                      searchResults.map(([href, meta]) => (
                        <button
                          key={href}
                          type="button"
                          onClick={() => {
                            router.push(href);
                            setSearchQuery("");
                          }}
                          className="w-full text-left px-3 py-2 hover:bg-stone-50 transition flex flex-col"
                        >
                          <span className="font-medium text-stone-800">{meta.title}</span>
                          <span className="text-[11px] text-stone-400 truncate">{meta.subtitle}</span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
              <BranchSwitcher {...branchSelection} />
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsNotificationsOpen(!isNotificationsOpen);
                    setIsProfileOpen(false);
                  }}
                  className="p-2 rounded-full bg-stone-100 border border-stone-200 text-stone-600 hover:bg-stone-200/70 transition relative"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="w-2 h-2 bg-blue-600 rounded-full absolute top-1.5 right-1.5" />
                  )}
                </button>
                {isNotificationsOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-2rem)] origin-top-right bg-white border border-stone-200 rounded-xl shadow-lg py-1.5 z-50 text-xs">
                    <div className="px-3 py-2 border-b border-stone-100 flex items-center justify-between">
                      <span className="font-semibold text-stone-800">
                        Notifications ({unreadCount})
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
                          }
                          className="text-[11px] text-blue-600 hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-stone-100">
                      {notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setNotifications((prev) =>
                              prev.map((item) =>
                                item.id === n.id ? { ...item, unread: false } : item
                              )
                            );
                            setIsNotificationsOpen(false);
                            router.push(n.href);
                          }}
                          className={`w-full text-left px-3 py-2.5 hover:bg-stone-50 transition flex flex-col gap-0.5 ${
                            n.unread ? "bg-blue-50/40" : ""
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-stone-800">{n.title}</span>
                            <span className="text-[10px] text-stone-400 shrink-0">{n.time}</span>
                          </div>
                          <span className="text-[11px] text-stone-500">{n.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen(!isProfileOpen);
                    setIsNotificationsOpen(false);
                  }}
                  className="w-8 h-8 rounded-full bg-stone-100 border border-stone-200 hover:bg-stone-200/70 flex items-center justify-center text-stone-600 transition"
                  aria-label="Profile menu"
                >
                  <User className="w-4 h-4" />
                </button>
                {isProfileOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 max-w-[calc(100vw-2rem)] origin-top-right bg-white border border-stone-200 rounded-xl shadow-lg py-1.5 z-50 text-xs">
                    <div className="px-3 py-2 border-b border-stone-100">
                      <p className="font-semibold text-stone-800">{user.name}</p>
                      <p className="text-[11px] text-stone-400">{user.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsProfileOpen(false);
                        setIsProfileModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-stone-700 hover:bg-stone-50 transition text-left"
                    >
                      <User className="w-3.5 h-3.5 text-stone-500" />
                      My Profile
                    </button>
                    <form action={logoutAction}>
                      <button
                        type="submit"
                        className="w-full flex items-center gap-2 px-3 py-2 text-rose-600 hover:bg-rose-50 transition"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Logout
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="p-4 flex flex-col gap-3">
            {children}
          </div>
        </div>
      </AdminUserContext.Provider></AdminLayout>

      {/* Profile Modal */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl border border-stone-200 shadow-xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200 bg-stone-50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-semibold">
                  {personal.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-stone-800">{personal.name}</h2>
                  <p className="text-[11px] text-stone-500">{personal.designation}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(false)}
                className="p-1 rounded hover:bg-stone-200 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-stone-200 bg-stone-50/50 px-4 gap-2 text-xs">
              {[
                { id: "personal", label: "Personal", icon: User },
                { id: "school", label: "School", icon: Building2 },
                { id: "security", label: "Security", icon: ShieldCheck },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setProfileTab(t.id as typeof profileTab)}
                  className={`flex items-center gap-1.5 py-2.5 px-2 border-b-2 font-medium transition ${
                    profileTab === t.id
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-stone-500 hover:text-stone-700"
                  }`}
                >
                  <t.icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-4 text-xs">
              {profileSavedMsg && (
                <div className="mb-3 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-2 rounded-lg flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{profileSavedMsg}</span>
                </div>
              )}

              {profileTab === "personal" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setProfileSavedMsg("Personal details updated.");
                    setTimeout(() => setProfileSavedMsg(""), 2500);
                  }}
                  className="flex flex-col gap-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-stone-600 font-medium mb-1">Full Name</label>
                      <input
                        type="text"
                        value={personal.name}
                        onChange={(e) => setPersonal({ ...personal, name: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-600 font-medium mb-1">Designation</label>
                      <input
                        type="text"
                        value={personal.designation}
                        onChange={(e) => setPersonal({ ...personal, designation: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-600 font-medium mb-1">Email</label>
                      <input
                        type="email"
                        value={personal.email}
                        onChange={(e) => setPersonal({ ...personal, email: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-600 font-medium mb-1">Phone</label>
                      <input
                        type="text"
                        value={personal.phone}
                        onChange={(e) => setPersonal({ ...personal, phone: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={() => setIsProfileModalOpen(false)}
                      className="px-3 py-1.5 rounded border border-stone-200 text-stone-700 hover:bg-stone-50"
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 font-medium"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Save Changes
                    </button>
                  </div>
                </form>
              )}

              {profileTab === "school" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setProfileSavedMsg("School details updated.");
                    setTimeout(() => setProfileSavedMsg(""), 2500);
                  }}
                  className="flex flex-col gap-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-stone-600 font-medium mb-1">School Name</label>
                      <input
                        type="text"
                        value={school.schoolName}
                        onChange={(e) => setSchool({ ...school, schoolName: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-600 font-medium mb-1">UDISE Code</label>
                      <input
                        type="text"
                        value={school.udiseCode}
                        onChange={(e) => setSchool({ ...school, udiseCode: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-600 font-medium mb-1">Academic Year</label>
                      <input
                        type="text"
                        value={school.academicYear}
                        onChange={(e) => setSchool({ ...school, academicYear: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-600 font-medium mb-1">Address</label>
                      <input
                        type="text"
                        value={school.address}
                        onChange={(e) => setSchool({ ...school, address: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={() => setIsProfileModalOpen(false)}
                      className="px-3 py-1.5 rounded border border-stone-200 text-stone-700 hover:bg-stone-50"
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 font-medium"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Save School Info
                    </button>
                  </div>
                </form>
              )}

              {profileTab === "security" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!security.newPassword || security.newPassword !== security.confirmPassword) {
                      setProfileSavedMsg("New passwords do not match.");
                      return;
                    }
                    setSecurity({ currentPassword: "", newPassword: "", confirmPassword: "" });
                    setProfileSavedMsg("Password updated successfully.");
                    setTimeout(() => setProfileSavedMsg(""), 2500);
                  }}
                  className="flex flex-col gap-3"
                >
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Current Password</label>
                    <input
                      type="password"
                      value={security.currentPassword}
                      onChange={(e) => setSecurity({ ...security, currentPassword: e.target.value })}
                      placeholder="••••••••"
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-stone-600 font-medium mb-1">New Password</label>
                      <input
                        type="password"
                        value={security.newPassword}
                        onChange={(e) => setSecurity({ ...security, newPassword: e.target.value })}
                        placeholder="••••••••"
                        className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-600 font-medium mb-1">Confirm Password</label>
                      <input
                        type="password"
                        value={security.confirmPassword}
                        onChange={(e) => setSecurity({ ...security, confirmPassword: e.target.value })}
                        placeholder="••••••••"
                        className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={() => setIsProfileModalOpen(false)}
                      className="px-3 py-1.5 rounded border border-stone-200 text-stone-700 hover:bg-stone-50"
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded bg-stone-800 text-white hover:bg-stone-900 font-medium"
                    >
                      Update Password
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
