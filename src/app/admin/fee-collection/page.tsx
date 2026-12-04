"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { addMonths, format } from "date-fns";
import {
  Search,
  IndianRupee,
  Receipt,
  Clock,
  CheckCircle2,
  ChevronDown,
  Check,
  X,
  Printer,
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

type StudentFee = {
  id: string;
  admNo: string;
  name: string;
  className: string;
  month: string;
  baseFee: number;
  concession: number;
  lateFine: number;
  paidAmount: number;
  status: "Pending" | "Partial" | "Paid";
};

type FeeReceipt = {
  receiptNo: string;
  date: string;
  admNo: string;
  studentName: string;
  className: string;
  month: string;
  baseFee: number;
  concession: number;
  lateFine: number;
  amountPaid: number;
  balance: number;
  mode: "Cash" | "UPI" | "Card" | "Cheque";
  refNo: string;
};

const INITIAL_STUDENTS: StudentFee[] = [
  { id: "1", admNo: "ADM-1024", name: "Aarav Sharma", className: "Class 10", month: "December 2026", baseFee: 4200, concession: 420, lateFine: 150, paidAmount: 0, status: "Pending" },
  { id: "2", admNo: "ADM-1041", name: "Ananya Verma", className: "Class 8", month: "December 2026", baseFee: 3600, concession: 0, lateFine: 0, paidAmount: 1500, status: "Partial" },
  { id: "3", admNo: "ADM-1055", name: "Rohan Gupta", className: "Class 5", month: "December 2026", baseFee: 3000, concession: 750, lateFine: 100, paidAmount: 0, status: "Pending" },
  { id: "4", admNo: "ADM-1072", name: "Priya Singh", className: "Class 1", month: "December 2026", baseFee: 2500, concession: 0, lateFine: 0, paidAmount: 2500, status: "Paid" },
  { id: "5", admNo: "ADM-1088", name: "Kabir Patel", className: "Class 10", month: "December 2026", baseFee: 4200, concession: 0, lateFine: 200, paidAmount: 0, status: "Pending" },
];

const INITIAL_RECEIPTS: FeeReceipt[] = [
  {
    receiptNo: "RCP-2026-0891",
    date: "03 Dec 2026",
    admNo: "ADM-1072",
    studentName: "Priya Singh",
    className: "Class 1",
    month: "December 2026",
    baseFee: 2500,
    concession: 0,
    lateFine: 0,
    amountPaid: 2500,
    balance: 0,
    mode: "UPI",
    refNo: "UPI-43291044",
  },
  {
    receiptNo: "RCP-2026-0890",
    date: "03 Dec 2026",
    admNo: "ADM-1041",
    studentName: "Ananya Verma",
    className: "Class 8",
    month: "December 2026",
    baseFee: 3600,
    concession: 0,
    lateFine: 0,
    amountPaid: 1500,
    balance: 2100,
    mode: "Cash",
    refNo: "-",
  },
];

export default function FeeCollectionPage() {
  const [students, setStudents] = useState<StudentFee[]>(INITIAL_STUDENTS);
  const [receipts, setReceipts] = useState<FeeReceipt[]>(INITIAL_RECEIPTS);
  const [activeTab, setActiveTab] = useState<"collect" | "receipts">("collect");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClass, setSelectedClass] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");

  const [collectingStudent, setCollectingStudent] = useState<StudentFee | null>(null);
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
  const [payAmount, setPayAmount] = useState("");
  const [payMode, setPayMode] = useState<FeeReceipt["mode"]>("UPI");
  const [refNo, setRefNo] = useState("");

  const availableMonths = useMemo(() => {
    const start = new Date("2026-12-01T00:00:00");
    return Array.from({ length: 6 }, (_, i) => format(addMonths(start, i), "MMM yyyy"));
  }, []);

  const [activeReceipt, setActiveReceipt] = useState<FeeReceipt | null>(null);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const q = searchQuery.toLowerCase();
      const matchSearch = s.name.toLowerCase().includes(q) || s.admNo.toLowerCase().includes(q);
      const matchClass = selectedClass === "All" || s.className === selectedClass;
      const matchStatus = selectedStatus === "All" || s.status === selectedStatus;
      return matchSearch && matchClass && matchStatus;
    });
  }, [students, searchQuery, selectedClass, selectedStatus]);

  const totalPending = useMemo(() => {
    return students.reduce((acc, s) => {
      const net = s.baseFee - s.concession + s.lateFine;
      return acc + Math.max(0, net - s.paidAmount);
    }, 0);
  }, [students]);

  const totalCollected = useMemo(() => {
    return receipts.reduce((acc, r) => acc + r.amountPaid, 0);
  }, [receipts]);

  const openCollectModal = (student: StudentFee) => {
    const net = student.baseFee - student.concession + student.lateFine;
    const due = Math.max(0, net - student.paidAmount);
    setCollectingStudent(student);
    setSelectedMonths([availableMonths[0]]);
    setPayAmount(String(due));
    setPayMode("UPI");
    setRefNo("");
  };

  const toggleMonth = (month: string) => {
    if (!collectingStudent) return;
    const exists = selectedMonths.includes(month);
    const next = exists
      ? selectedMonths.length > 1
        ? selectedMonths.filter((m) => m !== month)
        : selectedMonths
      : [...selectedMonths, month];
    setSelectedMonths(next);
    const m = next.length;
    const net = collectingStudent.baseFee * m - collectingStudent.concession * m + collectingStudent.lateFine;
    const due = Math.max(0, net - collectingStudent.paidAmount);
    setPayAmount(String(due));
  };

  const handleCollectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!collectingStudent) return;

    const m = selectedMonths.length || 1;
    const amount = Math.max(0, Number(payAmount) || 0);
    const net = collectingStudent.baseFee * m - collectingStudent.concession * m + collectingStudent.lateFine;
    const newPaidTotal = collectingStudent.paidAmount + amount;
    const balance = Math.max(0, net - newPaidTotal);
    const newStatus: StudentFee["status"] = balance === 0 ? "Paid" : "Partial";
    const monthLabel = selectedMonths.join(", ");

    setStudents((prev) =>
      prev.map((s) =>
        s.id === collectingStudent.id ? { ...s, paidAmount: newPaidTotal, status: newStatus } : s
      )
    );

    const newReceipt: FeeReceipt = {
      receiptNo: `RCP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      date: "03 Dec 2026",
      admNo: collectingStudent.admNo,
      studentName: collectingStudent.name,
      className: collectingStudent.className,
      month: monthLabel,
      baseFee: collectingStudent.baseFee * m,
      concession: collectingStudent.concession * m,
      lateFine: collectingStudent.lateFine,
      amountPaid: amount,
      balance,
      mode: payMode,
      refNo: refNo.trim() || "-",
    };

    setReceipts((prev) => [newReceipt, ...prev]);
    setCollectingStudent(null);
    setActiveReceipt(newReceipt);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
        {[
          { label: "Today's Collection", value: `₹ ${totalCollected.toLocaleString("en-IN")}`, icon: IndianRupee, color: "text-blue-600" },
          { label: "Pending Dues", value: `₹ ${totalPending.toLocaleString("en-IN")}`, icon: Clock, color: "text-amber-600" },
          { label: "Receipts Issued", value: `${receipts.length} Invoices`, icon: Receipt, color: "text-emerald-600" },
          { label: "Paid Students", value: `${students.filter((s) => s.status === "Paid").length} / ${students.length}`, icon: CheckCircle2, color: "text-purple-600" },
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

      {/* Tabs & Filters */}
      <div className="bg-stone-100 p-3 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab("collect")}
            className={`px-3 py-1.5 text-xs font-medium rounded transition ${
              activeTab === "collect" ? "bg-blue-600 text-white" : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
            }`}
          >
            Collect Fees
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("receipts")}
            className={`px-3 py-1.5 text-xs font-medium rounded transition ${
              activeTab === "receipts" ? "bg-blue-600 text-white" : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
            }`}
          >
            Recent Invoices ({receipts.length})
          </button>
        </div>

        {activeTab === "collect" && (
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
              value={selectedClass}
              onChange={setSelectedClass}
              options={[
                { label: "All Classes", value: "All" },
                ...["Class 1", "Class 5", "Class 8", "Class 10"].map((c) => ({ label: c, value: c })),
              ]}
            />
            <CustomSelect
              value={selectedStatus}
              onChange={setSelectedStatus}
              options={[
                { label: "All Status", value: "All" },
                { label: "Pending", value: "Pending" },
                { label: "Partial", value: "Partial" },
                { label: "Paid", value: "Paid" },
              ]}
            />
          </div>
        )}
      </div>

      {/* Collect Fees Table */}
      {activeTab === "collect" ? (
        <div className="bg-stone-100 p-4 rounded-xl border border-stone-200">
          <div className="overflow-x-auto bg-white rounded border border-stone-200/80">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase bg-stone-50">
                  <th className="py-2.5 px-3">Adm No</th>
                  <th className="py-2.5 px-3">Student</th>
                  <th className="py-2.5 px-3">Class</th>
                  <th className="py-2.5 px-3">Month</th>
                  <th className="py-2.5 px-3">Base Fee</th>
                  <th className="py-2.5 px-3">Concession</th>
                  <th className="py-2.5 px-3">Late Fine</th>
                  <th className="py-2.5 px-3">Balance Due</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs text-stone-700">
                {filteredStudents.map((s) => {
                  const net = s.baseFee - s.concession + s.lateFine;
                  const due = Math.max(0, net - s.paidAmount);
                  return (
                    <tr key={s.id} className="hover:bg-stone-50/80 transition">
                      <td className="py-2.5 px-3 font-medium text-stone-500">{s.admNo}</td>
                      <td className="py-2.5 px-3 font-semibold text-stone-800">{s.name}</td>
                      <td className="py-2.5 px-3">{s.className}</td>
                      <td className="py-2.5 px-3 text-stone-500">{s.month}</td>
                      <td className="py-2.5 px-3">₹ {s.baseFee.toLocaleString("en-IN")}</td>
                      <td className="py-2.5 px-3 text-emerald-600">- ₹ {s.concession.toLocaleString("en-IN")}</td>
                      <td className="py-2.5 px-3 text-red-600">+ ₹ {s.lateFine.toLocaleString("en-IN")}</td>
                      <td className="py-2.5 px-3 font-bold text-stone-800">₹ {due.toLocaleString("en-IN")}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                            s.status === "Paid"
                              ? "bg-emerald-50 text-emerald-700"
                              : s.status === "Partial"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {due > 0 ? (
                          <button
                            type="button"
                            onClick={() => openCollectModal(s)}
                            className="px-2.5 py-1 text-[11px] font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                          >
                            Collect Fee
                          </button>
                        ) : (
                          <span className="text-[11px] text-stone-400 font-medium">Settled</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={10} className="py-6 text-center text-xs text-stone-400">
                      No students match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Recent Invoices Table */
        <div className="bg-stone-100 p-4 rounded-xl border border-stone-200">
          <div className="overflow-x-auto bg-white rounded border border-stone-200/80">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase bg-stone-50">
                  <th className="py-2.5 px-3">Receipt No</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Student</th>
                  <th className="py-2.5 px-3">Class</th>
                  <th className="py-2.5 px-3">Month</th>
                  <th className="py-2.5 px-3">Paid</th>
                  <th className="py-2.5 px-3">Balance</th>
                  <th className="py-2.5 px-3">Mode</th>
                  <th className="py-2.5 px-3 text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs text-stone-700">
                {receipts.map((r) => (
                  <tr key={r.receiptNo} className="hover:bg-stone-50/80 transition">
                    <td className="py-2.5 px-3 font-semibold text-blue-600">{r.receiptNo}</td>
                    <td className="py-2.5 px-3 text-stone-500">{r.date}</td>
                    <td className="py-2.5 px-3 font-semibold text-stone-800">{r.studentName}</td>
                    <td className="py-2.5 px-3">{r.className}</td>
                    <td className="py-2.5 px-3 text-stone-500">{r.month}</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700">₹ {r.amountPaid.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 px-3 text-stone-600">₹ {r.balance.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-700 text-[10px] font-medium">
                        {r.mode}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => setActiveReceipt(r)}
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
      )}

      {/* Collect Fee Modal */}
      {collectingStudent && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-stone-200 w-full max-w-md p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base font-bold text-stone-800">Collect Monthly Fee</h3>
                <p className="text-[11px] text-stone-500">
                  {collectingStudent.name} ({collectingStudent.admNo}) • {collectingStudent.className}
                </p>
              </div>
              <button onClick={() => setCollectingStudent(null)} className="p-1 rounded hover:bg-stone-100 text-stone-500">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-stone-50 border border-stone-200 rounded p-3 mb-3 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-stone-500">Base Monthly Fee ({collectingStudent.month})</span>
                <span className="font-medium">₹ {collectingStudent.baseFee.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-emerald-600">
                <span>Concession</span>
                <span>- ₹ {collectingStudent.concession.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-red-600">
                <span>Late Fine</span>
                <span>+ ₹ {collectingStudent.lateFine.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-stone-500">
                <span>Already Paid</span>
                <span>- ₹ {collectingStudent.paidAmount.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-stone-200 font-bold text-stone-800 text-sm">
                <span>Net Payable</span>
                <span>
                  ₹{" "}
                  {Math.max(
                    0,
                    collectingStudent.baseFee - collectingStudent.concession + collectingStudent.lateFine - collectingStudent.paidAmount
                  ).toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <form onSubmit={handleCollectSubmit} className="flex flex-col gap-3 text-xs">
              <div>
                <label className="block text-stone-600 font-medium mb-1.5">Select Months (Current / Advance)</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {availableMonths.map((month) => {
                    const isSelected = selectedMonths.includes(month);
                    return (
                      <button
                        key={month}
                        type="button"
                        onClick={() => toggleMonth(month)}
                        className={`px-2 py-1.5 rounded text-[11px] font-medium border transition ${
                          isSelected
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-stone-700 border-stone-200 hover:bg-stone-50"
                        }`}
                      >
                        {month}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Amount Paying (₹)</label>
                  <input
                    type="number"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Payment Mode</label>
                  <CustomSelect
                    value={payMode}
                    onChange={(val) => setPayMode(val as FeeReceipt["mode"])}
                    options={[
                      { label: "UPI", value: "UPI" },
                      { label: "Cash", value: "Cash" },
                      { label: "Card", value: "Card" },
                      { label: "Cheque", value: "Cheque" },
                    ]}
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-600 font-medium mb-1">Transaction / Reference No. (Optional)</label>
                <input
                  type="text"
                  value={refNo}
                  onChange={(e) => setRefNo(e.target.value)}
                  placeholder="e.g. UPI-98765432"
                  className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                />
              </div>

              <div className="flex justify-end gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => setCollectingStudent(null)}
                  className="px-3 py-1.5 rounded border border-stone-200 text-stone-600 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-blue-600 text-white font-medium hover:bg-blue-700"
                >
                  Collect & Generate Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Invoice / Receipt Modal */}
      {activeReceipt && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-stone-200 w-full max-w-md p-5">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div>
                <h3 className="text-base font-bold text-stone-800">Fee Payment Receipt</h3>
                <p className="text-[11px] text-blue-600 font-semibold">{activeReceipt.receiptNo}</p>
              </div>
              <button onClick={() => setActiveReceipt(null)} className="p-1 rounded hover:bg-stone-100 text-stone-500">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-500">Student Name</span>
                <span className="font-semibold text-stone-800">{activeReceipt.studentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Admission No / Class</span>
                <span className="font-medium">{activeReceipt.admNo} • {activeReceipt.className}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Fee Month</span>
                <span className="font-medium">{activeReceipt.month}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Payment Date & Mode</span>
                <span className="font-medium">{activeReceipt.date} ({activeReceipt.mode})</span>
              </div>
              <div className="border-t border-stone-200 pt-2 mt-2 space-y-1">
                <div className="flex justify-between">
                  <span className="text-stone-500">Base Fee</span>
                  <span>₹ {activeReceipt.baseFee.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-emerald-600">
                  <span>Concession</span>
                  <span>- ₹ {activeReceipt.concession.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-red-600">
                  <span>Late Fine</span>
                  <span>+ ₹ {activeReceipt.lateFine.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between font-bold text-stone-800 text-sm pt-1 border-t border-stone-200">
                  <span>Amount Paid</span>
                  <span className="text-emerald-700">₹ {activeReceipt.amountPaid.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-stone-500">
                  <span>Remaining Balance</span>
                  <span>₹ {activeReceipt.balance.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-stone-200">
              <button
                type="button"
                onClick={() => setActiveReceipt(null)}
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
                Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
