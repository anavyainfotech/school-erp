"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bus,
  Camera,
  CheckCircle2,
  FileCheck2,
  GraduationCap,
  Link2,
  Phone,
  ShieldCheck,
  Upload,
  UserPlus,
  X,
} from "lucide-react";
import {
  BUS_ROUTE_FEES,
  CLASS_OPTIONS,
  StudentSelect,
  StudentToast,
  countSubmittedDocs,
  useStudentStore,
  useStudentToast,
  type DocumentChecklist,
  type FeeQuota,
  type HouseColor,
  type StudentItem,
} from "@/components/admin/students/student-shared";

export default function NewAdmissionPage() {
  const { students, setStudents, admissionDraft, setAdmissionDraft } = useStudentStore();
  const [recentAdmitted, setRecentAdmitted] = useState<StudentItem[]>([]);
  const { message, showToast, clearToast } = useStudentToast();

  return (
    <NewAdmissionForm
      key={admissionDraft?.enquiryId ?? "blank"}
      students={students}
      setStudents={setStudents}
      admissionDraft={admissionDraft}
      setAdmissionDraft={setAdmissionDraft}
      recentAdmitted={recentAdmitted}
      setRecentAdmitted={setRecentAdmitted}
      message={message}
      showToast={showToast}
      clearToast={clearToast}
    />
  );
}

