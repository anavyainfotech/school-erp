"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { Download, Search, Percent, Calendar, AlertTriangle, Award, ChevronDown, Check } from "lucide-react";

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
        <div className="absolute left-0 mt-1 w-full min-w-[140px] bg-white border border-stone-200 rounded shadow-lg py-1 z-50 max-h-56 overflow-y-auto">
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

type MonthlyReport = {
  admNo: string;
  name: string;
  className: string;
  workingDays: number;
  present: number;
  absent: number;
  leave: number;
};

const REPORT_DATA: MonthlyReport[] = [
  { admNo: "ADM-1024", name: "Aarav Sharma", className: "Class 10", workingDays: 24, present: 23, absent: 1, leave: 0 },
  { admNo: "ADM-1041", name: "Ananya Verma", className: "Class 8", workingDays: 24, present: 21, absent: 2, leave: 1 },
  { admNo: "ADM-1055", name: "Rohan Gupta", className: "Class 5", workingDays: 24, present: 16, absent: 6, leave: 2 },
  { admNo: "ADM-1072", name: "Priya Singh", className: "Class 1", workingDays: 24, present: 24, absent: 0, leave: 0 },
  { admNo: "ADM-1088", name: "Kabir Patel", className: "Class 10", workingDays: 24, present: 17, absent: 5, leave: 2 },
  { admNo: "ADM-1095", name: "Meera Nair", className: "Class 6", workingDays: 24, present: 20, absent: 3, leave: 1 },
];

export default function AttendanceReportPage() {
  const [month, setMonth] = useState("December 2026");
  const [selectedClass, setSelectedClass] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = useMemo(() => {
    return REPORT_DATA.filter((r) => {
      const q = searchQuery.toLowerCase();
      const matchSearch = r.name.toLowerCase().includes(q) || r.admNo.toLowerCase().includes(q);
      const matchClass = selectedClass === "All" || r.className === selectedClass;
      return matchSearch && matchClass;
    });
  }, [searchQuery, selectedClass]);

  const lowAttendanceCount = REPORT_DATA.filter((r) => Math.round((r.present / r.workingDays) * 100) < 75).length;

  const handleExportCSV = (targetRows: MonthlyReport[] = filtered, fileSuffix = month.toLowerCase().replace(/\s+/g, "-")) => {
    const header = "Adm No,Student Name,Class,Working Days,Present,Absent,Leave,Percentage\n";
    const rows = targetRows
      .map((r) => `${r.admNo},${r.name},${r.className},${r.workingDays},${r.present},${r.absent},${r.leave},${Math.round((r.present / r.workingDays) * 100)}%`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance-report-${fileSuffix}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
        {[
          { label: "Monthly Avg. Attendance", value: "87.5%", icon: Percent, color: "text-blue-600" },
          { label: "Total Working Days", value: "24 Days", icon: Calendar, color: "text-emerald-600" },
          { label: "Low Attendance (<75%)", value: `${lowAttendanceCount} Students`, icon: AlertTriangle, color: "text-red-600" },
          { label: "Top Attending Class", value: "Class 1 (96%)", icon: Award, color: "text-amber-600" },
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

      {/* Filters & Export */}
      <div className="bg-stone-100 p-3 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student or Adm No..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300 w-52"
            />
          </div>
          <CustomSelect
            value={month}
            onChange={setMonth}
            options={[
              { label: "December 2026", value: "December 2026" },
              { label: "November 2026", value: "November 2026" },
              { label: "October 2026", value: "October 2026" },
            ]}
          />
          <CustomSelect
            value={selectedClass}
            onChange={setSelectedClass}
            options={[
              { label: "All Classes", value: "All" },
              ...["Class 1", "Class 5", "Class 6", "Class 8", "Class 10"].map((c) => ({ label: c, value: c })),
            ]}
          />
        </div>

        <button
          type="button"
          onClick={() => handleExportCSV()}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>

      {/* Student-wise Monthly Table */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200">
        <div className="overflow-x-auto bg-white rounded border border-stone-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase bg-stone-50">
                <th className="py-2.5 px-3">Adm No</th>
                <th className="py-2.5 px-3">Student Name</th>
                <th className="py-2.5 px-3">Class</th>
                <th className="py-2.5 px-3">Working Days</th>
                <th className="py-2.5 px-3">Present</th>
                <th className="py-2.5 px-3">Absent</th>
                <th className="py-2.5 px-3">Leave</th>
                <th className="py-2.5 px-3">Attendance %</th>
                <th className="py-2.5 px-3 text-right">Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs text-stone-700">
              {filtered.map((r) => {
                const pct = Math.round((r.present / r.workingDays) * 100);
                return (
                  <tr key={r.admNo} className="hover:bg-stone-50/80 transition">
                    <td className="py-2.5 px-3 font-medium text-stone-500">{r.admNo}</td>
                    <td className="py-2.5 px-3 font-semibold text-stone-800">{r.name}</td>
                    <td className="py-2.5 px-3">{r.className}</td>
                    <td className="py-2.5 px-3">{r.workingDays}</td>
                    <td className="py-2.5 px-3 text-emerald-700 font-medium">{r.present}</td>
                    <td className="py-2.5 px-3 text-red-600 font-medium">{r.absent}</td>
                    <td className="py-2.5 px-3 text-stone-500">{r.leave}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          pct >= 85
                            ? "bg-emerald-50 text-emerald-700"
                            : pct >= 75
                            ? "bg-amber-50 text-amber-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {pct}%
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleExportCSV([r], r.admNo.toLowerCase())}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-stone-100 text-stone-700 border border-stone-200 rounded hover:bg-stone-200 transition"
                        data-tooltip={`Download ${r.name}'s report`}
                      >
                        <Download className="w-3 h-3" />
                        CSV
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-xs text-stone-400">
                    No records match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
