"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import {
  Search,
  IndianRupee,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronDown,
  Check,
  FileText,
  Download,
  SlidersHorizontal,
  CreditCard,
  X,
  Printer,
  Sparkles,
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

type PayrollStatus = "Draft" | "Approved" | "Paid" | "On Hold";
type PaymentMode = "Bank Transfer (NEFT)" | "UPI" | "Cheque" | "Cash";

type SalaryRecord = {
  id: string;
  empId: string;
  name: string;
  role: string;
  department: "Teaching" | "Non-Teaching";
  bankName: string;
  accountNo: string;
  ifsc: string;
  workingDays: number;
  presentDays: number;
  paidLeaves: number;
  lopDays: number;
  basicPay: number;
  hra: number;
  allowances: number;
  bonus: number;
  pf: number;
  tds: number;
  advanceEmi: number;
  otherDeductions: number;
  status: PayrollStatus;
  paymentMode?: PaymentMode;
  transactionId?: string;
  paidDate?: string;
};

const INITIAL_PAYROLL: SalaryRecord[] = [
  {
    id: "1",
    empId: "EMP-101",
    name: "Rajesh Sharma",
    role: "Senior Math Teacher",
    department: "Teaching",
    bankName: "SBI",
    accountNo: "XXXX4821",
    ifsc: "SBIN0001234",
    workingDays: 26,
    presentDays: 25,
    paidLeaves: 1,
    lopDays: 0,
    basicPay: 32000,
    hra: 9600,
    allowances: 3400,
    bonus: 0,
    pf: 1800,
    tds: 1200,
    advanceEmi: 0,
    otherDeductions: 0,
    status: "Paid",
    paymentMode: "Bank Transfer (NEFT)",
    transactionId: "UTR202612019842",
    paidDate: "2026-12-01",
  },
  {
    id: "2",
    empId: "EMP-102",
    name: "Priya Verma",
    role: "Science Teacher",
    department: "Teaching",
    bankName: "HDFC Bank",
    accountNo: "XXXX9012",
    ifsc: "HDFC0000451",
    workingDays: 26,
    presentDays: 23,
    paidLeaves: 1,
    lopDays: 2,
    basicPay: 28000,
    hra: 8400,
    allowances: 2600,
    bonus: 1500,
    pf: 1800,
    tds: 500,
    advanceEmi: 2000,
    otherDeductions: 0,
    status: "Approved",
  },
  {
    id: "3",
    empId: "EMP-103",
    name: "Amit Kumar",
    role: "Accounts Officer",
    department: "Non-Teaching",
    bankName: "ICICI Bank",
    accountNo: "XXXX3310",
    ifsc: "ICIC0000219",
    workingDays: 26,
    presentDays: 26,
    paidLeaves: 0,
    lopDays: 0,
    basicPay: 24000,
    hra: 7200,
    allowances: 2800,
    bonus: 0,
    pf: 1800,
    tds: 0,
    advanceEmi: 0,
    otherDeductions: 0,
    status: "Draft",
  },
  {
    id: "4",
    empId: "EMP-104",
    name: "Sunita Devi",
    role: "English Teacher",
    department: "Teaching",
    bankName: "PNB",
    accountNo: "XXXX7745",
    ifsc: "PUNB0123400",
    workingDays: 26,
    presentDays: 24,
    paidLeaves: 1,
    lopDays: 1,
    basicPay: 26000,
    hra: 7800,
    allowances: 2200,
    bonus: 0,
    pf: 1800,
    tds: 0,
    advanceEmi: 1500,
    otherDeductions: 0,
    status: "Draft",
  },
  {
    id: "5",
    empId: "EMP-105",
    name: "Vikram Singh",
    role: "Transport Supervisor",
    department: "Non-Teaching",
    bankName: "Axis Bank",
    accountNo: "XXXX5598",
    ifsc: "UTIB0000812",
    workingDays: 26,
    presentDays: 22,
    paidLeaves: 0,
    lopDays: 4,
    basicPay: 18000,
    hra: 5400,
    allowances: 1600,
    bonus: 0,
    pf: 1200,
    tds: 0,
    advanceEmi: 0,
    otherDeductions: 500,
    status: "On Hold",
  },
];

