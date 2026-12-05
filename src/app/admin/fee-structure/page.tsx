"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { Plus, IndianRupee, Percent, Clock, Calendar, Edit2, Trash2, X, ChevronDown, Check } from "lucide-react";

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

type FeeSlab = {
  id: string;
  className: string;
  category: "Day Scholar" | "Hosteller" | "RTE";
  tuition: number;
  admission: number;
  annual: number;
  examLab: number;
  frequency: "Monthly" | "Quarterly" | "Half-Yearly" | "Annual";
  dueDay: string;
};

const INITIAL_SLABS: FeeSlab[] = [
  { id: "1", className: "Class 1", category: "Day Scholar", tuition: 2500, admission: 5000, annual: 3000, examLab: 1200, frequency: "Monthly", dueDay: "10th of month" },
  { id: "2", className: "Class 2", category: "Day Scholar", tuition: 2500, admission: 5000, annual: 3000, examLab: 1200, frequency: "Monthly", dueDay: "10th of month" },
  { id: "3", className: "Class 5", category: "Day Scholar", tuition: 3000, admission: 6000, annual: 3500, examLab: 1500, frequency: "Monthly", dueDay: "10th of month" },
  { id: "4", className: "Class 8", category: "Day Scholar", tuition: 3600, admission: 7000, annual: 4000, examLab: 2200, frequency: "Monthly", dueDay: "10th of month" },
  { id: "5", className: "Class 10", category: "Day Scholar", tuition: 4200, admission: 8000, annual: 4500, examLab: 2800, frequency: "Monthly", dueDay: "10th of month" },
  { id: "6", className: "Class 10", category: "Hosteller", tuition: 4200, admission: 8000, annual: 9500, examLab: 2800, frequency: "Monthly", dueDay: "10th of month" },
];

const CONCESSIONS = [
  { name: "Sibling Discount", value: "10% on Tuition", criteria: "2nd child onwards", active: true },
  { name: "Staff Ward Concession", value: "50% on Tuition", criteria: "Full-time staff children", active: true },
  { name: "Merit Scholarship", value: "25% on Tuition", criteria: "95%+ in previous annual exam", active: true },
  { name: "RTE / EWS Quota", value: "100% Waiver", criteria: "Govt. verified EWS certificate", active: true },
];

