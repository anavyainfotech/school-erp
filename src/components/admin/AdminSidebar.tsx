"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutGrid, 
  UserPlus, 
  Users, 
  UserCheck, 
  GraduationCap, 
  TrendingUp, 
  FileText, 
  CreditCard, 
  MessageSquare, 
  CalendarCheck, 
  BarChart3, 
  BookOpen, 
  Award, 
  Book, 
  Calendar, 
  Receipt, 
  UserCog, 
  DollarSign, 
  PieChart, 
  Bell, 
  Settings, 
  PanelLeftClose, 
  PanelRightClose,
  Clock,
  Bus
} from "lucide-react";

export function AdminSidebar({ activeItem, setActiveItem }: { activeItem: string, setActiveItem: (name: string) => void }) {
  const [isOpen, setIsOpen] = useState(true);
  const pathname = usePathname();

  const categories = [
    {
      title: "Overview",
      items: [
        { name: "Dashboard", icon: LayoutGrid },
      ]
    },
    {
      title: "Students",
      items: [
        { name: "Admission Enquiry", icon: UserPlus },
        { name: "All Students", icon: Users },
        { name: "New Admission", icon: UserCheck },
        { name: "Passed Out", icon: GraduationCap },
        { name: "Promotion", icon: TrendingUp },
      ]
    },
    {
      title: "Fees & Finance",
      items: [
        { name: "Fee Structure", icon: FileText },
        { name: "Fee Collection", icon: CreditCard },
        { name: "WhatsApp Reminder", icon: MessageSquare },
        { name: "Expenses", icon: Receipt },
      ]
    },
    {
      title: "Academics",
      items: [
        { name: "Attendance", icon: CalendarCheck },
        { name: "Attendance Report", icon: BarChart3 },
        { name: "Exams", icon: BookOpen },
        { name: "Class Results", icon: Award },
        { name: "Subjects", icon: Book },
        { name: "Timetable", icon: Clock },
        { name: "Exam Schedule", icon: Calendar },
      ]
    },
    {
      title: "Staff & Payroll",
      items: [
        { name: "Staff Management", icon: UserCog },
        { name: "Staff Attendance", icon: CalendarCheck },
        { name: "Salary Management", icon: DollarSign },
        { name: "Salary Report", icon: PieChart },
      ]
    },
    {
      title: "Communication",
      items: [
        { name: "Notices", icon: Bell },
      ]
    },
    {
      title: "Operations",
      items: [
        { name: "Transport", icon: Bus },
      ]
    }
  ];

  return (
    <aside className={`p-4 pb-2 transition-all duration-300 flex flex-col h-screen sticky top-0 ${isOpen ? "w-64" : "w-20"}`}>
      {/* Fixed Top Header */}
      <div className={`flex pb-3 border-b border-stone-200 shrink-0 ${isOpen ? "items-center gap-1" : "flex-col items-center gap-2"}`}>
        {isOpen && <Link
          href="/admin/dashboard"
          data-tooltip="Deep Light International School"
          aria-label="Deep Light International School dashboard"
          className={`flex min-w-0 items-center gap-2 rounded focus-visible:outline-2 focus-visible:outline-blue-700 ${isOpen ? "flex-1" : ""}`}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </span>
          {isOpen && (
            <span className="min-w-0 text-stone-800">
              <span className="block text-[13px] font-semibold leading-5">Deep Light</span>
              <span className="block whitespace-nowrap text-[11px] leading-4 text-stone-600">International School</span>
            </span>
          )}
        </Link>}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`group shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${isOpen ? "rounded p-1 text-stone-600 hover:bg-stone-200/50" : "relative flex h-9 w-9 items-center justify-center rounded-lg bg-blue-700 text-white hover:bg-stone-200/50 hover:text-stone-600 focus-visible:bg-stone-200/50 focus-visible:text-stone-600"}`}
          aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
          aria-expanded={isOpen}
          data-tooltip={isOpen ? "Close Sidebar" : "Open Sidebar"}
        >
          {isOpen ? (
            <PanelLeftClose className="w-5 h-5" aria-hidden="true" />
          ) : (
            <>
              <GraduationCap className="h-5 w-5 transition-opacity group-hover:opacity-0 group-focus-visible:opacity-0" aria-hidden="true" />
              <PanelRightClose className="absolute h-5 w-5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true" />
            </>
          )}
        </button>
      </div>

      {/* Scrollable Middle Content with Hidden Scrollbar */}
      <nav 
        className="mt-3 space-y-4 flex-1 overflow-y-auto pr-1"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <style jsx>{`
          nav::-webkit-scrollbar {
            display: none;
          }
        `}</style>

        {categories.map((category) => (
          <div key={category.title} className="space-y-1">
            {isOpen && (
              <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider px-2 mb-1">
                {category.title}
              </h3>
            )}
            {category.items.map((item) => {
              const Icon = item.icon;
              const href = `/admin/${item.name.toLowerCase().replace(/\s+/g, "-")}`;
              const isActive = pathname === href;
              return (
                <Link
                  key={item.name}
                  href={href}
                  onClick={() => setActiveItem(item.name)}
                  className={`flex items-center p-2 rounded cursor-pointer transition-colors ${
                    isActive ? "bg-blue-700 font-medium text-white" : "text-stone-600 hover:bg-stone-200/50"
                  } ${isOpen ? "gap-3" : "justify-center"}`}
                  data-tooltip={!isOpen ? item.name : undefined}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? "text-white" : "text-stone-700"}`} />
                  {isOpen && <span className="text-sm whitespace-nowrap overflow-hidden text-ellipsis">{item.name}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Fixed Bottom Settings & Notification */}
      <div className={`pt-1 border-t border-stone-200 shrink-0 mt-1 flex ${isOpen ? "items-center justify-between" : "flex-col items-center"}`}>
        <Link
          href="/admin/settings"
          className={`flex items-center p-2 rounded cursor-pointer transition-colors text-stone-600 hover:bg-stone-200/50 ${
            isOpen ? "gap-3 w-full" : "justify-center"
          }`}
          data-tooltip={!isOpen ? "Settings" : undefined}
        >
          <Settings className="w-5 h-5 text-stone-700 shrink-0" />
          {isOpen && <span className="text-sm whitespace-nowrap overflow-hidden text-ellipsis">Settings</span>}
        </Link>
      </div>
    </aside>
  );
}
