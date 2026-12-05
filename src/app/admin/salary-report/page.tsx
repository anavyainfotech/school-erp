"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import {
  IndianRupee,
  TrendingUp,
  ShieldCheck,
  Users,
  ChevronDown,
  Check,
  Download,
  Printer,
  Building2,
  Calendar,
} from "lucide-react";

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
        <div className="absolute left-0 mt-1 w-full min-w-[150px] bg-white border border-stone-200 rounded shadow-lg py-1 z-50 max-h-56 overflow-y-auto">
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

type MonthlySummary = {
  month: string;
  staffCount: number;
  teachingCost: number;
  nonTeachingCost: number;
  pfTotal: number;
  tdsTotal: number;
  lopTotal: number;
  netDisbursed: number;
  status: "Completed" | "In Progress";
};

const MONTHLY_REPORTS: MonthlySummary[] = [
  {
    month: "December 2026",
    staffCount: 42,
    teachingCost: 1120000,
    nonTeachingCost: 340000,
    pfTotal: 72000,
    tdsTotal: 28500,
    lopTotal: 14200,
    netDisbursed: 1345300,
    status: "In Progress",
  },
  {
    month: "November 2026",
    staffCount: 42,
    teachingCost: 1115000,
    nonTeachingCost: 338000,
    pfTotal: 72000,
    tdsTotal: 28000,
    lopTotal: 9800,
    netDisbursed: 1343200,
    status: "Completed",
  },
  {
    month: "October 2026",
    staffCount: 41,
    teachingCost: 1090000,
    nonTeachingCost: 330000,
    pfTotal: 70200,
    tdsTotal: 26500,
    lopTotal: 11500,
    netDisbursed: 1311800,
    status: "Completed",
  },
  {
    month: "September 2026",
    staffCount: 41,
    teachingCost: 1085000,
    nonTeachingCost: 330000,
    pfTotal: 70200,
    tdsTotal: 26500,
    lopTotal: 6400,
    netDisbursed: 1311900,
    status: "Completed",
  },
];

const DEPT_BREAKDOWN = [
  { department: "Teaching", headcount: 29, gross: 1120000, deductions: 82500, net: 1037500, avgSalary: 35776 },
  { department: "Non-Teaching", headcount: 13, gross: 340000, deductions: 32200, net: 307800, avgSalary: 23677 },
];

