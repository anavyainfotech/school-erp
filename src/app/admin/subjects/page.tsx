"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { Plus, Search, Book, Users, Layers, Clock, ChevronDown, Check, Trash2, X } from "lucide-react";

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

type SubjectItem = {
  id: string;
  code: string;
  name: string;
  className: string;
  type: "Core" | "Elective" | "Practical";
  teacher: string;
  periodsPerWeek: number;
};

const INITIAL_SUBJECTS: SubjectItem[] = [
  { id: "1", code: "MTH-10", name: "Mathematics", className: "Class 10", type: "Core", teacher: "R. K. Sharma", periodsPerWeek: 6 },
  { id: "2", code: "SCI-10", name: "Science", className: "Class 10", type: "Core", teacher: "Priya Nair", periodsPerWeek: 6 },
  { id: "3", code: "ENG-10", name: "English", className: "Class 10", type: "Core", teacher: "Amit Verma", periodsPerWeek: 5 },
  { id: "4", code: "HIN-10", name: "Hindi", className: "Class 10", type: "Core", teacher: "Sunita Rao", periodsPerWeek: 5 },
  { id: "5", code: "CMP-10", name: "Computer Science", className: "Class 10", type: "Practical", teacher: "Neha Gupta", periodsPerWeek: 4 },
  { id: "6", code: "ART-08", name: "Fine Arts", className: "Class 8", type: "Elective", teacher: "Kavita Das", periodsPerWeek: 2 },
];

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<SubjectItem[]>(INITIAL_SUBJECTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClass, setSelectedClass] = useState("All");
  const [selectedType, setSelectedType] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    code: "",
    name: "",
    className: "Class 10",
    type: "Core" as SubjectItem["type"],
    teacher: "",
    periodsPerWeek: "5",
  });

  const filtered = useMemo(() => {
    return subjects.filter((s) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.teacher.toLowerCase().includes(q);
      const matchClass = selectedClass === "All" || s.className === selectedClass;
      const matchType = selectedType === "All" || s.type === selectedType;
      return matchSearch && matchClass && matchType;
    });
  }, [subjects, searchQuery, selectedClass, selectedType]);

  const handleDelete = (id: string) => {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setSubjects((prev) => [
      {
        id: Date.now().toString(),
        code: form.code.toUpperCase(),
        name: form.name,
        className: form.className,
        type: form.type,
        teacher: form.teacher || "TBD",
        periodsPerWeek: Number(form.periodsPerWeek) || 4,
      },
      ...prev,
    ]);
    setIsModalOpen(false);
    setForm({ code: "", name: "", className: "Class 10", type: "Core", teacher: "", periodsPerWeek: "5" });
  };

  return (
    <div className="flex flex-col gap-3">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
        {[
          { label: "Total Subjects", value: `${subjects.length}`, icon: Book, color: "text-blue-600" },
          { label: "Core Subjects", value: `${subjects.filter((s) => s.type === "Core").length}`, icon: Layers, color: "text-emerald-600" },
          { label: "Elective / Practical", value: `${subjects.filter((s) => s.type !== "Core").length}`, icon: Clock, color: "text-amber-600" },
          { label: "Assigned Teachers", value: `${new Set(subjects.map((s) => s.teacher)).size}`, icon: Users, color: "text-purple-600" },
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
              placeholder="Search subject, code, teacher..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300 w-56"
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
            value={selectedType}
            onChange={setSelectedType}
            options={[
              { label: "All Types", value: "All" },
              { label: "Core", value: "Core" },
              { label: "Elective", value: "Elective" },
              { label: "Practical", value: "Practical" },
            ]}
          />
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Subject
        </button>
      </div>

      {/* Subjects Table */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200">
        <div className="overflow-x-auto bg-white rounded border border-stone-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase bg-stone-50">
                <th className="py-2.5 px-3">Code</th>
                <th className="py-2.5 px-3">Subject Name</th>
                <th className="py-2.5 px-3">Class</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Assigned Teacher</th>
                <th className="py-2.5 px-3">Periods / Week</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs text-stone-700">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-stone-50/80 transition">
                  <td className="py-2.5 px-3 font-medium text-blue-600">{s.code}</td>
                  <td className="py-2.5 px-3 font-semibold text-stone-800">{s.name}</td>
                  <td className="py-2.5 px-3">{s.className}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        s.type === "Core"
                          ? "bg-emerald-50 text-emerald-700"
                          : s.type === "Practical"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {s.type}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-stone-600">{s.teacher}</td>
                  <td className="py-2.5 px-3 text-stone-500">{s.periodsPerWeek} / wk</td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(s.id)}
                      className="p-1 rounded hover:bg-red-50 text-red-500"
                      data-tooltip="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Subject Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-stone-200 w-full max-w-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-stone-800">Add Subject</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded hover:bg-stone-100 text-stone-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="flex flex-col gap-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Subject Code</label>
                  <input
                    type="text"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="e.g. SST-10"
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Subject Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Social Studies"
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Class</label>
                  <CustomSelect
                    value={form.className}
                    onChange={(val) => setForm({ ...form, className: val })}
                    options={["Class 1", "Class 5", "Class 8", "Class 10"].map((c) => ({ label: c, value: c }))}
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Type</label>
                  <CustomSelect
                    value={form.type}
                    onChange={(val) => setForm({ ...form, type: val as SubjectItem["type"] })}
                    options={[
                      { label: "Core", value: "Core" },
                      { label: "Elective", value: "Elective" },
                      { label: "Practical", value: "Practical" },
                    ]}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Assigned Teacher</label>
                  <input
                    type="text"
                    value={form.teacher}
                    onChange={(e) => setForm({ ...form, teacher: e.target.value })}
                    placeholder="e.g. R. K. Sharma"
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Periods / Week</label>
                  <input
                    type="number"
                    value={form.periodsPerWeek}
                    onChange={(e) => setForm({ ...form, periodsPerWeek: e.target.value })}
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
                  Save Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
