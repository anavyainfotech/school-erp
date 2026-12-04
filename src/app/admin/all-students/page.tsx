"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bus,
  CreditCard,
  Download,
  Edit3,
  Eye,
  FileWarning,
  GraduationCap,
  IdCard,
  MessageSquare,
  Plus,
  Printer,
  Search,
  Send,
  UserCheck,
  Users,
} from "lucide-react";
import {
  BUS_ROUTE_FEES,
  CLASS_OPTIONS,
  StudentKpiStrip,
  StudentModal,
  StudentSelect,
  StudentToast,
  countSubmittedDocs,
  exportStudentsCsv,
  hasMissingDocs,
  useStudentStore,
  useStudentToast,
  type FeeQuota,
  type HouseColor,
  type StudentItem,
} from "@/components/admin/students/student-shared";

type RiskChip = "All" | "Low Attendance (<75%)" | "Pending Fees" | "Missing Docs";

export default function AllStudentsPage() {
  const { students, setStudents } = useStudentStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [riskChip, setRiskChip] = useState<RiskChip>("All");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [viewing, setViewing] = useState<StudentItem | null>(null);
  const [editing, setEditing] = useState<StudentItem | null>(null);
  const [bulkMessageOpen, setBulkMessageOpen] = useState(false);
  const [bulkMessageText, setBulkMessageText] = useState(
    "Dear Parent, please review your ward's attendance & fee status at Deep Light Public School."
  );
  const [idCardsOpen, setIdCardsOpen] = useState(false);
  const [bulkHouse, setBulkHouse] = useState<HouseColor>("Blue");
  const [bulkRoute, setBulkRoute] = useState("Route 1 - Civil Lines");
  const { message, showToast, clearToast } = useStudentToast();

  const classList = useMemo(
    () => ["All", ...Array.from(new Set(students.map((s) => s.className)))],
    [students]
  );

  const lowAttendanceCount = useMemo(
    () => students.filter((s) => s.attendancePct < 75).length,
    [students]
  );
  const pendingFeeCount = useMemo(
    () => students.filter((s) => s.feeStatus !== "Paid").length,
    [students]
  );
  const missingDocsCount = useMemo(
    () => students.filter((s) => hasMissingDocs(s.documents)).length,
    [students]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return students.filter((s) => {
      const matchSearch =
        s.name.toLowerCase().includes(q) ||
        s.admissionNo.toLowerCase().includes(q) ||
        s.fatherName.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q);
      const matchClass = classFilter === "All" || s.className === classFilter;
      const matchStatus = statusFilter === "All" || s.status === statusFilter;
      const matchRisk =
        riskChip === "All" ||
        (riskChip === "Low Attendance (<75%)" && s.attendancePct < 75) ||
        (riskChip === "Pending Fees" && s.feeStatus !== "Paid") ||
        (riskChip === "Missing Docs" && hasMissingDocs(s.documents));
      return matchSearch && matchClass && matchStatus && matchRisk;
    });
  }, [students, searchQuery, classFilter, statusFilter, riskChip]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filtered.length) setSelectedIds([]);
    else setSelectedIds(filtered.map((s) => s.id));
  };

  const appendAudit = (student: StudentItem, action: string): StudentItem => ({
    ...student,
    auditLog: [{ at: "2026-12-04", by: "Director / Admin", action }, ...student.auditLog],
  });

  const toggleStatus = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const nextStatus = s.status === "Active" ? "Inactive" : "Active";
        return appendAudit({ ...s, status: nextStatus }, `Changed status to ${nextStatus}`);
      })
    );
    showToast("Updated student status & logged audit entry");
  };

  const toggleDocument = (studentId: string, docKey: keyof StudentItem["documents"]) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        const nextDocs = { ...s.documents, [docKey]: !s.documents[docKey] };
        const updated = appendAudit(
          { ...s, documents: nextDocs },
          `${nextDocs[docKey] ? "Verified" : "Unchecked"} document: ${docKey}`
        );
        setViewing(updated);
        return updated;
      })
    );
    showToast("Updated document verification");
  };

  const markFeesPaid = (studentId: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        const updated = appendAudit(
          { ...s, feeStatus: "Paid", feePendingAmount: 0 },
          "Cleared pending fee dues"
        );
        setViewing(updated);
        return updated;
      })
    );
    showToast("Marked fee dues as Paid");
  };

  const applyBulkHouse = () => {
    setStudents((prev) =>
      prev.map((s) =>
        selectedIds.includes(s.id)
          ? appendAudit({ ...s, house: bulkHouse }, `Assigned ${bulkHouse} House (bulk)`)
          : s
      )
    );
    showToast(`Assigned ${bulkHouse} House to ${selectedIds.length} student(s)`);
  };

  const applyBulkRoute = () => {
    setStudents((prev) =>
      prev.map((s) =>
        selectedIds.includes(s.id)
          ? appendAudit({ ...s, busRoute: bulkRoute }, `Assigned ${bulkRoute} (bulk)`)
          : s
      )
    );
    showToast(`Assigned ${bulkRoute} to ${selectedIds.length} student(s)`);
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const withAudit = appendAudit(editing, `Edited profile (${editing.className}-${editing.section})`);
    setStudents((prev) => prev.map((s) => (s.id === editing.id ? withAudit : s)));
    showToast(`Saved changes for ${editing.name}`);
    setEditing(null);
  };

  const selectedStudents = students.filter((s) => selectedIds.includes(s.id));

  return (
    <div className="flex flex-col gap-3">
      <StudentKpiStrip
        items={[
          { label: "Total Students", value: `${students.length}`, icon: Users, color: "text-blue-600" },
          {
            label: "Active",
            value: `${students.filter((s) => s.status === "Active").length}`,
            icon: UserCheck,
            color: "text-emerald-600",
          },
          {
            label: "Low Attendance (<75%)",
            value: `${lowAttendanceCount}`,
            icon: AlertTriangle,
            color: "text-rose-600",
          },
          {
            label: "Missing Documents",
            value: `${missingDocsCount}`,
            icon: FileWarning,
            color: "text-amber-600",
          },
        ]}
      />

      {/* Director Risk Filter Chips */}
      <div className="bg-stone-100 px-3 py-2.5 rounded-xl border border-stone-200 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-stone-500 mr-1">
          Director Alerts:
        </span>
        {(
          [
            { key: "All", label: `All (${students.length})` },
            { key: "Low Attendance (<75%)", label: `Low Attendance <75% (${lowAttendanceCount})` },
            { key: "Pending Fees", label: `Pending Fees (${pendingFeeCount})` },
            { key: "Missing Docs", label: `Missing Docs (${missingDocsCount})` },
          ] as const
        ).map((chip) => {
          const active = riskChip === chip.key;
          return (
            <button
              key={chip.key}
              type="button"
              onClick={() => setRiskChip(chip.key)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition cursor-pointer ${
                active
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-stone-700 border-stone-200 hover:bg-stone-50"
              }`}
            >
              {chip.label}
            </button>
          );
        })}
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
              placeholder="Search name, admission no, parent..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300 w-56"
            />
          </div>
          <StudentSelect
            value={classFilter}
            onChange={setClassFilter}
            options={classList.map((c) => ({ label: c === "All" ? "All Classes" : c, value: c }))}
          />
          <StudentSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: "All Status", value: "All" },
              { label: "Active", value: "Active" },
              { label: "Inactive", value: "Inactive" },
            ]}
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              exportStudentsCsv(
                "all-students.csv",
                ["Admission No", "Name", "Father", "Class", "Section", "Roll No", "Quota", "House", "Bus Route", "Phone", "Attendance %", "Fee Status", "Status"],
                filtered.map((s) => [
                  s.admissionNo,
                  s.name,
                  s.fatherName,
                  s.className,
                  s.section,
                  s.rollNo,
                  s.quota,
                  s.house,
                  s.busRoute,
                  s.phone,
                  s.attendancePct,
                  s.feeStatus,
                  s.status,
                ])
              );
              showToast(`Exported ${filtered.length} student(s) to CSV`);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-stone-200 text-stone-700 rounded hover:bg-stone-50 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <Link
            href="/admin/new-admission"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            New Admission
          </Link>
        </div>
      </div>

      {/* Bulk Action Bar (appears when rows are checked) */}
      {selectedIds.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-blue-900">
            {selectedIds.length} student(s) selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1">
              <StudentSelect
                value={bulkHouse}
                onChange={(val) => setBulkHouse(val as HouseColor)}
                options={[
                  { label: "Blue House", value: "Blue" },
                  { label: "Red House", value: "Red" },
                  { label: "Green House", value: "Green" },
                  { label: "Yellow House", value: "Yellow" },
                ]}
              />
              <button
                type="button"
                onClick={applyBulkHouse}
                className="px-2.5 py-1.5 rounded bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                Set House
              </button>
            </div>
            <div className="flex items-center gap-1">
              <StudentSelect
                value={bulkRoute}
                onChange={setBulkRoute}
                options={Object.keys(BUS_ROUTE_FEES).map((r) => ({ label: r, value: r }))}
              />
              <button
                type="button"
                onClick={applyBulkRoute}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                <Bus className="w-3 h-3" /> Set Route
              </button>
            </div>
            <button
              type="button"
              onClick={() => setIdCardsOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 cursor-pointer"
            >
              <IdCard className="w-3.5 h-3.5 text-blue-600" /> Print ID Cards
            </button>
            <button
              type="button"
              onClick={() => setBulkMessageOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" /> WhatsApp Notice
            </button>
          </div>
        </div>
      )}

      {/* Students Table */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200">
        <div className="overflow-x-auto bg-white rounded border border-stone-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase bg-stone-50">
                <th className="py-2.5 px-3 w-8">
                  <input
                    type="checkbox"
                    checked={filtered.length > 0 && selectedIds.length === filtered.length}
                    onChange={toggleSelectAll}
                    className="w-3.5 h-3.5 accent-blue-600 cursor-pointer"
                    aria-label="Select all students"
                  />
                </th>
                <th className="py-2.5 px-3">Student &amp; Adm No</th>
                <th className="py-2.5 px-3">Class &amp; House</th>
                <th className="py-2.5 px-3">Docs</th>
                <th className="py-2.5 px-3">Fee / Quota</th>
                <th className="py-2.5 px-3">Attendance</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-stone-500">
                    No students match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => {
                  const docsCount = countSubmittedDocs(s.documents);
                  return (
                    <tr
                      key={s.id}
                      onClick={() => setViewing(s)}
                      className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                    >
                      <td className="py-2.5 px-3" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(s.id)}
                          onChange={() => toggleSelect(s.id)}
                          className="w-3.5 h-3.5 accent-blue-600 cursor-pointer"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-blue-700 hover:underline">{s.name}</div>
                        <div className="text-[11px] font-mono text-stone-400">
                          {s.admissionNo} · {s.fatherName}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-stone-700">
                        <div>
                          {s.className} - {s.section} (#{s.rollNo})
                        </div>
                        <div className="text-[11px] text-stone-400">
                          {s.house} House · {s.busRoute}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                            docsCount === 5
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          {docsCount}/5
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                            s.feeStatus === "Paid"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : s.feeStatus === "Partial"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}
                        >
                          {s.feeStatus}
                        </span>
                        <div className="text-[11px] text-stone-400 mt-0.5">{s.quota}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={
                            s.attendancePct < 75
                              ? "font-semibold text-rose-600"
                              : "text-stone-700"
                          }
                        >
                          {s.attendancePct}%
                        </span>
                      </td>
                      <td className="py-2.5 px-3" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => toggleStatus(s.id)}
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium border cursor-pointer ${
                            s.status === "Active"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-stone-200/70 text-stone-600 border-stone-300"
                          }`}
                        >
                          {s.status}
                        </button>
                      </td>
                      <td className="py-2.5 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewing(s)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-stone-200 text-stone-700 hover:bg-stone-100 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" /> Profile
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditing({ ...s })}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-stone-200 text-stone-700 hover:bg-stone-100 cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" /> Edit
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

      {/* Complete Student Profile Modal (All Details in One Place) */}
      <StudentModal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing ? `Student Profile · ${viewing.name} (${viewing.admissionNo})` : ""}
        maxWidth="max-w-3xl"
      >
        {viewing && (
          <div className="space-y-4 text-xs">
            {/* Top Summary Banner */}
            <div className="p-3 rounded-lg bg-stone-100 border border-stone-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-stone-800">{viewing.name}</h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                      viewing.status === "Active"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-stone-200 text-stone-700 border-stone-300"
                    }`}
                  >
                    {viewing.status}
                  </span>
                </div>
                <p className="text-stone-500 mt-0.5">
                  {viewing.admissionNo} · {viewing.className} - Sec {viewing.section} (Roll #{viewing.rollNo}) ·{" "}
                  {viewing.quota}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditing({ ...viewing });
                    setViewing(null);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" /> Edit Profile
                </button>
              </div>
            </div>

            {/* 1. Identity, Parent & Contact Details */}
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-wide text-stone-500 mb-2">
                Personal, Contact &amp; Medical Details
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <div className="p-2.5 rounded bg-stone-50 border border-stone-200">
                  <p className="text-stone-400">Father&apos;s Name</p>
                  <p className="font-semibold text-stone-800">{viewing.fatherName}</p>
                </div>
                <div className="p-2.5 rounded bg-stone-50 border border-stone-200">
                  <p className="text-stone-400">Gender &amp; DOB</p>
                  <p className="font-semibold text-stone-800">
                    {viewing.gender} · {viewing.dob}
                  </p>
                </div>
                <div className="p-2.5 rounded bg-stone-50 border border-stone-200">
                  <p className="text-stone-400">House &amp; Blood Group</p>
                  <p className="font-semibold text-stone-800">
                    {viewing.house} House · {viewing.bloodGroup}
                  </p>
                </div>
                <div className="p-2.5 rounded bg-stone-50 border border-stone-200">
                  <p className="text-stone-400">Mobile No</p>
                  <p className="font-semibold text-stone-800">{viewing.phone}</p>
                </div>
                <div className="p-2.5 rounded bg-stone-50 border border-stone-200">
                  <p className="text-stone-400">Emergency Contact</p>
                  <p className="font-semibold text-stone-800">{viewing.emergencyContact}</p>
                </div>
                <div className="p-2.5 rounded bg-stone-50 border border-stone-200">
                  <p className="text-stone-400">Bus Route</p>
                  <p className="font-semibold text-stone-800">{viewing.busRoute}</p>
                </div>
                <div className="p-2.5 rounded bg-stone-50 border border-stone-200 sm:col-span-2">
                  <p className="text-stone-400">Address</p>
                  <p className="font-medium text-stone-800">
                    {viewing.address}, {viewing.district}
                  </p>
                </div>
                <div className="p-2.5 rounded bg-stone-50 border border-stone-200">
                  <p className="text-stone-400">Medical Notes</p>
                  <p className="font-medium text-amber-700">{viewing.medicalNotes}</p>
                </div>
              </div>
            </div>

            {/* 2. Academics, Attendance & Fee Ledger */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="p-3 rounded bg-stone-50 border border-stone-200">
                <p className="text-stone-400">Attendance</p>
                <p
                  className={`text-lg font-bold mt-0.5 ${
                    viewing.attendancePct < 75 ? "text-rose-600" : "text-stone-800"
                  }`}
                >
                  {viewing.attendancePct}%
                </p>
                <p className="text-[11px] text-stone-500">
                  {viewing.attendancePct < 75 ? "Below 75% threshold" : "Exam eligible"}
                </p>
              </div>
              <div className="p-3 rounded bg-stone-50 border border-stone-200">
                <p className="text-stone-400">Last Exam Average</p>
                <p className="text-lg font-bold text-stone-800 mt-0.5">{viewing.examAvgPct}%</p>
                <p className="text-[11px] text-stone-500">
                  {viewing.examAvgPct >= 40 ? "Passing standing" : "Needs attention"}
                </p>
              </div>
              <div className="p-3 rounded bg-stone-50 border border-stone-200 flex items-center justify-between gap-2">
                <div>
                  <p className="text-stone-400">Fee Balance</p>
                  <p className="text-lg font-bold text-stone-800 mt-0.5">
                    ₹{viewing.feePendingAmount.toLocaleString("en-IN")}
                  </p>
                  <p className="text-[11px] text-stone-500">{viewing.feeStatus}</p>
                </div>
                {viewing.feePendingAmount > 0 && (
                  <button
                    type="button"
                    onClick={() => markFeesPaid(viewing.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-blue-600 text-white font-medium hover:bg-blue-700 cursor-pointer shrink-0"
                  >
                    <CreditCard className="w-3 h-3" /> Clear
                  </button>
                )}
              </div>
            </div>

            {/* 3. Document Verification Checklist */}
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-wide text-stone-500 mb-2">
                Documents ({countSubmittedDocs(viewing.documents)}/5 Verified)
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {(
                  [
                    ["birthCert", "Birth Cert"],
                    ["prevTc", "Previous TC"],
                    ["aadhaar", "Aadhaar"],
                    ["photo", "Photo"],
                    ["reportCard", "Report Card"],
                  ] as const
                ).map(([key, label]) => {
                  const ok = viewing.documents[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleDocument(viewing.id, key)}
                      className={`p-2 rounded border text-left cursor-pointer transition ${
                        ok
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                    >
                      <div className="font-medium">{label}</div>
                      <div className="text-[10px] mt-0.5">{ok ? "Verified" : "Missing"}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Audit History */}
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-wide text-stone-500 mb-2">
                Audit Log
              </h4>
              <div className="space-y-1.5">
                {viewing.auditLog.map((entry, idx) => (
                  <div
                    key={idx}
                    className="px-3 py-2 rounded bg-stone-50 border border-stone-200 flex items-center justify-between gap-2"
                  >
                    <span className="text-stone-800">{entry.action}</span>
                    <span className="text-[11px] text-stone-400 shrink-0">
                      {entry.by} · {entry.at}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </StudentModal>

      {/* Edit Student Modal */}
      <StudentModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? `Edit Student: ${editing.admissionNo}` : ""}
      >
        {editing && (
          <form onSubmit={saveEdit} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-stone-600 mb-1">Full Name</label>
                <input
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full px-3 py-1.5 border border-stone-200 rounded bg-white"
                />
              </div>
              <div>
                <label className="block font-medium text-stone-600 mb-1">Class</label>
                <StudentSelect
                  value={editing.className}
                  onChange={(val) => setEditing({ ...editing, className: val })}
                  options={CLASS_OPTIONS.map((c) => ({ label: c, value: c }))}
                />
              </div>
              <div>
                <label className="block font-medium text-stone-600 mb-1">Section</label>
                <StudentSelect
                  value={editing.section}
                  onChange={(val) => setEditing({ ...editing, section: val })}
                  options={["A", "B", "C"].map((sec) => ({ label: `Section ${sec}`, value: sec }))}
                />
              </div>
              <div>
                <label className="block font-medium text-stone-600 mb-1">Fee Quota</label>
                <StudentSelect
                  value={editing.quota}
                  onChange={(val) => setEditing({ ...editing, quota: val as FeeQuota })}
                  options={["Regular", "RTE", "Scholarship", "Staff Child"].map((q) => ({
                    label: q,
                    value: q,
                  }))}
                />
              </div>
              <div>
                <label className="block font-medium text-stone-600 mb-1">School House</label>
                <StudentSelect
                  value={editing.house}
                  onChange={(val) => setEditing({ ...editing, house: val as HouseColor })}
                  options={["Blue", "Red", "Green", "Yellow"].map((h) => ({ label: h, value: h }))}
                />
              </div>
              <div>
                <label className="block font-medium text-stone-600 mb-1">Bus Route</label>
                <StudentSelect
                  value={editing.busRoute}
                  onChange={(val) => setEditing({ ...editing, busRoute: val })}
                  options={Object.keys(BUS_ROUTE_FEES).map((r) => ({ label: r, value: r }))}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-3 py-1.5 rounded border border-stone-200 text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 rounded bg-blue-600 text-white font-medium hover:bg-blue-700 cursor-pointer"
              >
                Save &amp; Log Audit
              </button>
            </div>
          </form>
        )}
      </StudentModal>

      {/* Bulk WhatsApp Notice Modal */}
      <StudentModal
        open={bulkMessageOpen}
        onClose={() => setBulkMessageOpen(false)}
        title={`Send Bulk WhatsApp Notice (${selectedStudents.length} Parents)`}
      >
        <div className="space-y-3 text-xs">
          <div className="p-2.5 rounded bg-stone-50 border border-stone-200 text-stone-600">
            Recipients:{" "}
            <span className="font-medium text-stone-800">
              {selectedStudents.map((s) => s.name).join(", ")}
            </span>
          </div>
          <textarea
            rows={4}
            value={bulkMessageText}
            onChange={(e) => setBulkMessageText(e.target.value)}
            className="w-full p-2.5 border border-stone-200 rounded bg-white"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setBulkMessageOpen(false)}
              className="px-3 py-1.5 rounded border border-stone-200 text-stone-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setBulkMessageOpen(false);
                showToast(`Queued WhatsApp notice for ${selectedStudents.length} parent(s)`);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-blue-600 text-white font-medium hover:bg-blue-700 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Send Notice
            </button>
          </div>
        </div>
      </StudentModal>

      {/* Batch ID Cards Preview Modal */}
      <StudentModal
        open={idCardsOpen}
        onClose={() => setIdCardsOpen(false)}
        title={`Printable Student ID Cards (${selectedStudents.length})`}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {selectedStudents.map((st) => (
              <div
                key={st.id}
                className="border border-stone-300 rounded-xl p-3.5 bg-stone-50 space-y-2"
              >
                <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                  <div className="flex items-center gap-1.5 font-semibold text-blue-700">
                    <GraduationCap className="w-4 h-4" />
                    <span>Anavya Public School</span>
                  </div>
                  <span className="font-mono text-[10px] text-stone-500">{st.admissionNo}</span>
                </div>
                <div>
                  <p className="text-sm font-bold text-stone-800">{st.name}</p>
                  <p className="text-stone-600">
                    {st.className} - Sec {st.section} (Roll #{st.rollNo})
                  </p>
                  <p className="text-stone-500 mt-1">
                    Father: {st.fatherName} · Blood: {st.bloodGroup}
                  </p>
                  <p className="text-stone-500">Emergency: {st.emergencyContact}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setIdCardsOpen(false);
                showToast(`Prepared ${selectedStudents.length} ID card(s) for printing`);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white font-medium hover:bg-blue-700 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print ID Cards
            </button>
          </div>
        </div>
      </StudentModal>

      <StudentToast message={message} onClose={clearToast} />
    </div>
  );
}