const COMPLIANCE_RECORDS = [
  { empId: "EMP-101", name: "Rajesh Sharma", pan: "ABCDE1234F", pfEmp: 1800, pfEmployer: 1800, tds: 1200 },
  { empId: "EMP-102", name: "Priya Verma", pan: "BCDEF2345G", pfEmp: 1800, pfEmployer: 1800, tds: 500 },
  { empId: "EMP-103", name: "Amit Kumar", pan: "CDEFG3456H", pfEmp: 1800, pfEmployer: 1800, tds: 0 },
  { empId: "EMP-104", name: "Sunita Devi", pan: "DEFGH4567I", pfEmp: 1800, pfEmployer: 1800, tds: 0 },
  { empId: "EMP-105", name: "Vikram Singh", pan: "EFGHI5678J", pfEmp: 1200, pfEmployer: 1200, tds: 0 },
];

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function SalaryReportPage() {
  const [selectedYear, setSelectedYear] = useState("FY 2026-27");
  const [deptFilter, setDeptFilter] = useState("All");
  const [activeTab, setActiveTab] = useState<"monthly" | "department" | "compliance">("monthly");

  const kpis = useMemo(() => {
    const ytdNet = MONTHLY_REPORTS.reduce((sum, m) => sum + m.netDisbursed, 0);
    const latest = MONTHLY_REPORTS[0];
    const totalCompliance = MONTHLY_REPORTS.reduce((sum, m) => sum + m.pfTotal + m.tdsTotal, 0);
    const avgSalary = Math.round(latest.netDisbursed / latest.staffCount);
    return { ytdNet, latest, totalCompliance, avgSalary };
  }, []);

  const filteredDepts = useMemo(() => {
    if (deptFilter === "All") return DEPT_BREAKDOWN;
    return DEPT_BREAKDOWN.filter((d) => d.department === deptFilter);
  }, [deptFilter]);

  const handleExportCSV = () => {
    const headers = ["Month", "Staff", "Teaching Cost", "Non-Teaching Cost", "PF", "TDS", "LOP", "Net Disbursed", "Status"];
    const rows = MONTHLY_REPORTS.map((m) =>
      [m.month, m.staffCount, m.teachingCost, m.nonTeachingCost, m.pfTotal, m.tdsTotal, m.lopTotal, m.netDisbursed, m.status].join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `salary-report-${selectedYear.toLowerCase().replace(/\s+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
        {[
          {
            label: `YTD Payroll (${selectedYear})`,
            value: formatINR(kpis.ytdNet),
            sub: `${MONTHLY_REPORTS.length} months processed`,
            icon: IndianRupee,
            color: "text-blue-600",
          },
          {
            label: `Latest Month (${kpis.latest.month.split(" ")[0]})`,
            value: formatINR(kpis.latest.netDisbursed),
            sub: `${kpis.latest.staffCount} active staff`,
            icon: TrendingUp,
            color: "text-emerald-600",
          },
          {
            label: "Total PF & TDS (YTD)",
            value: formatINR(kpis.totalCompliance),
            sub: "Statutory compliance",
            icon: ShieldCheck,
            color: "text-purple-600",
          },
          {
            label: "Avg. Net Salary",
            value: formatINR(kpis.avgSalary),
            sub: "Per staff / month",
            icon: Users,
            color: "text-amber-600",
          },
        ].map((stat, idx) => (
          <div
            key={idx}
            className="bg-stone-100 p-4 rounded-xl border border-stone-200 flex items-center justify-between"
          >
            <div>
              <p className="text-xs text-stone-500">{stat.label}</p>
              <p className="text-lg font-semibold text-stone-800 mt-0.5">{stat.value}</p>
              <p className="text-[11px] text-stone-400 mt-0.5">{stat.sub}</p>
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
          <CustomSelect
            value={selectedYear}
            onChange={setSelectedYear}
            options={[
              { label: "FY 2026-27", value: "FY 2026-27" },
              { label: "FY 2025-26", value: "FY 2025-26" },
            ]}
          />
          <CustomSelect
            value={deptFilter}
            onChange={setDeptFilter}
            options={[
              { label: "All Departments", value: "All" },
              { label: "Teaching", value: "Teaching" },
              { label: "Non-Teaching", value: "Non-Teaching" },
            ]}
          />
          <div className="flex items-center bg-white border border-stone-200 rounded p-0.5">
            {[
              { id: "monthly", label: "Monthly Summary", icon: Calendar },
              { id: "department", label: "Department", icon: Building2 },
              { id: "compliance", label: "PF & TDS", icon: ShieldCheck },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition ${
                  activeTab === tab.id
                    ? "bg-blue-600 text-white"
                    : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-stone-200 text-stone-700 rounded hover:bg-stone-50 transition"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Report
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "monthly" && (
        <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                  <th className="py-2.5 px-3">Month</th>
                  <th className="py-2.5 px-3">Staff</th>
                  <th className="py-2.5 px-3">Teaching Cost</th>
                  <th className="py-2.5 px-3">Non-Teaching Cost</th>
                  <th className="py-2.5 px-3">PF + TDS</th>
                  <th className="py-2.5 px-3">LOP</th>
                  <th className="py-2.5 px-3">Net Disbursed</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {MONTHLY_REPORTS.map((m) => (
                  <tr key={m.month} className="hover:bg-stone-50/70 transition">
                    <td className="py-2.5 px-3 font-medium text-stone-800">{m.month}</td>
                    <td className="py-2.5 px-3 text-stone-600">{m.staffCount}</td>
                    <td className="py-2.5 px-3 text-stone-700">{formatINR(m.teachingCost)}</td>
                    <td className="py-2.5 px-3 text-stone-700">{formatINR(m.nonTeachingCost)}</td>
                    <td className="py-2.5 px-3 text-stone-600">{formatINR(m.pfTotal + m.tdsTotal)}</td>
                    <td className="py-2.5 px-3 text-rose-600">-{formatINR(m.lopTotal)}</td>
                    <td className="py-2.5 px-3 font-semibold text-stone-900">{formatINR(m.netDisbursed)}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                          m.status === "Completed"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "department" && (
        <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                  <th className="py-2.5 px-3">Department</th>
                  <th className="py-2.5 px-3">Headcount</th>
                  <th className="py-2.5 px-3">Gross Payroll</th>
                  <th className="py-2.5 px-3">Deductions</th>
                  <th className="py-2.5 px-3">Net Payroll</th>
                  <th className="py-2.5 px-3">Avg. Salary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {filteredDepts.map((d) => (
                  <tr key={d.department} className="hover:bg-stone-50/70 transition">
                    <td className="py-2.5 px-3 font-medium text-stone-800">{d.department}</td>
                    <td className="py-2.5 px-3 text-stone-600">{d.headcount}</td>
                    <td className="py-2.5 px-3 text-stone-700">{formatINR(d.gross)}</td>
                    <td className="py-2.5 px-3 text-rose-600">-{formatINR(d.deductions)}</td>
                    <td className="py-2.5 px-3 font-semibold text-stone-900">{formatINR(d.net)}</td>
                    <td className="py-2.5 px-3 text-stone-700">{formatINR(d.avgSalary)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "compliance" && (
        <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                  <th className="py-2.5 px-3">Emp ID</th>
                  <th className="py-2.5 px-3">Staff Name</th>
                  <th className="py-2.5 px-3">PAN</th>
                  <th className="py-2.5 px-3">Employee PF</th>
                  <th className="py-2.5 px-3">Employer PF</th>
                  <th className="py-2.5 px-3">TDS Deducted</th>
                  <th className="py-2.5 px-3">Total Statutory</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {COMPLIANCE_RECORDS.map((c) => (
                  <tr key={c.empId} className="hover:bg-stone-50/70 transition">
                    <td className="py-2.5 px-3 text-stone-500">{c.empId}</td>
                    <td className="py-2.5 px-3 font-medium text-stone-800">{c.name}</td>
                    <td className="py-2.5 px-3 text-stone-600 font-mono">{c.pan}</td>
                    <td className="py-2.5 px-3 text-stone-700">{formatINR(c.pfEmp)}</td>
                    <td className="py-2.5 px-3 text-stone-700">{formatINR(c.pfEmployer)}</td>
                    <td className="py-2.5 px-3 text-stone-700">{formatINR(c.tds)}</td>
                    <td className="py-2.5 px-3 font-semibold text-stone-900">
                      {formatINR(c.pfEmp + c.pfEmployer + c.tds)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
