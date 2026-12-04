"use client";

import { useState, useRef, useEffect } from "react";
import { Printer, ChevronDown, Check } from "lucide-react";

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

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const PERIODS = [
  { label: "Period 1", time: "08:00 - 08:45" },
  { label: "Period 2", time: "08:45 - 09:30" },
  { label: "Period 3", time: "09:30 - 10:15" },
  { label: "Break", time: "10:15 - 10:45" },
  { label: "Period 4", time: "10:45 - 11:30" },
  { label: "Period 5", time: "11:30 - 12:15" },
  { label: "Period 6", time: "12:15 - 01:00" },
];

const SCHEDULE: Record<string, { subject: string; teacher: string }[]> = {
  Monday: [
    { subject: "Mathematics", teacher: "R. K. Sharma" },
    { subject: "Science", teacher: "Priya Nair" },
    { subject: "English", teacher: "Amit Verma" },
    { subject: "Lunch Break", teacher: "" },
    { subject: "Hindi", teacher: "Sunita Rao" },
    { subject: "Computer", teacher: "Neha Gupta" },
    { subject: "Social Studies", teacher: "V. Mishra" },
  ],
  Tuesday: [
    { subject: "Science", teacher: "Priya Nair" },
    { subject: "Mathematics", teacher: "R. K. Sharma" },
    { subject: "Hindi", teacher: "Sunita Rao" },
    { subject: "Lunch Break", teacher: "" },
    { subject: "English", teacher: "Amit Verma" },
    { subject: "Social Studies", teacher: "V. Mishra" },
    { subject: "Sports", teacher: "Vikram Joshi" },
  ],
  Wednesday: [
    { subject: "English", teacher: "Amit Verma" },
    { subject: "Mathematics", teacher: "R. K. Sharma" },
    { subject: "Science", teacher: "Priya Nair" },
    { subject: "Lunch Break", teacher: "" },
    { subject: "Computer", teacher: "Neha Gupta" },
    { subject: "Hindi", teacher: "Sunita Rao" },
    { subject: "Library", teacher: "K. Das" },
  ],
  Thursday: [
    { subject: "Mathematics", teacher: "R. K. Sharma" },
    { subject: "English", teacher: "Amit Verma" },
    { subject: "Social Studies", teacher: "V. Mishra" },
    { subject: "Lunch Break", teacher: "" },
    { subject: "Science", teacher: "Priya Nair" },
    { subject: "Hindi", teacher: "Sunita Rao" },
    { subject: "Computer", teacher: "Neha Gupta" },
  ],
  Friday: [
    { subject: "Science", teacher: "Priya Nair" },
    { subject: "Hindi", teacher: "Sunita Rao" },
    { subject: "Mathematics", teacher: "R. K. Sharma" },
    { subject: "Lunch Break", teacher: "" },
    { subject: "English", teacher: "Amit Verma" },
    { subject: "Social Studies", teacher: "V. Mishra" },
    { subject: "Fine Arts", teacher: "Kavita Das" },
  ],
  Saturday: [
    { subject: "Mathematics", teacher: "R. K. Sharma" },
    { subject: "Computer", teacher: "Neha Gupta" },
    { subject: "English", teacher: "Amit Verma" },
    { subject: "Lunch Break", teacher: "" },
    { subject: "Activity / Club", teacher: "All Staff" },
    { subject: "-", teacher: "" },
    { subject: "-", teacher: "" },
  ],
};

export default function TimetablePage() {
  const [selectedClass, setSelectedClass] = useState("Class 10");
  const [selectedSection, setSelectedSection] = useState("Section A");

  return (
    <div className="flex flex-col gap-3">
      {/* Controls Bar */}
      <div className="bg-stone-100 p-3 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <CustomSelect
            value={selectedClass}
            onChange={setSelectedClass}
            options={["Class 1", "Class 5", "Class 8", "Class 10"].map((c) => ({ label: c, value: c }))}
          />
          <CustomSelect
            value={selectedSection}
            onChange={setSelectedSection}
            options={["Section A", "Section B", "Section C"].map((s) => ({ label: s, value: s }))}
          />
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          <Printer className="w-3.5 h-3.5" />
          Print Timetable
        </button>
      </div>

      {/* Weekly Timetable Grid */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200">
        <div className="mb-2.5">
          <h2 className="text-sm font-bold text-stone-800">
            Weekly Timetable — {selectedClass} ({selectedSection})
          </h2>
          <p className="text-[11px] text-stone-500">Monday to Saturday period schedule</p>
        </div>

        <div className="overflow-x-auto bg-white rounded border border-stone-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase bg-stone-50">
                <th className="py-2.5 px-3">Day</th>
                {PERIODS.map((p) => (
                  <th key={p.label} className="py-2.5 px-3">
                    <div>{p.label}</div>
                    <div className="text-[10px] font-normal text-stone-400">{p.time}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs text-stone-700">
              {DAYS.map((day) => (
                <tr key={day} className="hover:bg-stone-50/60 transition">
                  <td className="py-2.5 px-3 font-semibold text-stone-800">{day}</td>
                  {SCHEDULE[day].map((slot, idx) => (
                    <td key={idx} className="py-2.5 px-3">
                      {slot.subject === "Lunch Break" ? (
                        <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-500 text-[10px] font-medium">
                          Break
                        </span>
                      ) : (
                        <div>
                          <p className="font-medium text-stone-800">{slot.subject}</p>
                          {slot.teacher && <p className="text-[10px] text-stone-500">{slot.teacher}</p>}
                        </div>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