function calcSalary(rec: SalaryRecord) {
  const grossFixed = rec.basicPay + rec.hra + rec.allowances;
  const lopDeduction = Math.round((grossFixed / rec.workingDays) * rec.lopDays);
  const totalEarnings = grossFixed + rec.bonus;
  const totalDeductions = rec.pf + rec.tds + rec.advanceEmi + rec.otherDeductions + lopDeduction;
  const netPay = Math.max(0, totalEarnings - totalDeductions);
  return { grossFixed, lopDeduction, totalEarnings, totalDeductions, netPay };
}

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

const STATUS_BADGE: Record<PayrollStatus, string> = {
  Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Approved: "bg-blue-50 text-blue-700 border-blue-200",
  Draft: "bg-stone-100 text-stone-700 border-stone-200",
  "On Hold": "bg-amber-50 text-amber-700 border-amber-200",
};

export default function SalaryManagementPage() {
  const [records, setRecords] = useState<SalaryRecord[]>(INITIAL_PAYROLL);
  const [selectedMonth, setSelectedMonth] = useState("December 2026");
  const [searchQuery, setSearchQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Modals
  const [adjustRecord, setAdjustRecord] = useState<SalaryRecord | null>(null);
  const [payRecord, setPayRecord] = useState<SalaryRecord | null>(null);
  const [payslipRecord, setPayslipRecord] = useState<SalaryRecord | null>(null);

  // Payment form state
  const [payMode, setPayMode] = useState<PaymentMode>("Bank Transfer (NEFT)");
  const [utrNo, setUtrNo] = useState("");
  const [payDate, setPayDate] = useState("2026-12-04");

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const matchesSearch =
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.empId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.role.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDept = deptFilter === "All" || r.department === deptFilter;
      const matchesStatus = statusFilter === "All" || r.status === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [records, searchQuery, deptFilter, statusFilter]);

  const kpis = useMemo(() => {
    let totalNet = 0;
    let paidAmount = 0;
    let paidCount = 0;
    let pendingAmount = 0;
    let pendingCount = 0;
    let totalDeductions = 0;

    records.forEach((r) => {
      const { netPay, totalDeductions: ded } = calcSalary(r);
      totalNet += netPay;
      totalDeductions += ded;
      if (r.status === "Paid") {
        paidAmount += netPay;
        paidCount++;
      } else {
        pendingAmount += netPay;
        pendingCount++;
      }
    });

    return { totalNet, paidAmount, paidCount, pendingAmount, pendingCount, totalDeductions };
  }, [records]);

  const handleApproveAllDrafts = () => {
    setRecords((prev) =>
      prev.map((r) => (r.status === "Draft" ? { ...r, status: "Approved" } : r))
    );
  };

  const handleSaveAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustRecord) return;
    setRecords((prev) => prev.map((r) => (r.id === adjustRecord.id ? adjustRecord : r)));
    setAdjustRecord(null);
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payRecord) return;
    setRecords((prev) =>
      prev.map((r) =>
        r.id === payRecord.id
          ? {
              ...r,
              status: "Paid",
              paymentMode: payMode,
              transactionId: utrNo.trim() || `TXN${Date.now().toString().slice(-8)}`,
              paidDate: payDate,
            }
          : r
      )
    );
    setPayRecord(null);
    setUtrNo("");
  };

  const handleExportCSV = () => {
    const headers = [
      "Emp ID",
      "Name",
      "Department",
      "Bank",
      "Account No",
      "IFSC",
      "Net Pay",
      "Status",
      "Payment Mode",
      "Transaction ID",
    ];
    const rows = filteredRecords.map((r) => {
      const { netPay } = calcSalary(r);
      return [
        r.empId,
        r.name,
        r.department,
        r.bankName,
        r.accountNo,
        r.ifsc,
        netPay,
        r.status,
        r.paymentMode ?? "-",
        r.transactionId ?? "-",
      ].join(",");
    });
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payroll-${selectedMonth.toLowerCase().replace(/\s+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
        {[
          {
            label: `Total Net Payroll (${selectedMonth.split(" ")[0]})`,
            value: formatINR(kpis.totalNet),
            sub: `${records.length} staff members`,
            icon: IndianRupee,
            color: "text-blue-600",
          },
          {
            label: "Paid This Month",
            value: formatINR(kpis.paidAmount),
            sub: `${kpis.paidCount} of ${records.length} paid`,
            icon: CheckCircle2,
            color: "text-emerald-600",
          },
          {
            label: "Pending / Unpaid",
            value: formatINR(kpis.pendingAmount),
            sub: `${kpis.pendingCount} awaiting payout`,
            icon: Clock,
            color: "text-amber-600",
          },
          {
            label: "Total Deductions & LOP",
            value: formatINR(kpis.totalDeductions),
            sub: "PF, TDS, Advance & LOP",
            icon: AlertCircle,
            color: "text-purple-600",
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
            value={selectedMonth}
            onChange={setSelectedMonth}
            options={[
              { label: "December 2026", value: "December 2026" },
              { label: "November 2026", value: "November 2026" },
              { label: "October 2026", value: "October 2026" },
            ]}
          />
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, ID, role..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300 w-48"
            />
          </div>
          <CustomSelect
            value={deptFilter}
            onChange={setDeptFilter}
            options={[
              { label: "All Departments", value: "All" },
              { label: "Teaching", value: "Teaching" },
              { label: "Non-Teaching", value: "Non-Teaching" },
            ]}
          />
          <CustomSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: "All Status", value: "All" },
              { label: "Draft", value: "Draft" },
              { label: "Approved", value: "Approved" },
              { label: "Paid", value: "Paid" },
              { label: "On Hold", value: "On Hold" },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-stone-200 text-stone-700 rounded hover:bg-stone-50 transition"
          >
            <Download className="w-3.5 h-3.5" />
            Export Bank CSV
          </button>
          <button
            type="button"
            onClick={handleApproveAllDrafts}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Approve All Drafts
          </button>
        </div>
      </div>

      {/* Payroll Table */}
      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                <th className="py-2.5 px-3">Staff</th>
                <th className="py-2.5 px-3">Attendance</th>
                <th className="py-2.5 px-3">Earnings</th>
                <th className="py-2.5 px-3">Deductions</th>
                <th className="py-2.5 px-3">Net Pay</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-stone-400">
                    No salary records match your filters.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec) => {
                  const { lopDeduction, totalEarnings, totalDeductions, netPay } = calcSalary(rec);
                  return (
                    <tr key={rec.id} className="hover:bg-stone-50/70 transition">
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-stone-800">{rec.name}</div>
                        <div className="text-[11px] text-stone-500">
                          {rec.empId} • {rec.role}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="text-stone-700 font-medium">
                          {rec.presentDays}/{rec.workingDays} days
                        </div>
                        <div className="text-[11px] text-stone-500">
                          {rec.lopDays > 0 ? (
                            <span className="text-rose-600">{rec.lopDays} LOP (-{formatINR(lopDeduction)})</span>
                          ) : (
                            <span>0 LOP • {rec.paidLeaves} Paid Leave</span>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-stone-800">{formatINR(totalEarnings)}</div>
                        <div className="text-[11px] text-stone-400">
                          Basic {formatINR(rec.basicPay)}
                          {rec.bonus > 0 ? ` + Bonus ${formatINR(rec.bonus)}` : ""}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-rose-600">-{formatINR(totalDeductions)}</div>
                        <div className="text-[11px] text-stone-400">
                          PF {formatINR(rec.pf)}
                          {rec.advanceEmi > 0 ? ` • EMI ${formatINR(rec.advanceEmi)}` : ""}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-stone-900">{formatINR(netPay)}</div>
                        {rec.paidDate && (
                          <div className="text-[11px] text-stone-400">{rec.paidDate}</div>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${STATUS_BADGE[rec.status]}`}
                        >
                          {rec.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setAdjustRecord({ ...rec })}
                            disabled={rec.status === "Paid"}
                            data-tooltip="Adjust Bonus / Deductions / LOP"
                            className="p-1.5 rounded border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                          </button>
                          {rec.status !== "Paid" && (
                            <button
                              type="button"
                              onClick={() => {
                                setPayRecord(rec);
                                setPayMode("Bank Transfer (NEFT)");
                                setUtrNo("");
                              }}
                              data-tooltip="Mark as Paid"
                              className="p-1.5 rounded border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 transition"
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setPayslipRecord(rec)}
                            data-tooltip="View Payslip"
                            className="p-1.5 rounded border border-stone-200 text-stone-600 hover:bg-stone-100 transition"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Salary Modal */}
      {adjustRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl border border-stone-200 shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200 bg-stone-50">
              <div>
                <h2 className="text-sm font-semibold text-stone-800">Adjust Salary</h2>
                <p className="text-[11px] text-stone-500">
                  {adjustRecord.name} ({adjustRecord.empId})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAdjustRecord(null)}
                className="p-1 rounded hover:bg-stone-200 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveAdjustment} className="p-4 flex flex-col gap-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Bonus / Overtime (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={adjustRecord.bonus}
                    onChange={(e) =>
                      setAdjustRecord({ ...adjustRecord, bonus: Number(e.target.value) || 0 })
                    }
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">LOP Days</label>
                  <input
                    type="number"
                    min={0}
                    max={adjustRecord.workingDays}
                    value={adjustRecord.lopDays}
                    onChange={(e) =>
                      setAdjustRecord({ ...adjustRecord, lopDays: Number(e.target.value) || 0 })
                    }
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Advance EMI (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={adjustRecord.advanceEmi}
                    onChange={(e) =>
                      setAdjustRecord({ ...adjustRecord, advanceEmi: Number(e.target.value) || 0 })
                    }
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Other Deductions (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={adjustRecord.otherDeductions}
                    onChange={(e) =>
                      setAdjustRecord({
                        ...adjustRecord,
                        otherDeductions: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                  />
                </div>
              </div>
              <div>
                <label className="block text-stone-600 font-medium mb-1">Status</label>
                <CustomSelect
                  value={adjustRecord.status}
                  onChange={(val) =>
                    setAdjustRecord({ ...adjustRecord, status: val as PayrollStatus })
                  }
                  options={[
                    { label: "Draft", value: "Draft" },
                    { label: "Approved", value: "Approved" },
                    { label: "On Hold", value: "On Hold" },
                  ]}
                />
              </div>
              <div className="bg-stone-100 p-2.5 rounded-lg flex items-center justify-between">
                <span className="text-stone-600 font-medium">Updated Net Pay</span>
                <span className="text-sm font-semibold text-stone-900">
                  {formatINR(calcSalary(adjustRecord).netPay)}
                </span>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setAdjustRecord(null)}
                  className="px-3 py-1.5 rounded border border-stone-200 text-stone-700 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 font-medium"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mark as Paid Modal */}
      {payRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl border border-stone-200 shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200 bg-stone-50">
              <div>
                <h2 className="text-sm font-semibold text-stone-800">Record Salary Payment</h2>
                <p className="text-[11px] text-stone-500">
                  {payRecord.name} • {formatINR(calcSalary(payRecord).netPay)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayRecord(null)}
                className="p-1 rounded hover:bg-stone-200 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleConfirmPayment} className="p-4 flex flex-col gap-3 text-xs">
              <div>
                <label className="block text-stone-600 font-medium mb-1">Payment Mode</label>
                <CustomSelect
                  value={payMode}
                  onChange={(val) => setPayMode(val as PaymentMode)}
                  options={[
                    { label: "Bank Transfer (NEFT)", value: "Bank Transfer (NEFT)" },
                    { label: "UPI", value: "UPI" },
                    { label: "Cheque", value: "Cheque" },
                    { label: "Cash", value: "Cash" },
                  ]}
                />
              </div>
              <div>
                <label className="block text-stone-600 font-medium mb-1">
                  Transaction / UTR / Cheque No.
                </label>
                <input
                  type="text"
                  value={utrNo}
                  onChange={(e) => setUtrNo(e.target.value)}
                  placeholder="e.g. UTR202612049912"
                  className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                />
              </div>
              <div>
                <label className="block text-stone-600 font-medium mb-1">Payment Date</label>
                <input
                  type="date"
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPayRecord(null)}
                  className="px-3 py-1.5 rounded border border-stone-200 text-stone-700 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-emerald-600 text-white hover:bg-emerald-700 font-medium"
                >
                  Confirm Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payslip Modal */}
      {payslipRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl border border-stone-200 shadow-xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200 bg-stone-50">
              <div>
                <h2 className="text-sm font-semibold text-stone-800">
                  Salary Slip — {selectedMonth}
                </h2>
                <p className="text-[11px] text-stone-500">
                  {payslipRecord.name} ({payslipRecord.empId})
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-blue-600 text-white text-xs hover:bg-blue-700"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print
                </button>
                <button
                  type="button"
                  onClick={() => setPayslipRecord(null)}
                  className="p-1 rounded hover:bg-stone-200 text-stone-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-4 text-xs flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-2 bg-stone-50 p-3 rounded-lg border border-stone-200">
                <div>
                  <span className="text-stone-400">Role:</span>{" "}
                  <span className="font-medium text-stone-700">{payslipRecord.role}</span>
                </div>
                <div>
                  <span className="text-stone-400">Department:</span>{" "}
                  <span className="font-medium text-stone-700">{payslipRecord.department}</span>
                </div>
                <div>
                  <span className="text-stone-400">Bank:</span>{" "}
                  <span className="font-medium text-stone-700">
                    {payslipRecord.bankName} ({payslipRecord.accountNo})
                  </span>
                </div>
                <div>
                  <span className="text-stone-400">Attendance:</span>{" "}
                  <span className="font-medium text-stone-700">
                    {payslipRecord.presentDays}/{payslipRecord.workingDays} days ({payslipRecord.lopDays} LOP)
                  </span>
                </div>
              </div>

              {(() => {
                const { lopDeduction, totalEarnings, totalDeductions, netPay } =
                  calcSalary(payslipRecord);
                return (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="border border-stone-200 rounded-lg p-3">
                        <h3 className="font-semibold text-stone-700 mb-2 border-b border-stone-100 pb-1">
                          Earnings
                        </h3>
                        <div className="flex justify-between py-0.5">
                          <span className="text-stone-500">Basic Pay</span>
                          <span>{formatINR(payslipRecord.basicPay)}</span>
                        </div>
                        <div className="flex justify-between py-0.5">
                          <span className="text-stone-500">HRA</span>
                          <span>{formatINR(payslipRecord.hra)}</span>
                        </div>
                        <div className="flex justify-between py-0.5">
                          <span className="text-stone-500">Allowances</span>
                          <span>{formatINR(payslipRecord.allowances)}</span>
                        </div>
                        <div className="flex justify-between py-0.5">
                          <span className="text-stone-500">Bonus / OT</span>
                          <span>{formatINR(payslipRecord.bonus)}</span>
                        </div>
                        <div className="flex justify-between pt-1.5 mt-1 border-t border-stone-200 font-semibold text-stone-800">
                          <span>Total Earnings</span>
                          <span>{formatINR(totalEarnings)}</span>
                        </div>
                      </div>

                      <div className="border border-stone-200 rounded-lg p-3">
                        <h3 className="font-semibold text-stone-700 mb-2 border-b border-stone-100 pb-1">
                          Deductions
                        </h3>
                        <div className="flex justify-between py-0.5">
                          <span className="text-stone-500">Provident Fund (PF)</span>
                          <span>{formatINR(payslipRecord.pf)}</span>
                        </div>
                        <div className="flex justify-between py-0.5">
                          <span className="text-stone-500">TDS</span>
                          <span>{formatINR(payslipRecord.tds)}</span>
                        </div>
                        <div className="flex justify-between py-0.5">
                          <span className="text-stone-500">Advance EMI</span>
                          <span>{formatINR(payslipRecord.advanceEmi)}</span>
                        </div>
                        <div className="flex justify-between py-0.5">
                          <span className="text-stone-500">LOP + Other</span>
                          <span>{formatINR(lopDeduction + payslipRecord.otherDeductions)}</span>
                        </div>
                        <div className="flex justify-between pt-1.5 mt-1 border-t border-stone-200 font-semibold text-rose-600">
                          <span>Total Deductions</span>
                          <span>-{formatINR(totalDeductions)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-stone-100 p-3 rounded-lg border border-stone-200 flex items-center justify-between">
                      <div>
                        <span className="text-stone-500 block">Net Payable Amount</span>
                        {payslipRecord.transactionId && (
                          <span className="text-[11px] text-stone-400">
                            {payslipRecord.paymentMode} • {payslipRecord.transactionId}
                          </span>
                        )}
                      </div>
                      <span className="text-lg font-bold text-stone-900">
                        {formatINR(netPay)}
                      </span>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
