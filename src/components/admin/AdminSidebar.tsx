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
  Clock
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
    }
  ];

  return (
    <aside className={`p-4 transition-all duration-300 flex flex-col h-screen sticky top-0 ${isOpen ? "w-64" : "w-20"}`}>
      {/* Fixed Top Header */}
      <div className={`flex items-center pb-3 border-b border-stone-200 shrink-0 ${isOpen ? "justify-between" : "justify-center"}`}>
        {isOpen && <h2 className="text-lg font-bold text-stone-800 whitespace-nowrap">Admin Sidebar</h2>}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`p-1 rounded hover:bg-stone-200/50 text-stone-600 ${isOpen ? "ml-auto" : "mx-auto"}`}
          title={isOpen ? "Close Sidebar" : "Open Sidebar"}
        >
          {isOpen ? <PanelLeftClose className="w-5 h-5" /> : <PanelRightClose className="w-5 h-5" />}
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
                  title={!isOpen ? item.name : undefined}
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
      <div className={`pt-3 border-t border-stone-200 shrink-0 mt-2 flex ${isOpen ? "items-center justify-between" : "flex-col gap-2 items-center"}`}>
        <div
          className={`flex items-center p-2 rounded cursor-pointer transition-colors text-stone-600 hover:bg-stone-200/50 ${
            isOpen ? "gap-3" : "justify-center"
          }`}
          title={!isOpen ? "Settings" : undefined}
        >
          <Settings className="w-5 h-5 text-stone-700 shrink-0" />
          {isOpen && <span className="text-sm whitespace-nowrap overflow-hidden text-ellipsis">Settings</span>}
        </div>
      </div>
    </aside>
  );
}
