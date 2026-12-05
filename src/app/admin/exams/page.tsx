"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { Plus, Search, BookOpen, Calendar, Award, CheckCircle2, ChevronDown, Check, Trash2, X } from "lucide-react";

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

type ExamItem = {
  id: string;
  name: string;
  classes: string;
  dateRange: string;
  maxMarks: number;
  passingMarks: number;
  status: "Upcoming" | "Ongoing" | "Completed" | "Published";
};

const INITIAL_EXAMS: ExamItem[] = [
  { id: "1", name: "Unit Test 1", classes: "Class 1 - Class 10", dateRange: "15 Aug - 22 Aug 2026", maxMarks: 50, passingMarks: 18, status: "Published" },
  { id: "2", name: "Half-Yearly Examination", classes: "Class 1 - Class 10", dateRange: "10 Dec - 22 Dec 2026", maxMarks: 100, passingMarks: 33, status: "Upcoming" },
  { id: "3", name: "Pre-Board Examination", classes: "Class 10", dateRange: "15 Jan - 25 Jan 2027", maxMarks: 100, passingMarks: 33, status: "Upcoming" },
  { id: "4", name: "Unit Test 2", classes: "Class 1 - Class 9", dateRange: "10 Nov - 16 Nov 2026", maxMarks: 50, passingMarks: 18, status: "Completed" },
];

export default function ExamsPage() {
  const [exams, setExams] = useState<ExamItem[]>(INITIAL_EXAMS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    name: "",
    classes: "Class 1 - Class 10",
    dateRange: "",
    maxMarks: "100",
    passingMarks: "33",
  });

  const filtered = useMemo(() => {
    return exams.filter((e) => {
      const q = searchQuery.toLowerCase();
      const matchSearch = e.name.toLowerCase().includes(q) || e.classes.toLowerCase().includes(q);
      const matchStatus = statusFilter === "All" || e.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [exams, searchQuery, statusFilter]);

  const handlePublish = (id: string) => {
    setExams((prev) => prev.map((e) => (e.id === id ? { ...e, status: "Published" } : e)));
  };

  const handleDelete = (id: string) => {
    setExams((prev) => prev.filter((e) => e.id !== id));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const newExam: ExamItem = {
      id: Date.now().toString(),
      name: form.name,
      classes: form.classes,
      dateRange: form.dateRange || "TBD",
      maxMarks: Number(form.maxMarks) || 100,
      passingMarks: Number(form.passingMarks) || 33,
      status: "Upcoming",
    };
    setExams([newExam, ...exams]);
    setIsModalOpen(false);
    setForm({ name: "", classes: "Class 1 - Class 10", dateRange: "", maxMarks: "100", passingMarks: "33" });
  };

  return (
    <div className="flex flex-col gap-3">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
        {[
          { label: "Total Exams (AY 2026-27)", value: `${exams.length} Exams`, icon: BookOpen, color: "text-blue-600" },
          { label: "Upcoming / Ongoing", value: `${exams.filter((e) => e.status === "Upcoming" || e.status === "Ongoing").length}`, icon: Calendar, color: "text-amber-600" },
          { label: "Results Published", value: `${exams.filter((e) => e.status === "Published").length}`, icon: CheckCircle2, color: "text-emerald-600" },
          { label: "Grading System", value: "Percentage & Grade", icon: Award, color: "text-purple-600" },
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
              placeholder="Search exam or class..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300 w-52"
            />
          </div>
          <CustomSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: "All Status", value: "All" },
              { label: "Upcoming", value: "Upcoming" },
              { label: "Ongoing", value: "Ongoing" },
              { label: "Completed", value: "Completed" },
              { label: "Published", value: "Published" },
            ]}
          />
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          Create Exam
        </button>
      </div>

      {/* Exams Table */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200">
        <div className="overflow-x-auto bg-white rounded border border-stone-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase bg-stone-50">
                <th className="py-2.5 px-3">Exam Name</th>
                <th className="py-2.5 px-3">Classes</th>
                <th className="py-2.5 px-3">Date Range</th>
                <th className="py-2.5 px-3">Max / Pass</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs text-stone-700">
              {filtered.map((ex) => (
                <tr key={ex.id} className="hover:bg-stone-50/80 transition">
                  <td className="py-2.5 px-3 font-semibold text-stone-800">{ex.name}</td>
                  <td className="py-2.5 px-3 text-stone-600">{ex.classes}</td>
                  <td className="py-2.5 px-3 text-stone-500">{ex.dateRange}</td>
                  <td className="py-2.5 px-3">
                    {ex.maxMarks} / <span className="text-stone-500">{ex.passingMarks}</span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        ex.status === "Published"
                          ? "bg-emerald-50 text-emerald-700"
                          : ex.status === "Completed"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {ex.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {ex.status === "Completed" && (
                        <button
                          type="button"
                          onClick={() => handlePublish(ex.id)}
                          className="px-2 py-1 text-[10px] font-medium bg-emerald-600 text-white rounded hover:bg-emerald-700 transition"
                        >
                          Publish Result
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(ex.id)}
                        className="p-1 rounded hover:bg-red-50 text-red-500"
                        data-tooltip="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Exam Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-stone-200 w-full max-w-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-stone-800">Create New Exam</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded hover:bg-stone-100 text-stone-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="flex flex-col gap-3 text-xs">
              <div>
                <label className="block text-stone-600 font-medium mb-1">Exam Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Annual Examination"
                  className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Applicable Classes</label>
                  <input
                    type="text"
                    value={form.classes}
                    onChange={(e) => setForm({ ...form, classes: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Date Range</label>
                  <input
                    type="text"
                    value={form.dateRange}
                    onChange={(e) => setForm({ ...form, dateRange: e.target.value })}
                    placeholder="e.g. 01 Mar - 15 Mar"
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Max Marks</label>
                  <input
                    type="number"
                    value={form.maxMarks}
                    onChange={(e) => setForm({ ...form, maxMarks: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Passing Marks</label>
                  <input
                    type="number"
                    value={form.passingMarks}
                    onChange={(e) => setForm({ ...form, passingMarks: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    required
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
                  Save Exam
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
