"use client";

import { useState, useMemo, useEffect } from "react";
import Holidays from "date-holidays";
import Masonry from "react-masonry-css";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Search, User, Users, GraduationCap, IndianRupee, ChevronLeft, ChevronRight, Bell } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, addDays, subDays, startOfDay } from "date-fns";

const BASE_CLASSES = [
  { className: "Class 1", base: 95 },
  { className: "Class 2", base: 98 },
  { className: "Class 3", base: 88 },
  { className: "Class 4", base: 92 },
  { className: "Class 5", base: 99 },
  { className: "Class 6", base: 85 },
  { className: "Class 7", base: 94 },
  { className: "Class 8", base: 91 },
  { className: "Class 9", base: 89 },
  { className: "Class 10", base: 96 },
];

const RECENT_ACTIVITIES = [
  {
    title: "Fee payment received from Class 10-A",
    date: "10 mins ago",
    tag: "Finance",
  },
  {
    title: "New student admission registered (Class 6)",
    date: "45 mins ago",
    tag: "Admission",
  },
  {
    title: "Teacher attendance marked for morning shift",
    date: "2 hours ago",
    tag: "Attendance",
  },
];

const NOTICES = [
  {
    title: "Winter Vacation & Holiday Circular",
    date: "03 Dec 2026",
    tag: "Holiday",
  },
  {
    title: "Half-Yearly Exam Schedule Released",
    date: "01 Dec 2026",
    tag: "Exam",
  },
  {
    title: "Parent-Teacher Meeting Reminder",
    date: "28 Nov 2026",
    tag: "General",
  },
];

const TRANSPORT_BUSES = [
  {
    route: "Route #1 (North City)",
    busNo: "UP-32-AB-1234",
    status: "In Transit",
    occupancy: "42 / 45",
    tag: "Active",
  },
  {
    route: "Route #2 (Station Road)",
    busNo: "UP-32-CD-5678",
    status: "Arrived at School",
    occupancy: "38 / 40",
    tag: "Parked",
  },
  {
    route: "Route #3 (Civil Lines)",
    busNo: "UP-32-EF-9012",
    status: "In Transit",
    occupancy: "40 / 45",
    tag: "Active",
  },
];

const PENDING_FEES = [
  {
    className: "Class 10-A",
    students: 6,
    amount: "₹ 48,000",
    dueDate: "Overdue 5d",
    tag: "Overdue",
  },
  {
    className: "Class 8-B",
    students: 9,
    amount: "₹ 63,000",
    dueDate: "Due Today",
    tag: "Due",
  },
  {
    className: "Class 6-A",
    students: 4,
    amount: "₹ 24,000",
    dueDate: "Due in 3d",
    tag: "Upcoming",
  },
];

function getAttendanceForDate(date: Date) {
  const daySeed = Math.abs(Math.floor(startOfDay(date).getTime() / (1000 * 60 * 60 * 24)));
  return BASE_CLASSES.map((item, idx) => {
    const delta = ((daySeed + idx * 3) % 11) - 5;
    const pct = Math.min(100, Math.max(60, item.base + delta));
    return {
      className: item.className,
      height: `${pct}%`,
      count: `${pct}%`,
    };
  });
}

