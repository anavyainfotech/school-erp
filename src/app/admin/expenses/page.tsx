"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import {
  Plus,
  Search,
  IndianRupee,
  Clock,
  CheckCircle2,
  TrendingUp,
  ChevronDown,
  Check,
  X,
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

type Expense = {
  id: string;
  date: string;
  title: string;
  vendor: string;
  category: "Utilities" | "Transport & Fuel" | "Maintenance" | "Stationery" | "Events";
  billNo: string;
  mode: "Cash" | "UPI" | "Bank Transfer" | "Cheque";
  amount: number;
  status: "Pending" | "Paid" | "Rejected";
};

const INITIAL_EXPENSES: Expense[] = [
  { id: "1", date: "03 Dec 2026", title: "Bus Diesel Refill (3 Buses)", vendor: "IndianOil Station", category: "Transport & Fuel", billNo: "INV-8821", mode: "UPI", amount: 18500, status: "Paid" },
  { id: "2", date: "02 Dec 2026", title: "Monthly Electricity Bill", vendor: "UPPCL", category: "Utilities", billNo: "BILL-4410", mode: "Bank Transfer", amount: 24200, status: "Paid" },
  { id: "3", date: "02 Dec 2026", title: "Whiteboard Markers & Registers", vendor: "Gupta Stationery", category: "Stationery", billNo: "GS-109", mode: "Cash", amount: 3400, status: "Pending" },
  { id: "4", date: "01 Dec 2026", title: "Classroom Fan & Wiring Repair", vendor: "Ramesh Electricals", category: "Maintenance", billNo: "RE-552", mode: "Cash", amount: 2800, status: "Pending" },
  { id: "5", date: "29 Nov 2026", title: "Annual Sports Day Sound System", vendor: "Star Events", category: "Events", billNo: "SE-310", mode: "Cheque", amount: 12000, status: "Paid" },
];

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    title: "",
    vendor: "",
    category: "Utilities" as Expense["category"],
    billNo: "",
    mode: "UPI" as Expense["mode"],
    amount: "",
  });

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        e.title.toLowerCase().includes(q) ||
        e.vendor.toLowerCase().includes(q) ||
        e.billNo.toLowerCase().includes(q);
      const matchCat = selectedCategory === "All" || e.category === selectedCategory;
      const matchStatus = selectedStatus === "All" || e.status === selectedStatus;
      return matchSearch && matchCat && matchStatus;
    });
  }, [expenses, searchQuery, selectedCategory, selectedStatus]);

  const totalPaid = useMemo(
    () => expenses.filter((e) => e.status === "Paid").reduce((acc, e) => acc + e.amount, 0),
    [expenses]
  );
  const totalPending = useMemo(
    () => expenses.filter((e) => e.status === "Pending").reduce((acc, e) => acc + e.amount, 0),
    [expenses]
  );

  const handleStatusChange = (id: string, status: "Paid" | "Rejected") => {
    setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const newExpense: Expense = {
      id: Date.now().toString(),
      date: "04 Dec 2026",
      title: form.title,
      vendor: form.vendor,
      category: form.category,
      billNo: form.billNo || "-",
      mode: form.mode,
      amount: Number(form.amount) || 0,
      status: "Pending",
    };
    setExpenses([newExpense, ...expenses]);
    setIsModalOpen(false);
    setForm({ title: "", vendor: "", category: "Utilities", billNo: "", mode: "UPI", amount: "" });
  };

  return (
    <div className="flex flex-col gap-3">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
        {[
          { label: "Total Paid (This Month)", value: `₹ ${totalPaid.toLocaleString("en-IN")}`, icon: IndianRupee, color: "text-blue-600" },
          { label: "Pending Approvals", value: `₹ ${totalPending.toLocaleString("en-IN")}`, icon: Clock, color: "text-amber-600" },
          { label: "Approved Entries", value: `${expenses.filter((e) => e.status === "Paid").length} Bills`, icon: CheckCircle2, color: "text-emerald-600" },
          { label: "Top Category", value: "Utilities", icon: TrendingUp, color: "text-purple-600" },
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

      {/* Filters & Add Button */}
      <div className="bg-stone-100 p-3 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, vendor, bill..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300 w-56"
            />
          </div>
          <CustomSelect
            value={selectedCategory}
            onChange={setSelectedCategory}
            options={[
              { label: "All Categories", value: "All" },
              { label: "Utilities", value: "Utilities" },
              { label: "Transport & Fuel", value: "Transport & Fuel" },
              { label: "Maintenance", value: "Maintenance" },
              { label: "Stationery", value: "Stationery" },
              { label: "Events", value: "Events" },
            ]}
          />
          <CustomSelect
            value={selectedStatus}
            onChange={setSelectedStatus}
            options={[
              { label: "All Status", value: "All" },
              { label: "Pending", value: "Pending" },
              { label: "Paid", value: "Paid" },
              { label: "Rejected", value: "Rejected" },
            ]}
          />
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Expense
        </button>
      </div>

      {/* Expense Ledger Table */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200">
        <div className="overflow-x-auto bg-white rounded border border-stone-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase bg-stone-50">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Expense & Vendor</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Bill No</th>
                <th className="py-2.5 px-3">Mode</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs text-stone-700">
              {filteredExpenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-stone-50/80 transition">
                  <td className="py-2.5 px-3 text-stone-500">{exp.date}</td>
                  <td className="py-2.5 px-3">
                    <p className="font-semibold text-stone-800">{exp.title}</p>
                    <p className="text-[11px] text-stone-500">{exp.vendor}</p>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-700 text-[10px] font-medium">
                      {exp.category}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-stone-500">{exp.billNo}</td>
                  <td className="py-2.5 px-3 text-stone-600">{exp.mode}</td>
                  <td className="py-2.5 px-3 font-bold text-stone-800">₹ {exp.amount.toLocaleString("en-IN")}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        exp.status === "Paid"
                          ? "bg-emerald-50 text-emerald-700"
                          : exp.status === "Pending"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      {exp.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {exp.status === "Pending" ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(exp.id, "Paid")}
                          className="px-2 py-1 text-[10px] font-medium bg-emerald-600 text-white rounded hover:bg-emerald-700 transition"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(exp.id, "Rejected")}
                          className="px-2 py-1 text-[10px] font-medium bg-red-50 text-red-600 border border-red-200 rounded hover:bg-red-100 transition"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-stone-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredExpenses.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-xs text-stone-400">
                    No expenses match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Expense Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-stone-200 w-full max-w-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-stone-800">Add Expense</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded hover:bg-stone-100 text-stone-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddExpense} className="flex flex-col gap-3 text-xs">
              <div>
                <label className="block text-stone-600 font-medium mb-1">Expense Title</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Bus Diesel Refill"
                  className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Vendor / Payee</label>
                  <input
                    type="text"
                    value={form.vendor}
                    onChange={(e) => setForm({ ...form, vendor: e.target.value })}
                    placeholder="e.g. IndianOil"
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Category</label>
                  <CustomSelect
                    value={form.category}
                    onChange={(val) => setForm({ ...form, category: val as Expense["category"] })}
                    options={[
                      { label: "Utilities", value: "Utilities" },
                      { label: "Transport & Fuel", value: "Transport & Fuel" },
                      { label: "Maintenance", value: "Maintenance" },
                      { label: "Stationery", value: "Stationery" },
                      { label: "Events", value: "Events" },
                    ]}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Bill No.</label>
                  <input
                    type="text"
                    value={form.billNo}
                    onChange={(e) => setForm({ ...form, billNo: e.target.value })}
                    placeholder="INV-101"
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Mode</label>
                  <CustomSelect
                    value={form.mode}
                    onChange={(val) => setForm({ ...form, mode: val as Expense["mode"] })}
                    options={[
                      { label: "UPI", value: "UPI" },
                      { label: "Cash", value: "Cash" },
                      { label: "Bank Transfer", value: "Bank Transfer" },
                      { label: "Cheque", value: "Cheque" },
                    ]}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded border border-stone-200 text-stone-600 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-blue-600 text-white font-medium hover:bg-blue-700"
                >
                  Submit for Approval
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