export default function FeeStructurePage() {
  const [slabs, setSlabs] = useState<FeeSlab[]>(INITIAL_SLABS);
  const [concessions, setConcessions] = useState(CONCESSIONS);
  const [lateRules, setLateRules] = useState({
    graceDays: 5,
    finePerDay: 50,
    partialPayment: true,
  });
  const [isEditingRules, setIsEditingRules] = useState(false);
  const [isEditingConcessions, setIsEditingConcessions] = useState(false);

  const [academicYear, setAcademicYear] = useState("2026-27");
  const [selectedClass, setSelectedClass] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    className: "Class 1",
    category: "Day Scholar" as FeeSlab["category"],
    tuition: "2500",
    admission: "5000",
    annual: "3000",
    examLab: "1200",
    frequency: "Monthly" as FeeSlab["frequency"],
    dueDay: "10th of month",
  });

  const filteredSlabs = useMemo(() => {
    return slabs.filter((s) => {
      const matchClass = selectedClass === "All" || s.className === selectedClass;
      const matchCat = selectedCategory === "All" || s.category === selectedCategory;
      return matchClass && matchCat;
    });
  }, [slabs, selectedClass, selectedCategory]);

  const handleAddSlab = (e: React.FormEvent) => {
    e.preventDefault();
    const newSlab: FeeSlab = {
      id: Date.now().toString(),
      className: form.className,
      category: form.category,
      tuition: Number(form.tuition) || 0,
      admission: Number(form.admission) || 0,
      annual: Number(form.annual) || 0,
      examLab: Number(form.examLab) || 0,
      frequency: form.frequency,
      dueDay: form.dueDay,
    };
    setSlabs([newSlab, ...slabs]);
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setSlabs(slabs.filter((s) => s.id !== id));
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Top Controls */}
      <div className="bg-stone-100 p-3 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <CustomSelect
            value={academicYear}
            onChange={setAcademicYear}
            options={[
              { label: "AY 2026-27", value: "2026-27" },
              { label: "AY 2025-26", value: "2025-26" },
            ]}
          />

          <CustomSelect
            value={selectedClass}
            onChange={setSelectedClass}
            options={[
              { label: "All Classes", value: "All" },
              ...["Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8", "Class 9", "Class 10"].map((c) => ({
                label: c,
                value: c,
              })),
            ]}
          />

          <CustomSelect
            value={selectedCategory}
            onChange={setSelectedCategory}
            options={[
              { label: "All Categories", value: "All" },
              { label: "Day Scholar", value: "Day Scholar" },
              { label: "Hosteller", value: "Hosteller" },
              { label: "RTE", value: "RTE" },
            ]}
          />
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Fee Slab
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
        {[
          { label: "Active Fee Slabs", value: `${slabs.length} Slabs`, icon: IndianRupee, color: "text-blue-600" },
          { label: "Active Concessions", value: `${concessions.length} Rules`, icon: Percent, color: "text-emerald-600" },
          { label: "Default Due Date", value: "10th of Month", icon: Calendar, color: "text-amber-600" },
          { label: "Late Fine Policy", value: `₹ ${lateRules.finePerDay} / day`, icon: Clock, color: "text-purple-600" },
        ].map((item, idx) => (
          <div key={idx} className="bg-stone-100 p-4 rounded-xl border border-stone-200 flex items-center justify-between">
            <div>
              <p className="text-xs text-stone-500">{item.label}</p>
              <p className="text-lg font-semibold text-stone-800 mt-0.5">{item.value}</p>
            </div>
            <div className={`p-2 rounded-full bg-stone-200 ${item.color}`}>
              <item.icon className="w-4 h-4" />
            </div>
          </div>
        ))}
      </div>

      {/* Class-wise Fee Structure Table */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-bold text-stone-800">Class-wise Fee Heads ({academicYear})</h2>
            <p className="text-[11px] text-stone-500">Breakdown of tuition, admission, annual, and exam/lab charges</p>
          </div>
        </div>

        <div className="overflow-x-auto bg-white rounded border border-stone-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase bg-stone-50">
                <th className="py-2.5 px-3">Class</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Tuition</th>
                <th className="py-2.5 px-3">Admission (One-time)</th>
                <th className="py-2.5 px-3">Annual</th>
                <th className="py-2.5 px-3">Exam & Lab</th>
                <th className="py-2.5 px-3">Frequency</th>
                <th className="py-2.5 px-3">Due Date</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs text-stone-700">
              {filteredSlabs.map((slab) => (
                <tr key={slab.id} className="hover:bg-stone-50/80 transition">
                  <td className="py-2.5 px-3 font-semibold text-stone-800">{slab.className}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-600 text-[10px] font-medium">
                      {slab.category}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-medium">₹ {slab.tuition.toLocaleString("en-IN")}</td>
                  <td className="py-2.5 px-3">₹ {slab.admission.toLocaleString("en-IN")}</td>
                  <td className="py-2.5 px-3">₹ {slab.annual.toLocaleString("en-IN")}</td>
                  <td className="py-2.5 px-3">₹ {slab.examLab.toLocaleString("en-IN")}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-medium">
                      {slab.frequency}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-stone-500">{slab.dueDay}</td>
                  <td className="py-2.5 px-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button className="p-1 rounded hover:bg-stone-100 text-stone-500" data-tooltip="Edit">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(slab.id)}
                        className="p-1 rounded hover:bg-red-50 text-red-500"
                        data-tooltip="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredSlabs.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-6 text-center text-xs text-stone-400">
                    No fee slabs match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Concessions & Late Fine Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
        <div className="bg-stone-100 p-4 rounded-xl border border-stone-200 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-stone-800">Concessions & Scholarships</h3>
              <p className="text-[11px] text-stone-500">Auto-applied or approval-based fee waivers</p>
            </div>
            <div className="flex items-center gap-1.5">
              {isEditingConcessions && (
                <button
                  type="button"
                  onClick={() =>
                    setConcessions([
                      ...concessions,
                      { name: "New Concession", value: "100% on Tuition", criteria: "e.g. 3rd child free", active: true },
                    ])
                  }
                  className="px-2 py-1 text-[11px] font-medium rounded bg-blue-600 text-white hover:bg-blue-700 transition"
                >
                  + Add
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsEditingConcessions(!isEditingConcessions)}
                className="px-2.5 py-1 text-[11px] font-medium rounded bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 transition"
              >
                {isEditingConcessions ? "Save" : "Edit"}
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            {concessions.map((c, idx) => (
              <div key={idx} className="p-2.5 rounded bg-white border border-stone-200/80 flex items-center justify-between gap-2">
                {isEditingConcessions ? (
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                    <input
                      type="text"
                      value={c.name}
                      onChange={(e) => {
                        const updated = [...concessions];
                        updated[idx] = { ...updated[idx], name: e.target.value };
                        setConcessions(updated);
                      }}
                      className="px-2 py-1 text-xs border border-stone-200 rounded"
                    />
                    <input
                      type="text"
                      value={c.criteria}
                      onChange={(e) => {
                        const updated = [...concessions];
                        updated[idx] = { ...updated[idx], criteria: e.target.value };
                        setConcessions(updated);
                      }}
                      className="px-2 py-1 text-xs border border-stone-200 rounded"
                    />
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        value={c.value}
                        onChange={(e) => {
                          const updated = [...concessions];
                          updated[idx] = { ...updated[idx], value: e.target.value };
                          setConcessions(updated);
                        }}
                        className="w-full px-2 py-1 text-xs border border-stone-200 rounded"
                      />
                      <button
                        type="button"
                        onClick={() => setConcessions(concessions.filter((_, i) => i !== idx))}
                        className="p-1 rounded hover:bg-red-50 text-red-500 shrink-0"
                        data-tooltip="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <p className="text-xs font-semibold text-stone-800">{c.name}</p>
                      <p className="text-[11px] text-stone-500">{c.criteria}</p>
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded shrink-0">
                      {c.value}
                    </span>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-stone-100 p-4 rounded-xl border border-stone-200 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-stone-800">Late Fine & Installment Rules</h3>
              <p className="text-[11px] text-stone-500">Automated penalty and grace period configuration</p>
            </div>
            <button
              onClick={() => setIsEditingRules(!isEditingRules)}
              className="px-2.5 py-1 text-[11px] font-medium rounded bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 transition"
            >
              {isEditingRules ? "Save Rules" : "Edit Rules"}
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <div className="p-3 rounded bg-white border border-stone-200/80 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-stone-800">Grace Period</p>
                <p className="text-[11px] text-stone-500">Days allowed after due date without fine</p>
              </div>
              {isEditingRules ? (
                <input
                  type="number"
                  value={lateRules.graceDays}
                  onChange={(e) => setLateRules({ ...lateRules, graceDays: Number(e.target.value) || 0 })}
                  className="w-20 px-2 py-1 text-xs text-right border border-stone-200 rounded"
                />
              ) : (
                <span className="text-xs font-semibold text-stone-800 bg-stone-100 px-2.5 py-1 rounded">{lateRules.graceDays} Days</span>
              )}
            </div>
            <div className="p-3 rounded bg-white border border-stone-200/80 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-stone-800">Late Fee Rate</p>
                <p className="text-[11px] text-stone-500">Charged automatically after grace period</p>
              </div>
              {isEditingRules ? (
                <input
                  type="number"
                  value={lateRules.finePerDay}
                  onChange={(e) => setLateRules({ ...lateRules, finePerDay: Number(e.target.value) || 0 })}
                  className="w-20 px-2 py-1 text-xs text-right border border-stone-200 rounded"
                />
              ) : (
                <span className="text-xs font-semibold text-red-600 bg-red-50 px-2.5 py-1 rounded">₹ {lateRules.finePerDay} / day</span>
              )}
            </div>
            <div className="p-3 rounded bg-white border border-stone-200/80 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-stone-800">Partial Payment</p>
                <p className="text-[11px] text-stone-500">Allow parents to pay in partial installments</p>
              </div>
              {isEditingRules ? (
                <button
                  type="button"
                  onClick={() => setLateRules({ ...lateRules, partialPayment: !lateRules.partialPayment })}
                  className={`px-2.5 py-1 text-xs font-semibold rounded ${
                    lateRules.partialPayment ? "bg-blue-600 text-white" : "bg-stone-200 text-stone-700"
                  }`}
                >
                  {lateRules.partialPayment ? "Enabled" : "Disabled"}
                </button>
              ) : (
                <span className={`text-xs font-semibold px-2.5 py-1 rounded ${lateRules.partialPayment ? "text-blue-700 bg-blue-50" : "text-stone-600 bg-stone-100"}`}>
                  {lateRules.partialPayment ? "Enabled" : "Disabled"}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Fee Slab Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-stone-200 w-full max-w-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-stone-800">Add Fee Slab</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded hover:bg-stone-100 text-stone-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddSlab} className="flex flex-col gap-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Class</label>
                  <CustomSelect
                    value={form.className}
                    onChange={(val) => setForm({ ...form, className: val })}
                    options={["Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8", "Class 9", "Class 10"].map((c) => ({
                      label: c,
                      value: c,
                    }))}
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Category</label>
                  <CustomSelect
                    value={form.category}
                    onChange={(val) => setForm({ ...form, category: val as FeeSlab["category"] })}
                    options={[
                      { label: "Day Scholar", value: "Day Scholar" },
                      { label: "Hosteller", value: "Hosteller" },
                      { label: "RTE", value: "RTE" },
                    ]}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Tuition Fee (₹)</label>
                  <input
                    type="number"
                    value={form.tuition}
                    onChange={(e) => setForm({ ...form, tuition: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Admission Fee (₹)</label>
                  <input
                    type="number"
                    value={form.admission}
                    onChange={(e) => setForm({ ...form, admission: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Annual Charges (₹)</label>
                  <input
                    type="number"
                    value={form.annual}
                    onChange={(e) => setForm({ ...form, annual: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Exam & Lab (₹)</label>
                  <input
                    type="number"
                    value={form.examLab}
                    onChange={(e) => setForm({ ...form, examLab: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Frequency</label>
                  <CustomSelect
                    value={form.frequency}
                    onChange={(val) => setForm({ ...form, frequency: val as FeeSlab["frequency"] })}
                    options={[
                      { label: "Monthly", value: "Monthly" },
                      { label: "Quarterly", value: "Quarterly" },
                      { label: "Half-Yearly", value: "Half-Yearly" },
                      { label: "Annual", value: "Annual" },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Due Date</label>
                  <input
                    type="text"
                    value={form.dueDay}
                    onChange={(e) => setForm({ ...form, dueDay: e.target.value })}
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
                  Save Slab
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
