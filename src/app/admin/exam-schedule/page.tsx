"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, Printer, Trash2, ChevronDown, Check, X } from "lucide-react";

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

type ScheduleRow = {
  id: string;
  date: string;
  subject: string;
  time: string;
  room: string;
  invigilator: string;
};

const INITIAL_SCHEDULE: ScheduleRow[] = [
  { id: "1", date: "10 Dec 2026 (Thu)", subject: "Mathematics", time: "09:00 AM - 12:00 PM", room: "Hall A", invigilator: "R. K. Sharma" },
  { id: "2", date: "12 Dec 2026 (Sat)", subject: "Science", time: "09:00 AM - 12:00 PM", room: "Hall A", invigilator: "Priya Nair" },
  { id: "3", date: "15 Dec 2026 (Tue)", subject: "English", time: "09:00 AM - 12:00 PM", room: "Room 102", invigilator: "Amit Verma" },
  { id: "4", date: "17 Dec 2026 (Thu)", subject: "Hindi", time: "09:00 AM - 12:00 PM", room: "Room 102", invigilator: "Sunita Rao" },
  { id: "5", date: "19 Dec 2026 (Sat)", subject: "Computer Science", time: "09:00 AM - 11:30 AM", room: "Lab 1", invigilator: "Neha Gupta" },
];

export default function ExamSchedulePage() {
  const [selectedExam, setSelectedExam] = useState("Half-Yearly Examination");
  const [selectedClass, setSelectedClass] = useState("Class 10");
  const [rows, setRows] = useState<ScheduleRow[]>(INITIAL_SCHEDULE);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    date: "",
    subject: "",
    time: "09:00 AM - 12:00 PM",
    room: "Hall A",
    invigilator: "",
  });

  const handleDelete = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setRows((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        date: form.date,
        subject: form.subject,
        time: form.time,
        room: form.room,
        invigilator: form.invigilator || "TBD",
      },
    ]);
    setIsModalOpen(false);
    setForm({ date: "", subject: "", time: "09:00 AM - 12:00 PM", room: "Hall A", invigilator: "" });
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Controls Bar */}
      <div className="bg-stone-100 p-3 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <CustomSelect
            value={selectedExam}
            onChange={setSelectedExam}
            options={[
              { label: "Half-Yearly Examination", value: "Half-Yearly Examination" },
              { label: "Pre-Board Examination", value: "Pre-Board Examination" },
              { label: "Annual Examination", value: "Annual Examination" },
            ]}
          />
          <CustomSelect
            value={selectedClass}
            onChange={setSelectedClass}
            options={["Class 1", "Class 5", "Class 8", "Class 10"].map((c) => ({ label: c, value: c }))}
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-stone-200 text-stone-700 rounded hover:bg-stone-50 transition"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Date Sheet
          </button>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Paper
          </button>
        </div>
      </div>

      {/* Date Sheet Table */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200">
        <div className="mb-2.5">
          <h2 className="text-sm font-bold text-stone-800">
            {selectedExam} — {selectedClass}
          </h2>
          <p className="text-[11px] text-stone-500">Subject-wise exam timetable, room allocation, and invigilators</p>
        </div>
        <div className="overflow-x-auto bg-white rounded border border-stone-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase bg-stone-50">
                <th className="py-2.5 px-3">Date & Day</th>
                <th className="py-2.5 px-3">Subject</th>
                <th className="py-2.5 px-3">Time Slot</th>
                <th className="py-2.5 px-3">Room / Hall</th>
                <th className="py-2.5 px-3">Invigilator</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs text-stone-700">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-stone-50/80 transition">
                  <td className="py-2.5 px-3 font-medium text-stone-800">{r.date}</td>
                  <td className="py-2.5 px-3 font-semibold text-blue-600">{r.subject}</td>
                  <td className="py-2.5 px-3 text-stone-600">{r.time}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-700 text-[10px] font-medium">
                      {r.room}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-stone-600">{r.invigilator}</td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(r.id)}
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

      {/* Add Paper Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-stone-200 w-full max-w-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-stone-800">Add Exam Paper</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded hover:bg-stone-100 text-stone-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="flex flex-col gap-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Date & Day</label>
                  <input
                    type="text"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    placeholder="e.g. 21 Dec 2026 (Mon)"
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Subject</label>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="e.g. Social Studies"
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Time Slot</label>
                  <input
                    type="text"
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Room / Hall</label>
                  <input
                    type="text"
                    value={form.room}
                    onChange={(e) => setForm({ ...form, room: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-stone-600 font-medium mb-1">Invigilator</label>
                <input
                  type="text"
                  value={form.invigilator}
                  onChange={(e) => setForm({ ...form, invigilator: e.target.value })}
                  placeholder="e.g. R. K. Sharma"
                  className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                />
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
                  Add to Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
