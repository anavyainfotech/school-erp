"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { Users, UserCheck, UserX, Clock, Search, ChevronDown, Check } from "lucide-react";

function CustomSelect({
  value,
  onChange,
  options,
  className = "",
}: {
  value: string;
  onChange: (val: string) => void;
  options: { label: string; value: string }[];
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedLabel = options.find((o) => o.value === value)?.label ?? value;

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-2 px-3 py-1.5 text-xs font-medium bg-white border border-stone-200 rounded text-stone-700 hover:bg-stone-50 focus:outline-none focus:ring-2 focus:ring-stone-300 transition"
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-stone-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute left-0 mt-1 w-full min-w-[130px] bg-white border border-stone-200 rounded shadow-lg py-1 z-50 max-h-56 overflow-y-auto">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-1.5 text-xs text-left transition ${
                  isSelected ? "bg-blue-50 text-blue-700 font-medium" : "text-stone-700 hover:bg-stone-100"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="w-3 h-3 text-blue-600 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

type StaffStatus = "Present" | "Late" | "Absent" | "On Leave";

type StaffMember = {
  id: string;
  empId: string;
  name: string;
  role: string;
  checkIn: string;
  checkOut: string;
  hours: string;
  source: "Biometric" | "Mobile App" | "-";
  status: StaffStatus;
};

type LeaveRequest = {
  id: string;
  empId: string;
  name: string;
  role: string;
  dates: string;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
};

const STAFF_LOGS: StaffMember[] = [
  { id: "1", empId: "EMP-101", name: "R. K. Sharma", role: "Senior Maths Teacher", checkIn: "07:55 AM", checkOut: "02:15 PM", hours: "6h 20m", source: "Biometric", status: "Present" },
  { id: "2", empId: "EMP-102", name: "Priya Nair", role: "Science Teacher", checkIn: "08:02 AM", checkOut: "02:10 PM", hours: "6h 08m", source: "Biometric", status: "Present" },
  { id: "3", empId: "EMP-103", name: "Amit Verma", role: "English Teacher", checkIn: "08:25 AM", checkOut: "-", hours: "In Campus", source: "Mobile App", status: "Late" },
  { id: "4", empId: "EMP-104", name: "Sunita Rao", role: "Hindi Teacher", checkIn: "-", checkOut: "-", hours: "-", source: "-", status: "On Leave" },
  { id: "5", empId: "EMP-105", name: "Neha Gupta", role: "Computer Teacher", checkIn: "07:50 AM", checkOut: "02:20 PM", hours: "6h 30m", source: "Biometric", status: "Present" },
  { id: "6", empId: "EMP-106", name: "Rajesh Kumar", role: "Accountant", checkIn: "08:00 AM", checkOut: "03:00 PM", hours: "7h 00m", source: "Biometric", status: "Present" },
];

const INITIAL_LEAVES: LeaveRequest[] = [
  { id: "1", empId: "EMP-104", name: "Sunita Rao", role: "Hindi Teacher", dates: "04 Dec 2026 (1 Day)", reason: "Family function", status: "Pending" },
  { id: "2", empId: "EMP-108", name: "Vikram Joshi", role: "Sports Coach", dates: "05 Dec - 06 Dec (2 Days)", reason: "Medical checkup", status: "Pending" },
];

export default function StaffAttendancePage() {
  const [date, setDate] = useState("2026-12-04");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [leaves, setLeaves] = useState<LeaveRequest[]>(INITIAL_LEAVES);

  const filtered = useMemo(() => {
    return STAFF_LOGS.filter((s) => {
      const q = searchQuery.toLowerCase();
      const matchSearch = s.name.toLowerCase().includes(q) || s.empId.toLowerCase().includes(q) || s.role.toLowerCase().includes(q);
      const matchStatus = statusFilter === "All" || s.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [searchQuery, statusFilter]);

  const counts = useMemo(() => {
    return {
      total: STAFF_LOGS.length,
      present: STAFF_LOGS.filter((s) => s.status === "Present").length,
      late: STAFF_LOGS.filter((s) => s.status === "Late").length,
      absentOrLeave: STAFF_LOGS.filter((s) => s.status === "Absent" || s.status === "On Leave").length,
    };
  }, []);

  const handleLeaveAction = (id: string, status: "Approved" | "Rejected") => {
    setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
  };

  return (
    <div className="flex flex-col gap-3">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
        {[
          { label: "Total Staff", value: `${counts.total}`, icon: Users, color: "text-blue-600" },
          { label: "Present Today", value: `${counts.present}`, icon: UserCheck, color: "text-emerald-600" },
          { label: "Late Check-ins", value: `${counts.late}`, icon: Clock, color: "text-amber-600" },
          { label: "Absent / On Leave", value: `${counts.absentOrLeave}`, icon: UserX, color: "text-red-600" },
        ].map((stat, idx) => (
          <div key={idx} className="bg-stone-100 p-4 rounded-xl border border-stone-200 flex items-center justify-between">
            <div>
              <p className="text-xs text-stone-500">{stat.label}</p>
              <p className="text-lg font-semibold text-stone-800 mt-0.5">{stat.value}</p>
            </div>
            <div className={`p-2 rounded-full bg-stone-200 ${stat.color}`}>
              <stat.icon className="w-4 h-4" />
            </div>
          </div>
        ))}
      </div>

      {/* Controls Bar */}
      <div className="bg-stone-100 p-3 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search staff, ID, role..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300 w-52"
            />
          </div>
          <CustomSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: "All Status", value: "All" },
              { label: "Present", value: "Present" },
              { label: "Late", value: "Late" },
              { label: "Absent", value: "Absent" },
              { label: "On Leave", value: "On Leave" },
            ]}
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-stone-200 rounded text-stone-700 focus:outline-none focus:ring-2 focus:ring-stone-300"
          />
        </div>
      </div>

      {/* Read-Only Biometric / Punch Logs Table */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200">
        <div className="mb-2.5">
          <h2 className="text-sm font-bold text-stone-800">Daily Biometric & Punch Logs</h2>
          <p className="text-[11px] text-stone-500">Auto-synced from biometric devices and staff app</p>
        </div>
        <div className="overflow-x-auto bg-white rounded border border-stone-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase bg-stone-50">
                <th className="py-2.5 px-3">Emp ID</th>
                <th className="py-2.5 px-3">Staff Name</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Check-In</th>
                <th className="py-2.5 px-3">Check-Out</th>
                <th className="py-2.5 px-3">Hours</th>
                <th className="py-2.5 px-3">Source</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs text-stone-700">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-stone-50/80 transition">
                  <td className="py-2.5 px-3 font-medium text-stone-500">{s.empId}</td>
                  <td className="py-2.5 px-3 font-semibold text-stone-800">{s.name}</td>
                  <td className="py-2.5 px-3 text-stone-600">{s.role}</td>
                  <td className="py-2.5 px-3 text-stone-600">{s.checkIn}</td>
                  <td className="py-2.5 px-3 text-stone-600">{s.checkOut}</td>
                  <td className="py-2.5 px-3 text-stone-500">{s.hours}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-600 text-[10px] font-medium">
                      {s.source}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        s.status === "Present"
                          ? "bg-emerald-50 text-emerald-700"
                          : s.status === "Late"
                          ? "bg-amber-50 text-amber-700"
                          : s.status === "On Leave"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Leave Approval Queue */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200 flex flex-col gap-2.5">
        <div>
          <h3 className="text-sm font-bold text-stone-800">Leave Approval Queue</h3>
          <p className="text-[11px] text-stone-500">Approve or reject staff leave applications</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {leaves.map((l) => (
            <div key={l.id} className="p-3 rounded bg-white border border-stone-200/80 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-stone-800">
                  {l.name} <span className="text-stone-400 font-normal">• {l.role}</span>
                </p>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  {l.dates} — {l.reason}
                </p>
              </div>
              {l.status === "Pending" ? (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleLeaveAction(l.id, "Approved")}
                    className="px-2 py-1 text-[10px] font-medium bg-emerald-600 text-white rounded hover:bg-emerald-700 transition"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLeaveAction(l.id, "Rejected")}
                    className="px-2 py-1 text-[10px] font-medium bg-red-50 text-red-600 border border-red-200 rounded hover:bg-red-100 transition"
                  >
                    Reject
                  </button>
                </div>
              ) : (
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-medium shrink-0 ${
                    l.status === "Approved" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
                  }`}
                >
                  {l.status}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
