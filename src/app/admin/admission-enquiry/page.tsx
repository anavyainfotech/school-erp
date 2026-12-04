"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Eye,
  Plus,
  Search,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import {
  CLASS_OPTIONS,
  CLASS_SEAT_LIMITS,
  COUNSELLOR_OPTIONS,
  StudentKpiStrip,
  StudentModal,
  StudentSelect,
  StudentToast,
  useStudentStore,
  useStudentToast,
  type EnquiryItem,
} from "@/components/admin/students/student-shared";

const TODAY = "2026-12-04";

export default function AdmissionEnquiryPage() {
  const router = useRouter();
  const { enquiries, setEnquiries, students, setAdmissionDraft } = useStudentStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [counsellorFilter, setCounsellorFilter] = useState("All");
  const [onlyOverdue, setOnlyOverdue] = useState(false);
  const [seatClass, setSeatClass] = useState("Class 1");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selected, setSelected] = useState<EnquiryItem | null>(null);
  const { message, showToast, clearToast } = useStudentToast();

  const [form, setForm] = useState({
    studentName: "",
    parentName: "",
    phone: "",
    applyingClass: "Class 6",
    source: "Walk-in" as EnquiryItem["source"],
    counsellor: COUNSELLOR_OPTIONS[0],
    followUpDate: "2026-12-08",
    visitDate: "2026-12-06",
    testStatus: "Scheduled" as EnquiryItem["testStatus"],
    notes: "",
  });

  const getSeatsLeft = (className: string) => {
    const max = CLASS_SEAT_LIMITS[className] ?? 60;
    const occupied = students.filter((s) => s.className === className && s.status === "Active").length;
    return { max, occupied, left: Math.max(0, max - occupied) };
  };

  const isOverdue = (item: EnquiryItem) =>
    (item.status === "New" || item.status === "Follow-up") && item.followUpDate < TODAY;

  const overdueCount = useMemo(
    () => enquiries.filter(isOverdue).length,
    [enquiries]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return enquiries.filter((item) => {
      const matchSearch =
        item.studentName.toLowerCase().includes(q) ||
        item.parentName.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.applyingClass.toLowerCase().includes(q) ||
        item.counsellor.toLowerCase().includes(q);
      const matchStatus = statusFilter === "All" || item.status === statusFilter;
      const matchCounsellor = counsellorFilter === "All" || item.counsellor === counsellorFilter;
      const matchOverdue = !onlyOverdue || isOverdue(item);
      return matchSearch && matchStatus && matchCounsellor && matchOverdue;
    });
  }, [enquiries, searchQuery, statusFilter, counsellorFilter, onlyOverdue]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const created: EnquiryItem = {
      id: `enq-${Date.now()}`,
      ...form,
      enquiryDate: TODAY,
      testScore: "-",
      status: "New",
    };
    setEnquiries((prev) => [created, ...prev]);
    setIsAddOpen(false);
    setForm({
      studentName: "",
      parentName: "",
      phone: "",
      applyingClass: "Class 6",
      source: "Walk-in",
      counsellor: COUNSELLOR_OPTIONS[0],
      followUpDate: "2026-12-08",
      visitDate: "2026-12-06",
      testStatus: "Scheduled",
      notes: "",
    });
    showToast(`Added enquiry for ${created.studentName}`);
  };

  const updateEnquiry = (id: string, patch: Partial<EnquiryItem>, toastMsg?: string) => {
    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
    setSelected((prev) => (prev && prev.id === id ? { ...prev, ...patch } : prev));
    if (toastMsg) showToast(toastMsg);
  };

  const handleAdmit = (item: EnquiryItem) => {
    updateEnquiry(item.id, { status: "Converted" });
    setAdmissionDraft({
      enquiryId: item.id,
      name: item.studentName,
      fatherName: item.parentName,
      phone: item.phone,
      className: item.applyingClass,
    });
    router.push("/admin/new-admission");
  };

  const statusBadge = (status: EnquiryItem["status"]) => {
    const styles: Record<EnquiryItem["status"], string> = {
      New: "bg-blue-50 text-blue-700 border-blue-200",
      "Follow-up": "bg-amber-50 text-amber-700 border-amber-200",
      Converted: "bg-emerald-50 text-emerald-700 border-emerald-200",
      Closed: "bg-stone-200/70 text-stone-600 border-stone-300",
    };
    return `inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium border ${styles[status]}`;
  };

  const seatCheck = getSeatsLeft(form.applyingClass);
  const selectedSeatInfo = getSeatsLeft(seatClass);
  const seatClasses1To11 = Array.from({ length: 11 }, (_, i) => `Class ${i + 1}`);

  return (
    <div className="flex flex-col gap-3">
      <StudentKpiStrip
        items={[
          { label: "Total Enquiries", value: `${enquiries.length}`, icon: Users, color: "text-blue-600" },
          {
            label: "New / Follow-up",
            value: `${enquiries.filter((e) => e.status === "New" || e.status === "Follow-up").length}`,
            icon: UserPlus,
            color: "text-emerald-600",
          },
          {
            label: "Overdue Follow-ups",
            value: `${overdueCount}`,
            icon: AlertTriangle,
            color: "text-rose-600",
          },
          {
            label: "Converted",
            value: `${enquiries.filter((e) => e.status === "Converted").length}`,
            icon: UserCheck,
            color: "text-purple-600",
          },
        ]}
      />

      {/* Live Seat Availability Filter (Class 1 to 11) */}
      <div className="bg-stone-100 p-3 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-semibold text-stone-600 uppercase tracking-wide text-[11px]">
            Live Seats Left:
          </span>
          <div className="w-36">
            <StudentSelect
              value={seatClass}
              onChange={setSeatClass}
              options={seatClasses1To11.map((cls) => ({ label: cls, value: cls }))}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded bg-white border border-stone-200 text-stone-700">
              Occupied: <strong>{selectedSeatInfo.occupied}</strong>
            </span>
            <span className="px-2.5 py-1 rounded bg-white border border-stone-200 text-stone-700">
              Capacity: <strong>{selectedSeatInfo.max}</strong>
            </span>
            <span
              className={`px-2.5 py-1 rounded border font-semibold ${
                selectedSeatInfo.left <= 5
                  ? "bg-amber-50 border-amber-200 text-amber-800"
                  : "bg-emerald-50 border-emerald-200 text-emerald-700"
              }`}
            >
              {selectedSeatInfo.left} Seats Left
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-28 h-2 rounded-full bg-stone-200 overflow-hidden hidden sm:block">
            <div
              className={`h-full rounded-full ${
                selectedSeatInfo.left <= 5 ? "bg-amber-500" : "bg-blue-600"
              }`}
              style={{
                width: `${Math.min(100, Math.round((selectedSeatInfo.occupied / selectedSeatInfo.max) * 100))}%`,
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setForm((prev) => ({ ...prev, applyingClass: seatClass }));
              setIsAddOpen(true);
            }}
            className="text-[11px] font-medium text-blue-700 hover:underline cursor-pointer"
          >
            + Enquiry for {seatClass}
          </button>
        </div>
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
              placeholder="Search student, parent, counsellor..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300 w-56"
            />
          </div>
          <StudentSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: "All Status", value: "All" },
              { label: "New", value: "New" },
              { label: "Follow-up", value: "Follow-up" },
              { label: "Converted", value: "Converted" },
              { label: "Closed", value: "Closed" },
            ]}
          />
          <StudentSelect
            value={counsellorFilter}
            onChange={setCounsellorFilter}
            options={[
              { label: "All Counsellors", value: "All" },
              ...COUNSELLOR_OPTIONS.map((c) => ({ label: c, value: c })),
            ]}
          />
          <button
            type="button"
            onClick={() => setOnlyOverdue((prev) => !prev)}
            className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border transition cursor-pointer ${
              onlyOverdue
                ? "bg-rose-600 text-white border-rose-600"
                : "bg-white text-stone-700 border-stone-200 hover:bg-stone-50"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Overdue ({overdueCount})
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          New Enquiry
        </button>
      </div>

      {/* Enquiries Table */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200">
        <div className="overflow-x-auto bg-white rounded border border-stone-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase bg-stone-50">
                <th className="py-2.5 px-3">Student &amp; Class</th>
                <th className="py-2.5 px-3">Parent &amp; Phone</th>
                <th className="py-2.5 px-3">Counsellor</th>
                <th className="py-2.5 px-3">Visit / Test</th>
                <th className="py-2.5 px-3">Follow-up</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-stone-500">
                    No enquiries match your current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const overdue = isOverdue(item);
                  const seats = getSeatsLeft(item.applyingClass);
                  return (
                    <tr key={item.id} className="hover:bg-stone-50/70">
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-stone-800">{item.studentName}</div>
                        <div className="text-[11px] text-stone-500">
                          {item.applyingClass} · {seats.left} seats left
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-stone-600">
                        <div>{item.parentName}</div>
                        <div className="text-[11px] text-stone-400">{item.phone}</div>
                      </td>
                      <td className="py-2.5 px-3 text-stone-700">{item.counsellor}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                            item.testStatus === "Cleared"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : item.testStatus === "Scheduled"
                              ? "bg-blue-50 text-blue-700 border-blue-200"
                              : item.testStatus === "Waitlisted"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-stone-100 text-stone-600 border-stone-200"
                          }`}
                        >
                          {item.testStatus}
                          {item.testScore !== "-" ? ` (${item.testScore})` : ""}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className={overdue ? "text-rose-600 font-semibold" : "text-stone-600"}>
                          {item.followUpDate}
                        </div>
                        {overdue && (
                          <span className="text-[10px] font-semibold uppercase text-rose-600">
                            Overdue
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={statusBadge(item.status)}>{item.status}</span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelected(item)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-stone-200 text-stone-700 hover:bg-stone-100 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" /> Manage
                          </button>
                          {item.status !== "Converted" && (
                            <button
                              type="button"
                              onClick={() => handleAdmit(item)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3 h-3" /> Admit
                            </button>
                          )}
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

      {/* New Enquiry Modal */}
      <StudentModal
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Log Admission Enquiry"
      >
        <form onSubmit={handleAdd} className="space-y-3 text-xs">
          <div className="p-2.5 rounded bg-blue-50 border border-blue-200 text-blue-800 flex items-center justify-between">
            <span>Seat Check for {form.applyingClass}</span>
            <span className="font-semibold">
              {seatCheck.left} / {seatCheck.max} seats available
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-stone-600 mb-1">Student Name</label>
              <input
                required
                value={form.studentName}
                onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                placeholder="e.g. Rohan Malhotra"
                className="w-full px-3 py-1.5 border border-stone-200 rounded bg-white"
              />
            </div>
            <div>
              <label className="block font-medium text-stone-600 mb-1">Parent Name</label>
              <input
                required
                value={form.parentName}
                onChange={(e) => setForm({ ...form, parentName: e.target.value })}
                placeholder="e.g. Deepak Malhotra"
                className="w-full px-3 py-1.5 border border-stone-200 rounded bg-white"
              />
            </div>
            <div>
              <label className="block font-medium text-stone-600 mb-1">Mobile Number</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98..."
                className="w-full px-3 py-1.5 border border-stone-200 rounded bg-white"
              />
            </div>
            <div>
              <label className="block font-medium text-stone-600 mb-1">Applying Class</label>
              <StudentSelect
                value={form.applyingClass}
                onChange={(val) => setForm({ ...form, applyingClass: val })}
                options={CLASS_OPTIONS.map((c) => ({ label: c, value: c }))}
              />
            </div>
            <div>
              <label className="block font-medium text-stone-600 mb-1">Assigned Counsellor</label>
              <StudentSelect
                value={form.counsellor}
                onChange={(val) => setForm({ ...form, counsellor: val })}
                options={COUNSELLOR_OPTIONS.map((c) => ({ label: c, value: c }))}
              />
            </div>
            <div>
              <label className="block font-medium text-stone-600 mb-1">Source</label>
              <StudentSelect
                value={form.source}
                onChange={(val) => setForm({ ...form, source: val as EnquiryItem["source"] })}
                options={[
                  { label: "Walk-in", value: "Walk-in" },
                  { label: "Website", value: "Website" },
                  { label: "Referral", value: "Referral" },
                ]}
              />
            </div>
            <div>
              <label className="block font-medium text-stone-600 mb-1">Campus Visit / Test Date</label>
              <input
                type="date"
                value={form.visitDate}
                onChange={(e) => setForm({ ...form, visitDate: e.target.value })}
                className="w-full px-3 py-1.5 border border-stone-200 rounded bg-white"
              />
            </div>
            <div>
              <label className="block font-medium text-stone-600 mb-1">Follow-up Date</label>
              <input
                type="date"
                value={form.followUpDate}
                onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
                className="w-full px-3 py-1.5 border border-stone-200 rounded bg-white"
              />
            </div>
          </div>
          <div>
            <label className="block font-medium text-stone-600 mb-1">Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Transport, scholarship, or sibling details..."
              className="w-full px-3 py-1.5 border border-stone-200 rounded bg-white"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="px-3 py-1.5 rounded border border-stone-200 text-stone-700 hover:bg-stone-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 py-1.5 rounded bg-blue-600 text-white font-medium hover:bg-blue-700 cursor-pointer"
            >
              Save Enquiry
            </button>
          </div>
        </form>
      </StudentModal>

      {/* Manage Enquiry / Interaction & Test Modal */}
      <StudentModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Manage Enquiry: ${selected.studentName}` : ""}
      >
        {selected && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded bg-stone-50 border border-stone-200">
                <p className="text-stone-400">Parent &amp; Phone</p>
                <p className="font-medium text-stone-800">{selected.parentName}</p>
                <p className="text-stone-500">{selected.phone}</p>
              </div>
              <div className="p-2.5 rounded bg-stone-50 border border-stone-200">
                <p className="text-stone-400">Counsellor</p>
                <div className="mt-1">
                  <StudentSelect
                    value={selected.counsellor}
                    onChange={(val) =>
                      updateEnquiry(selected.id, { counsellor: val }, `Assigned to ${val}`)
                    }
                    options={COUNSELLOR_OPTIONS.map((c) => ({ label: c, value: c }))}
                  />
                </div>
              </div>
            </div>

            <div className="p-3 rounded bg-stone-50 border border-stone-200 space-y-2">
              <div className="flex items-center gap-1.5 font-semibold text-stone-700">
                <CalendarCheck className="w-3.5 h-3.5 text-blue-600" />
                <span>Interaction &amp; Entrance Test</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-stone-500 mb-1">Test Status</label>
                  <StudentSelect
                    value={selected.testStatus}
                    onChange={(val) =>
                      updateEnquiry(
                        selected.id,
                        { testStatus: val as EnquiryItem["testStatus"] },
                        `Test marked ${val}`
                      )
                    }
                    options={[
                      { label: "Not Scheduled", value: "Not Scheduled" },
                      { label: "Scheduled", value: "Scheduled" },
                      { label: "Cleared", value: "Cleared" },
                      { label: "Waitlisted", value: "Waitlisted" },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-stone-500 mb-1">Test Score / Remarks</label>
                  <input
                    value={selected.testScore}
                    onChange={(e) => updateEnquiry(selected.id, { testScore: e.target.value })}
                    placeholder="e.g. 42 / 50"
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded bg-white"
                  />
                </div>
              </div>
            </div>

            <div>
              <p className="font-medium text-stone-600 mb-1.5">Lead Status</p>
              <div className="flex flex-wrap gap-1.5">
                {(["New", "Follow-up", "Converted", "Closed"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateEnquiry(selected.id, { status: st }, `Marked ${st}`)}
                    className={`px-2.5 py-1 rounded border text-xs cursor-pointer ${
                      selected.status === st
                        ? "bg-blue-600 text-white border-blue-600"
                        : "border-stone-200 text-stone-700 hover:bg-stone-100"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {selected.status !== "Converted" && (
              <div className="pt-2 border-t border-stone-200 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleAdmit(selected)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white font-medium hover:bg-blue-700 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Admit &amp; Prefill Admission Form
                </button>
              </div>
            )}
          </div>
        )}
      </StudentModal>

      <StudentToast message={message} onClose={clearToast} />
    </div>
  );
}