function NewAdmissionForm({
  students,
  setStudents,
  admissionDraft,
  setAdmissionDraft,
  recentAdmitted,
  setRecentAdmitted,
  message,
  showToast,
  clearToast,
}: {
  students: StudentItem[];
  setStudents: (updater: StudentItem[] | ((prev: StudentItem[]) => StudentItem[])) => void;
  admissionDraft: ReturnType<typeof useStudentStore>["admissionDraft"];
  setAdmissionDraft: ReturnType<typeof useStudentStore>["setAdmissionDraft"];
  recentAdmitted: StudentItem[];
  setRecentAdmitted: React.Dispatch<React.SetStateAction<StudentItem[]>>;
  message: string | null;
  showToast: (msg: string) => void;
  clearToast: () => void;
}) {
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const nextAdmissionNo = `ADM-26-${1009 + students.length}`;

  const [form, setForm] = useState(() => ({
    name: admissionDraft?.name ?? "",
    fatherName: admissionDraft?.fatherName ?? "",
    dob: "",
    gender: "Male" as StudentItem["gender"],
    penNo: "",
    className: admissionDraft?.className || "Class 6",
    section: "A",
    admissionDate: "2026-12-04",
    quota: "Regular" as FeeQuota,
    house: "Blue" as HouseColor,
    bloodGroup: "O+",
    siblingAdmNo: "",
    phone: admissionDraft?.phone ?? "",
    emergencyContact: "",
    address: "",
    district: "Kanpur Nagar",
    busRoute: "No Transport",
    transportFee: "0",
    medicalNotes: "",
  }));

  const [docs, setDocs] = useState<DocumentChecklist>({
    birthCert: true,
    prevTc: true,
    aadhaar: false,
    photo: false,
    reportCard: true,
  });

  // Auto-compute next Roll Number for chosen Class + Section
  const nextRollNo = useMemo(() => {
    const sameSection = students.filter(
      (s) => s.className === form.className && s.section === form.section
    );
    const maxRoll = sameSection.reduce((max, s) => Math.max(max, s.rollNo), 0);
    return maxRoll + 1;
  }, [students, form.className, form.section]);

  // Live duplicate warning (Name + Phone or Name + DOB)
  const duplicateMatch = useMemo(() => {
    const cleanName = form.name.trim().toLowerCase();
    if (!cleanName) return null;
    return (
      students.find(
        (s) =>
          s.name.trim().toLowerCase() === cleanName &&
          ((form.phone.trim() && s.phone.replace(/\s+/g, "") === form.phone.replace(/\s+/g, "")) ||
            (form.dob && s.dob === form.dob))
      ) ?? null
    );
  }, [students, form.name, form.phone, form.dob]);

  const applySibling = (admNo: string) => {
    const sibling = students.find((s) => s.admissionNo === admNo);
    if (!sibling) {
      setForm((prev) => ({ ...prev, siblingAdmNo: "" }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      siblingAdmNo: sibling.admissionNo,
      fatherName: sibling.fatherName,
      phone: sibling.phone,
      address: sibling.address,
      district: sibling.district,
      busRoute: sibling.busRoute,
      transportFee: String(BUS_ROUTE_FEES[sibling.busRoute] ?? 0),
    }));
    showToast(`Linked sibling ${sibling.name} — parent & address auto-filled`);
  };

  const resetForm = () => {
    setForm({
      name: "",
      fatherName: "",
      dob: "",
      gender: "Male",
      penNo: "",
      className: "Class 6",
      section: "A",
      admissionDate: "2026-12-04",
      quota: "Regular",
      house: "Blue",
      bloodGroup: "O+",
      siblingAdmNo: "",
      phone: "",
      emergencyContact: "",
      address: "",
      district: "Kanpur Nagar",
      busRoute: "No Transport",
      transportFee: "0",
      medicalNotes: "",
    });
    setDocs({ birthCert: true, prevTc: true, aadhaar: false, photo: false, reportCard: true });
    setPhotoPreview(null);
    setAdmissionDraft(null);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoPreview(String(reader.result));
      setDocs((prev) => ({ ...prev, photo: true }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const submittedDocsCount = countSubmittedDocs(docs);
    const isProvisional = submittedDocsCount < 5;

    const record: StudentItem = {
      id: `st-${Date.now()}`,
      admissionNo: nextAdmissionNo,
      name: form.name.trim(),
      fatherName: form.fatherName.trim(),
      className: form.className,
      section: form.section,
      rollNo: nextRollNo,
      gender: form.gender,
      dob: form.dob || "2014-05-10",
      phone: form.phone.trim(),
      address: form.address.trim() || "-",
      district: form.district.trim() || "Kanpur Nagar",
      feeStatus: form.quota === "RTE" ? "Paid" : "Pending",
      feePendingAmount: form.quota === "RTE" ? 0 : 4200,
      quota: form.quota,
      busRoute: form.busRoute,
      house: form.house,
      bloodGroup: form.bloodGroup,
      medicalNotes: form.medicalNotes || "None",
      emergencyContact: form.emergencyContact || form.phone,
      attendancePct: 100,
      examAvgPct: 0,
      status: "Active",
      admissionDate: form.admissionDate,
      siblingAdmNo: form.siblingAdmNo || undefined,
      documents: docs,
      auditLog: [
        {
          at: form.admissionDate,
          by: "Admin",
          action: isProvisional
            ? `Provisional admission (${submittedDocsCount}/5 docs submitted)`
            : "Verified admission (all 5 docs submitted)",
        },
      ],
    };

    setStudents((prev) => [record, ...prev]);
    setRecentAdmitted((prev) => [record, ...prev]);
    resetForm();
    showToast(
      `Registered ${record.name} (${record.admissionNo}, Roll #${record.rollNo})${
        isProvisional ? " — Provisional" : ""
      }`
    );
  };

  const labelClass = "block text-[11px] font-semibold uppercase tracking-wide text-stone-500 mb-1";
  const inputClass =
    "w-full px-3 py-1.5 text-xs bg-white border border-stone-200 rounded text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-300";

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
      <form onSubmit={handleSubmit} className="xl:col-span-2 flex flex-col gap-3">
        {/* Enquiry Prefill Banner */}
        {admissionDraft && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-blue-800">
            <span>
              Prefilled from Admission Enquiry for <strong>{admissionDraft.name}</strong>
            </span>
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-blue-700 hover:underline cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Clear
            </button>
          </div>
        )}

        {/* Duplicate Warning Banner */}
        {duplicateMatch && (
          <div className="bg-amber-50 border border-amber-300 rounded-xl px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-amber-900">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Possible duplicate: <strong>{duplicateMatch.name}</strong> ({duplicateMatch.admissionNo},{" "}
                {duplicateMatch.className}) already exists with matching phone/DOB.
              </span>
            </div>
            <Link
              href="/admin/all-students"
              className="font-semibold text-amber-800 underline shrink-0"
            >
              Check Directory
            </Link>
          </div>
        )}

        {/* Sibling Link & Auto-Fill */}
        <div className="bg-stone-100 p-4 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-800">
            <Link2 className="w-4 h-4 text-blue-600" />
            <span>Sibling Link (Auto-Fill Parent &amp; Address)</span>
          </div>
          <div className="w-full sm:w-64">
            <StudentSelect
              value={form.siblingAdmNo}
              onChange={applySibling}
              options={[
                { label: "No Sibling / Fresh Family", value: "" },
                ...students.map((s) => ({
                  label: `${s.admissionNo} · ${s.name} (${s.className})`,
                  value: s.admissionNo,
                })),
              ]}
            />
          </div>
        </div>

        {/* Student Identity Card */}
        <div className="bg-stone-100 p-4 rounded-xl border border-stone-200 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Admission No (Auto)</label>
              <input
                readOnly
                value={nextAdmissionNo}
                className={`${inputClass} bg-stone-50 font-mono text-stone-600`}
              />
            </div>
            <div>
              <label className={labelClass}>
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Student full name"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>
                Father&apos;s Name <span className="text-rose-500">*</span>
              </label>
              <input
                required
                value={form.fatherName}
                onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                placeholder="Father's name"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>PEN No (Optional)</label>
              <input
                value={form.penNo}
                onChange={(e) => setForm({ ...form, penNo: e.target.value })}
                placeholder="Permanent Education Number"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Date of Birth</label>
              <input
                type="date"
                required
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Gender</label>
              <StudentSelect
                value={form.gender}
                onChange={(val) => setForm({ ...form, gender: val as StudentItem["gender"] })}
                options={[
                  { label: "Male", value: "Male" },
                  { label: "Female", value: "Female" },
                  { label: "Other", value: "Other" },
                ]}
              />
            </div>
          </div>
        </div>

        {/* Class, Section, Auto-Roll & Fee Plan */}
        <div className="bg-stone-100 p-4 rounded-xl border border-stone-200 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-stone-800">
              <GraduationCap className="w-4 h-4 text-blue-600" />
              <span>Class, Section &amp; Fee Quota</span>
            </div>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-white border border-stone-200 text-stone-700">
              Auto Roll #{nextRollNo}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className={labelClass}>Class *</label>
              <StudentSelect
                value={form.className}
                onChange={(val) => setForm({ ...form, className: val })}
                options={CLASS_OPTIONS.map((c) => ({ label: c, value: c }))}
              />
            </div>
            <div>
              <label className={labelClass}>Section</label>
              <StudentSelect
                value={form.section}
                onChange={(val) => setForm({ ...form, section: val })}
                options={[
                  { label: "Section A", value: "A" },
                  { label: "Section B", value: "B" },
                  { label: "Section C", value: "C" },
                ]}
              />
            </div>
            <div>
              <label className={labelClass}>Fee Plan / Quota</label>
              <StudentSelect
                value={form.quota}
                onChange={(val) => setForm({ ...form, quota: val as FeeQuota })}
                options={[
                  { label: "Regular", value: "Regular" },
                  { label: "RTE (Free)", value: "RTE" },
                  { label: "Scholarship", value: "Scholarship" },
                  { label: "Staff Child", value: "Staff Child" },
                ]}
              />
            </div>
            <div>
              <label className={labelClass}>School House</label>
              <StudentSelect
                value={form.house}
                onChange={(val) => setForm({ ...form, house: val as HouseColor })}
                options={[
                  { label: "Blue House", value: "Blue" },
                  { label: "Red House", value: "Red" },
                  { label: "Green House", value: "Green" },
                  { label: "Yellow House", value: "Yellow" },
                ]}
              />
            </div>
          </div>
        </div>

        {/* Contact & Medical Details */}
        <div className="bg-stone-100 p-4 rounded-xl border border-stone-200 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-800">
            <Phone className="w-4 h-4 text-emerald-600" />
            <span>Contact &amp; Emergency Details</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Mobile No *</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 XXXXX XXXXX"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Emergency Contact</label>
              <input
                value={form.emergencyContact}
                onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
                placeholder="+91 XXXXX XXXXX"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Blood Group</label>
              <StudentSelect
                value={form.bloodGroup}
                onChange={(val) => setForm({ ...form, bloodGroup: val })}
                options={["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bg) => ({
                  label: bg,
                  value: bg,
                }))}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Residential Address</label>
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Full residential address"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Medical Notes</label>
              <input
                value={form.medicalNotes}
                onChange={(e) => setForm({ ...form, medicalNotes: e.target.value })}
                placeholder="Allergies / none"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Document Verification Checklist */}
        <div className="bg-stone-100 p-4 rounded-xl border border-stone-200 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-stone-800">
              <FileCheck2 className="w-4 h-4 text-purple-600" />
              <span>Document Verification Checklist</span>
            </div>
            <span
              className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                countSubmittedDocs(docs) === 5
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              }`}
            >
              {countSubmittedDocs(docs) === 5
                ? "Verified (5/5)"
                : `Provisional (${countSubmittedDocs(docs)}/5)`}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
            {(
              [
                ["birthCert", "Birth Certificate"],
                ["prevTc", "Previous TC"],
                ["aadhaar", "Aadhaar Card"],
                ["photo", "Passport Photo"],
                ["reportCard", "Report Card"],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center gap-2 p-2 rounded bg-white border border-stone-200 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={docs[key]}
                  onChange={() => setDocs((prev) => ({ ...prev, [key]: !prev[key] }))}
                  className="w-3.5 h-3.5 accent-blue-600"
                />
                <span className="text-[11px] text-stone-700">{label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Transport & Photo Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-stone-100 p-4 rounded-xl border border-stone-200 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-stone-800">
              <Bus className="w-4 h-4 text-amber-600" />
              <span>Transport Route &amp; Fee</span>
            </div>
            <StudentSelect
              value={form.busRoute}
              onChange={(route) =>
                setForm((prev) => ({
                  ...prev,
                  busRoute: route,
                  transportFee: String(BUS_ROUTE_FEES[route] ?? 0),
                }))
              }
              options={Object.keys(BUS_ROUTE_FEES).map((r) => ({
                label: `${r} (₹${BUS_ROUTE_FEES[r].toLocaleString("en-IN")}/yr)`,
                value: r,
              }))}
            />
          </div>

          <div className="bg-stone-100 p-4 rounded-xl border border-stone-200 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-stone-800">
              <Camera className="w-4 h-4 text-purple-600" />
              <span>Student Photo</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-14 h-12 rounded bg-white border border-stone-200 flex items-center justify-center overflow-hidden shrink-0">
                {photoPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoPreview} alt="Student preview" className="w-full h-full object-cover" />
                ) : (
                  <Camera className="w-4 h-4 text-stone-400" />
                )}
              </div>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white border border-stone-200 hover:bg-stone-50 text-xs font-medium text-stone-700 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Choose Photo</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Register Student
          </button>
          <button
            type="button"
            onClick={resetForm}
            className="px-4 py-2 text-xs font-medium bg-white border border-stone-200 text-stone-700 rounded hover:bg-stone-50 transition cursor-pointer"
          >
            Reset
          </button>
        </div>
      </form>

      {/* Recent Session Admissions */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200 h-fit space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xs font-semibold text-stone-800 uppercase tracking-wider">
              Recently Registered
            </h2>
            <p className="text-[11px] text-stone-500 mt-0.5">
              Synced directly to All Students
            </p>
          </div>
          <Link href="/admin/all-students" className="text-xs text-blue-700 hover:underline">
            Directory
          </Link>
        </div>
        <div className="space-y-2">
          {recentAdmitted.length === 0 ? (
            <div className="bg-white border border-dashed border-stone-300 rounded-lg p-6 text-center text-xs text-stone-500">
              Submit the form to enroll a student with auto-assigned Roll #{nextRollNo}.
            </div>
          ) : (
            recentAdmitted.map((st) => (
              <div
                key={st.id}
                className="bg-white border border-stone-200 rounded-lg p-3 flex items-center justify-between gap-2"
              >
                <div>
                  <p className="text-xs font-semibold text-stone-800">{st.name}</p>
                  <p className="text-[11px] text-stone-500">
                    {st.admissionNo} · {st.className} ({st.section}) · Roll #{st.rollNo}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {countSubmittedDocs(st.documents) === 5 ? (
                    <>
                      <ShieldCheck className="w-3 h-3" /> Verified
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3 h-3" /> Provisional
                    </>
                  )}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      <StudentToast message={message} onClose={clearToast} />
    </div>
  );
}
