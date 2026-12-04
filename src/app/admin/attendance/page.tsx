"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { Users, CheckCircle2, Clock, Percent, Search, ChevronDown, Check, Eye, X } from "lucide-react";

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

type ClassAttendanceSummary = {
  id: string;
  className: string;
  teacher: string;
  total: number;
  present: number;
  absent: number;
  status: "Marked" | "Pending";
  markedAt: string;
};

const CLASS_SUMMARIES: ClassAttendanceSummary[] = [
  { id: "1", className: "Class 10 - A", teacher: "R. K. Sharma", total: 42, present: 39, absent: 3, status: "Marked", markedAt: "08:45 AM" },
  { id: "2", className: "Class 9 - A", teacher: "Priya Nair", total: 40, present: 37, absent: 3, status: "Marked", markedAt: "08:50 AM" },
  { id: "3", className: "Class 8 - B", teacher: "Amit Verma", total: 38, present: 0, absent: 0, status: "Pending", markedAt: "-" },
  { id: "4", className: "Class 6 - A", teacher: "Sunita Rao", total: 44, present: 41, absent: 3, status: "Marked", markedAt: "08:40 AM" },
  { id: "5", className: "Class 5 - A", teacher: "Neha Gupta", total: 36, present: 0, absent: 0, status: "Pending", markedAt: "-" },
];

export default function AttendanceMonitorPage() {
  const [date, setDate] = useState("2026-12-04");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedClass, setSelectedClass] = useState<ClassAttendanceSummary | null>(null);

  const filtered = useMemo(() => {
    return CLASS_SUMMARIES.filter((c) => {
      const q = searchQuery.toLowerCase();
      const matchSearch = c.className.toLowerCase().includes(q) || c.teacher.toLowerCase().includes(q);
      const matchStatus = statusFilter === "All" || c.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [searchQuery, statusFilter]);

  const markedCount = CLASS_SUMMARIES.filter((c) => c.status === "Marked").length;
  const pendingCount = CLASS_SUMMARIES.filter((c) => c.status === "Pending").length;
  const totalPresent = CLASS_SUMMARIES.reduce((acc, c) => acc + c.present, 0);
  const totalMarkedStudents = CLASS_SUMMARIES.filter((c) => c.status === "Marked").reduce((acc, c) => acc + c.total, 0);
  const overallPct = totalMarkedStudents > 0 ? Math.round((totalPresent / totalMarkedStudents) * 100) : 0;

  return (
    <div className="flex flex-col gap-3">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
        {[
          { label: "Total Classes", value: `${CLASS_SUMMARIES.length} Classes`, icon: Users, color: "text-blue-600" },
          { label: "Marked Today", value: `${markedCount} Classes`, icon: CheckCircle2, color: "text-emerald-600" },
          { label: "Pending Classes", value: `${pendingCount} Pending`, icon: Clock, color: "text-amber-600" },
          { label: "Overall Attendance", value: `${overallPct}%`, icon: Percent, color: "text-purple-600" },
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
              placeholder="Search class or teacher..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300 w-52"
            />
          </div>
          <CustomSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: "All Status", value: "All" },
              { label: "Marked", value: "Marked" },
              { label: "Pending", value: "Pending" },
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

      {/* Class-wise Attendance Monitor Table */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200">
        <div className="overflow-x-auto bg-white rounded border border-stone-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase bg-stone-50">
                <th className="py-2.5 px-3">Class</th>
                <th className="py-2.5 px-3">Class Teacher</th>
                <th className="py-2.5 px-3">Total</th>
                <th className="py-2.5 px-3">Present</th>
                <th className="py-2.5 px-3">Absent</th>
                <th className="py-2.5 px-3">Marked At</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs text-stone-700">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-stone-50/80 transition">
                  <td className="py-2.5 px-3 font-semibold text-stone-800">{c.className}</td>
                  <td className="py-2.5 px-3 text-stone-600">{c.teacher}</td>
                  <td className="py-2.5 px-3">{c.total}</td>
                  <td className="py-2.5 px-3 text-emerald-700 font-medium">{c.status === "Marked" ? c.present : "-"}</td>
                  <td className="py-2.5 px-3 text-red-600 font-medium">{c.status === "Marked" ? c.absent : "-"}</td>
                  <td className="py-2.5 px-3 text-stone-500">{c.markedAt}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        c.status === "Marked" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedClass(c)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-stone-100 text-stone-700 border border-stone-200 rounded hover:bg-stone-200 transition"
                    >
                      <Eye className="w-3 h-3" />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      {selectedClass && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-stone-200 w-full max-w-md p-5">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div>
                <h3 className="text-base font-bold text-stone-800">{selectedClass.className}</h3>
                <p className="text-[11px] text-stone-500">
                  Teacher: {selectedClass.teacher} • {date}
                </p>
              </div>
              <button onClick={() => setSelectedClass(null)} className="p-1 rounded hover:bg-stone-100 text-stone-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="py-4 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-stone-500">Submission Status</span>
                <span className="font-semibold text-stone-800">{selectedClass.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Total Students</span>
                <span className="font-semibold">{selectedClass.total}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Present</span>
                <span className="font-semibold">{selectedClass.status === "Marked" ? selectedClass.present : "Pending"}</span>
              </div>
              <div className="flex justify-between text-red-600">
                <span>Absent</span>
                <span className="font-semibold">{selectedClass.status === "Marked" ? selectedClass.absent : "Pending"}</span>
              </div>
            </div>
            <div className="flex justify-end pt-3 border-t border-stone-200">
              <button
                type="button"
                onClick={() => setSelectedClass(null)}
                className="px-3 py-1.5 rounded border border-stone-200 text-xs text-stone-600 hover:bg-stone-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