export default function DashboardPage() {
  const [activeItem, setActiveItem] = useState("Dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [calendarDate, setCalendarDate] = useState(() => new Date("2026-12-03T00:00:00"));
  const [attendanceDate, setAttendanceDate] = useState(() => new Date("2026-12-03T00:00:00"));
  const [today, setToday] = useState(() => new Date("2026-12-03T00:00:00"));

  useEffect(() => {
    queueMicrotask(() => {
      const now = new Date();
      setCalendarDate(now);
      setAttendanceDate(now);
      setToday(now);
    });
  }, []);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const hd = useMemo(() => new Holidays("IN"), []);

  const holidays = useMemo(() => {
    const year = calendarDate.getFullYear();
    return hd.getHolidays(year).map((h) => ({
      date: new Date(h.date),
      name: h.name,
    }));
  }, [hd, calendarDate]);

  const days = useMemo(() => {
    const start = startOfMonth(calendarDate);
    const end = endOfMonth(calendarDate);
    return eachDayOfInterval({ start, end });
  }, [calendarDate]);

  const classAttendance = useMemo(() => getAttendanceForDate(attendanceDate), [attendanceDate]);

  const isAttendanceToday = isSameDay(attendanceDate, today);

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-2 items-start">
            {/* Left Column: Stats + Charts + Activity */}
            <div className="w-full flex flex-col gap-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
                {[
                  {
                    title: "Total Students",
                    value: "1,240",
                    icon: Users,
                    color: "text-blue-600",
                    trend: "+4.2% from last month",
                  },
                  {
                    title: "Total Teachers",
                    value: "68",
                    icon: GraduationCap,
                    color: "text-emerald-600",
                    trend: "2 on leave today",
                  },
                  {
                    title: "Fee Collected",
                    value: "₹8.4L / ₹10L",
                    icon: IndianRupee,
                    color: "text-amber-600",
                    trend: "84% of monthly target",
                  },
                  {
                    title: "Today's Attendance",
                    value: "93.2%",
                    icon: User,
                    color: "text-purple-600",
                    trend: isAttendanceToday ? "Updated 15 mins ago" : format(attendanceDate, "dd MMM yyyy"),
                  },
                ].map((stat, i) => (
                  <div key={i} className="bg-stone-100 p-4 rounded-xl border border-stone-200">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm text-stone-500">{stat.title}</p>
                      <div className={`p-2 rounded-full bg-stone-200 ${stat.color}`}>
                        <stat.icon className="w-4 h-4" />
                      </div>
                    </div>
                    <h3 className="text-2xl font-semibold text-stone-800">
                      {stat.value.split(" / ")[0]}
                      {stat.value.includes("/") && (
                        <span className="text-sm font-semibold text-stone-500"> / {stat.value.split(" / ")[1]}</span>
                      )}
                    </h3>
                    {stat.trend && (
                      <p className="text-[10px] text-blue-600 font-medium mt-1">
                        {stat.trend}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Side-by-Side Grid for Fee Trend Chart and Recent Activity */}
              <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-2">
                {/* Financial & Fee Collection Line Graph Widget */}
                <div className="w-full bg-stone-100 p-5 rounded-xl border border-stone-200 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-sm font-bold text-stone-800">Fee Collection Trend (Monthly)</h3>
                        <p className="text-[11px] text-stone-500">Collection amount progression over months</p>
                      </div>
                    </div>

                    {/* Vertical Line Graph Container */}
                    <div className="h-64 relative flex items-end justify-between px-6 pt-8 pb-4 border-b border-stone-200">
                      {/* Background Grid Lines */}
                      <div className="absolute inset-0 flex flex-col justify-between pointer-events-none px-6 py-4 opacity-40">
                        <div className="border-b border-stone-200 w-full text-[10px] text-stone-400">₹ 50L</div>
                        <div className="border-b border-stone-200 w-full text-[10px] text-stone-400">₹ 40L</div>
                        <div className="border-b border-stone-200 w-full text-[10px] text-stone-400">₹ 30L</div>
                        <div className="border-b border-stone-200 w-full text-[10px] text-stone-400">₹ 20L</div>
                      </div>

                      {/* SVG Line Graph with Area Fill */}
                      <svg className="absolute inset-x-6 inset-y-4 w-[calc(100%-3rem)] h-[calc(100%-2rem)] overflow-visible pointer-events-none" viewBox="0 0 500 200" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="feeTrendGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M 25,140 C 85,140 85,100 145,100 C 205,100 205,160 265,160 C 325,160 325,80 385,80 C 430,80 430,50 475,50 L 475,200 L 25,200 Z"
                          fill="url(#feeTrendGradient)"
                        />
                        <path
                          d="M 25,140 C 85,140 85,100 145,100 C 205,100 205,160 265,160 C 325,160 325,80 385,80 C 430,80 430,50 475,50"
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>

                      {/* Data Points with Tooltips (Dots Removed) */}
                      {[
                        { month: "Aug", amount: "₹ 38.5 L", height: "40%" },
                        { month: "Sep", amount: "₹ 44.2 L", height: "60%" },
                        { month: "Oct", amount: "₹ 41.0 L", height: "48%" },
                        { month: "Nov", amount: "₹ 46.8 L", height: "75%" },
                        { month: "Dec", amount: "₹ 49.5 L", height: "88%" },
                      ].map((item, idx) => (
                        <div key={idx} className="z-10 flex flex-col items-center group relative cursor-pointer h-full justify-center">
                          <span className="absolute -top-3 opacity-0 group-hover:opacity-100 transition-opacity bg-stone-800 text-white text-[10px] px-1.5 py-0.5 rounded shadow whitespace-nowrap">
                            {item.amount}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* X-Axis Labels */}
                  <div className="flex justify-between text-[11px] text-stone-600 font-medium mt-3 px-4">
                    <span>August</span>
                    <span>September</span>
                    <span>October</span>
                    <span>November</span>
                    <span>December</span>
                  </div>
                </div>

                {/* Recent Activity Card with Notice Board UI Style */}
                <div className="w-full bg-stone-100 p-4 rounded-xl border border-stone-200 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-stone-800">Recent Activity</h3>
                    <span className="text-[10px] font-medium text-stone-500 bg-stone-200 px-2 py-0.5 rounded-md">
                      Live
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    {RECENT_ACTIVITIES.map((activity, index) => (
                      <div
                        key={index}
                        className="p-2.5 rounded-lg bg-white border border-stone-200/80 flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-semibold text-blue-600">
                            {activity.tag}
                          </span>
                          <span className="text-[10px] text-stone-500">{activity.date}</span>
                        </div>
                        <p className="text-xs font-medium text-stone-800 leading-snug">
                          {activity.title}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pending Fees & Defaulters Widget */}
              <div className="w-full bg-stone-100 p-4 rounded-xl border border-stone-200 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-stone-800">Pending Fees</h3>
                    <p className="text-[11px] text-stone-500">Class-wise due fee summary</p>
                  </div>
                  <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                    Total Due: ₹ 1,35,000
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {PENDING_FEES.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-white border border-stone-200/80 flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold text-blue-600">
                          {item.className}
                        </span>
                        <span
                          className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                            item.tag === "Overdue"
                              ? "bg-red-50 text-red-600"
                              : item.tag === "Due"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-stone-100 text-stone-600"
                          }`}
                        >
                          {item.dueDate}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-0.5">
                        <p className="text-xs font-semibold text-stone-800">
                          {item.amount}
                        </p>
                        <span className="text-[10px] text-stone-500 font-medium">
                          {item.students} students
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Narrower Calendar with Holiday Tooltip + Notice Board right below */}
            <div className="w-full flex flex-col gap-2">
              <div className="w-full bg-stone-100 p-4 rounded-xl border border-stone-200 min-h-[300px] flex flex-col">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <button
                      onClick={() => setCalendarDate(subMonths(calendarDate, 1))}
                      className="p-1.5 hover:bg-stone-200 rounded"
                    >
                      <ChevronLeft className="w-4 h-4 text-stone-600" />
                    </button>
                    <h2 className="font-bold text-sm text-stone-800">{format(calendarDate, "MMMM yyyy")}</h2>
                    <button
                      onClick={() => setCalendarDate(addMonths(calendarDate, 1))}
                      className="p-1.5 hover:bg-stone-200 rounded"
                    >
                      <ChevronRight className="w-4 h-4 text-stone-600" />
                    </button>
                  </div>
                  <div className="grid grid-cols-7 text-center text-xs text-stone-500 mb-2">
                    {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                      <div key={d}>{d}</div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {days.map((day, i) => {
                      const dayHolidays = holidays.filter((h) => isSameDay(h.date, day));
                      const isHoliday = dayHolidays.length > 0;
                      const holidayNames = dayHolidays.map((h) => h.name).join(", ");
                      const isToday = isSameDay(today, day);

                      return (
                        <div
                          key={i}
                          title={isHoliday ? holidayNames : undefined}
                          className={`relative group text-center py-2 text-xs rounded-full ${isToday
                            ? "bg-blue-600 text-white font-bold"
                            : isHoliday
                              ? "bg-red-100 text-red-700 font-bold cursor-pointer"
                              : "text-stone-700"
                            }`}
                        >
                          {format(day, "d")}

                          {/* Festival / Holiday Tooltip */}
                          {isHoliday && (
                            <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-20 whitespace-nowrap rounded-md bg-stone-800 px-2 py-1 text-[10px] font-medium text-white shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                              {holidayNames}
                              <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-stone-800" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Notice Board right below Calendar */}
              <div className="w-full bg-stone-100 p-4 rounded-xl border border-stone-200 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-stone-800">Notice Board</h3>
                  <span className="text-[10px] font-medium text-stone-500 bg-stone-200 px-2 py-0.5 rounded-md">
                    Latest
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  {NOTICES.map((notice, index) => (
                    <div
                      key={index}
                      className="p-2.5 rounded-lg bg-white border border-stone-200/80 flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold text-blue-600">
                          {notice.tag}
                        </span>
                        <span className="text-[10px] text-stone-500">{notice.date}</span>
                      </div>
                      <p className="text-xs font-medium text-stone-800 leading-snug">
                        {notice.title}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Transport & Bus Status Widget */}
              <div className="w-full bg-stone-100 p-4 rounded-xl border border-stone-200 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-stone-800">Fleet & Transport Status</h3>
                  <span className="text-[10px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                    GPS Live
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  {TRANSPORT_BUSES.map((bus, index) => (
                    <div
                      key={index}
                      className="p-2.5 rounded-lg bg-white border border-stone-200/80 flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold text-blue-600">
                          {bus.busNo}
                        </span>
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${bus.tag === 'Active' ? 'bg-blue-50 text-blue-700' : 'bg-stone-100 text-stone-600'}`}>
                          {bus.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-0.5">
                        <p className="text-xs font-medium text-stone-800 leading-snug">
                          {bus.route}
                        </p>
                        <span className="text-[10px] text-stone-500 font-medium">
                          Seats: {bus.occupancy}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
    </div>
  );
}