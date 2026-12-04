"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { Award, Users, CheckCircle2, TrendingUp, Search, ChevronDown, Check, Printer, X } from "lucide-react";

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

type StudentResult = {
  rank: number;
  rollNo: string;
  name: string;
  maths: number;
  science: number;
  english: number;
  hindi: number;
  computer: number;
  total: number;
  maxTotal: number;
  percentage: number;
  grade: string;
  status: "Pass" | "Fail";
};

const RESULTS_DATA: StudentResult[] = [
  { rank: 1, rollNo: "01", name: "Aarav Sharma", maths: 96, science: 94, english: 91, hindi: 89, computer: 98, total: 468, maxTotal: 500, percentage: 93.6, grade: "A+", status: "Pass" },
  { rank: 2, rollNo: "04", name: "Priya Singh", maths: 92, science: 90, english: 88, hindi: 91, computer: 94, total: 455, maxTotal: 500, percentage: 91.0, grade: "A+", status: "Pass" },
  { rank: 3, rollNo: "02", name: "Ananya Verma", maths: 84, science: 82, english: 86, hindi: 80, computer: 88, total: 420, maxTotal: 500, percentage: 84.0, grade: "A", status: "Pass" },
  { rank: 4, rollNo: "06", name: "Meera Nair", maths: 76, science: 74, english: 79, hindi: 75, computer: 81, total: 385, maxTotal: 500, percentage: 77.0, grade: "B+", status: "Pass" },
  { rank: 5, rollNo: "03", name: "Rohan Gupta", maths: 28, science: 35, english: 42, hindi: 40, computer: 45, total: 190, maxTotal: 500, percentage: 38.0, grade: "F", status: "Fail" },
];

export default function ClassResultsPage() {
  const [selectedExam, setSelectedExam] = useState("Unit Test 1");
  const [selectedClass, setSelectedClass] = useState("Class 10");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeReport, setActiveReport] = useState<StudentResult | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return RESULTS_DATA.filter((r) => r.name.toLowerCase().includes(q) || r.rollNo.includes(q));
  }, [searchQuery]);

  const passCount = RESULTS_DATA.filter((r) => r.status === "Pass").length;
  const passPct = Math.round((passCount / RESULTS_DATA.length) * 100);
  const avgPct = (RESULTS_DATA.reduce((acc, r) => acc + r.percentage, 0) / RESULTS_DATA.length).toFixed(1);

  return (
    <div className="flex flex-col gap-3">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
        {[
          { label: "Class Average", value: `${avgPct}%`, icon: TrendingUp, color: "text-blue-600" },
          { label: "Pass Percentage", value: `${passPct}%`, icon: CheckCircle2, color: "text-emerald-600" },
          { label: "Class Topper", value: "Aarav (93.6%)", icon: Award, color: "text-amber-600" },
          { label: "Total Appeared", value: `${RESULTS_DATA.length} Students`, icon: Users, color: "text-purple-600" },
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
              placeholder="Search student or roll no..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300 w-52"
            />
          </div>
          <CustomSelect
            value={selectedExam}
            onChange={setSelectedExam}
            options={[
              { label: "Unit Test 1", value: "Unit Test 1" },
              { label: "Half-Yearly Exam", value: "Half-Yearly Exam" },
            ]}
          />
          <CustomSelect
            value={selectedClass}
            onChange={setSelectedClass}
            options={["Class 1", "Class 5", "Class 8", "Class 10"].map((c) => ({ label: c, value: c }))}
          />
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200">
        <div className="overflow-x-auto bg-white rounded border border-stone-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase bg-stone-50">
                <th className="py-2.5 px-3">Rank</th>
                <th className="py-2.5 px-3">Roll No</th>
                <th className="py-2.5 px-3">Student</th>
                <th className="py-2.5 px-3">Math</th>
                <th className="py-2.5 px-3">Sci</th>
                <th className="py-2.5 px-3">Eng</th>
                <th className="py-2.5 px-3">Hin</th>
                <th className="py-2.5 px-3">Comp</th>
                <th className="py-2.5 px-3">Total</th>
                <th className="py-2.5 px-3">% / Grade</th>
                <th className="py-2.5 px-3">Result</th>
                <th className="py-2.5 px-3 text-right">Marksheet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs text-stone-700">
              {filtered.map((r) => (
                <tr key={r.rollNo} className="hover:bg-stone-50/80 transition">
                  <td className="py-2.5 px-3 font-bold text-blue-600">#{r.rank}</td>
                  <td className="py-2.5 px-3 text-stone-500">{r.rollNo}</td>
                  <td className="py-2.5 px-3 font-semibold text-stone-800">{r.name}</td>
                  <td className="py-2.5 px-3">{r.maths}</td>
                  <td className="py-2.5 px-3">{r.science}</td>
                  <td className="py-2.5 px-3">{r.english}</td>
                  <td className="py-2.5 px-3">{r.hindi}</td>
                  <td className="py-2.5 px-3">{r.computer}</td>
                  <td className="py-2.5 px-3 font-semibold">
                    {r.total}/{r.maxTotal}
                  </td>
                  <td className="py-2.5 px-3">
                    {r.percentage}% <span className="text-stone-400">({r.grade})</span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        r.status === "Pass" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => setActiveReport(r)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-stone-100 text-stone-700 border border-stone-200 rounded hover:bg-stone-200 transition"
                    >
                      <Printer className="w-3 h-3" />
                      Print
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable Report Card Modal */}
      {activeReport && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-stone-200 w-full max-w-md p-5">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div>
                <h3 className="text-base font-bold text-stone-800">Student Report Card</h3>
                <p className="text-[11px] text-stone-500">
                  {selectedExam} • {selectedClass}
                </p>
              </div>
              <button onClick={() => setActiveReport(null)} className="p-1 rounded hover:bg-stone-100 text-stone-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="py-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-500">Student Name</span>
                <span className="font-semibold text-stone-800">{activeReport.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Roll No / Rank</span>
                <span className="font-medium">Roll {activeReport.rollNo} • Rank #{activeReport.rank}</span>
              </div>
              <div className="border-t border-stone-200 pt-2 space-y-1">
                {[
                  ["Mathematics", activeReport.maths],
                  ["Science", activeReport.science],
                  ["English", activeReport.english],
                  ["Hindi", activeReport.hindi],
                  ["Computer", activeReport.computer],
                ].map(([sub, marks]) => (
                  <div key={String(sub)} className="flex justify-between">
                    <span className="text-stone-600">{sub}</span>
                    <span className="font-medium">{marks} / 100</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-stone-200 pt-2 flex justify-between font-bold text-stone-800 text-sm">
                <span>Total ({activeReport.percentage}%)</span>
                <span className={activeReport.status === "Pass" ? "text-emerald-700" : "text-red-600"}>
                  {activeReport.total}/{activeReport.maxTotal} ({activeReport.grade})
                </span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-stone-200">
              <button
                type="button"
                onClick={() => setActiveReport(null)}
                className="px-3 py-1.5 rounded border border-stone-200 text-xs text-stone-600 hover:bg-stone-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Marksheet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
