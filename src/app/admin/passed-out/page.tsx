"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  FileCheck,
  GraduationCap,
  Printer,
  Search,
  ShieldAlert,
} from "lucide-react";
import {
  StudentKpiStrip,
  StudentModal,
  StudentSelect,
  StudentToast,
  useStudentStore,
  useStudentToast,
  type PassedOutItem,
} from "@/components/admin/students/student-shared";

type CertTab = "Transfer Certificate" | "Bonafide" | "Character";

export default function PassedOutPage() {
  const { passedOut, setPassedOut } = useStudentStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [batchFilter, setBatchFilter] = useState("All");
  const [reasonFilter, setReasonFilter] = useState("All");
  const [tcFilter, setTcFilter] = useState("All");
  const [selected, setSelected] = useState<PassedOutItem | null>(null);
  const [certTab, setCertTab] = useState<CertTab>("Transfer Certificate");
  const [overrideReason, setOverrideReason] = useState("");
  const { message, showToast, clearToast } = useStudentToast();

  const batches = useMemo(
    () => ["All", ...Array.from(new Set(passedOut.map((r) => r.batchYear)))],
    [passedOut]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return passedOut.filter((r) => {
      const matchSearch =
        r.name.toLowerCase().includes(q) ||
        r.admissionNo.toLowerCase().includes(q) ||
        r.tcNumber.toLowerCase().includes(q);
      const matchBatch = batchFilter === "All" || r.batchYear === batchFilter;
      const matchReason = reasonFilter === "All" || r.leavingReason === reasonFilter;
      const matchTc =
        tcFilter === "All" ||
        (tcFilter === "Issued" && r.tcIssued) ||
        (tcFilter === "Pending" && !r.tcIssued);
      return matchSearch && matchBatch && matchReason && matchTc;
    });
  }, [passedOut, searchQuery, batchFilter, reasonFilter, tcFilter]);

  const updateRecord = (id: string, patch: Partial<PassedOutItem>, toastMsg?: string) => {
    setPassedOut((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    setSelected((prev) => (prev && prev.id === id ? { ...prev, ...patch } : prev));
    if (toastMsg) showToast(toastMsg);
  };

  const isCleared = (item: PassedOutItem) =>
    (item.feeDueAmount === 0 && item.libraryCleared) || item.directorOverride;

  const issueCurrentCert = (item: PassedOutItem) => {
    if (certTab === "Transfer Certificate") {
      if (!isCleared(item)) return;
      updateRecord(item.id, { tcIssued: true }, `Issued ${item.tcNumber}`);
      return;
    }
    if (certTab === "Bonafide") {
      updateRecord(
        item.id,
        { bonafideCount: item.bonafideCount + 1 },
        `Generated Bonafide Certificate for ${item.name}`
      );
      return;
    }
    updateRecord(
      item.id,
      { characterCount: item.characterCount + 1 },
      `Generated Character Certificate for ${item.name}`
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <StudentKpiStrip
        items={[
          { label: "Total Alumni", value: `${passedOut.length}`, icon: GraduationCap, color: "text-blue-600" },
          {
            label: "TC Issued",
            value: `${passedOut.filter((r) => r.tcIssued).length}`,
            icon: CheckCircle2,
            color: "text-emerald-600",
          },
          {
            label: "Clearance Blocked",
            value: `${passedOut.filter((r) => !isCleared(r)).length}`,
            icon: ShieldAlert,
            color: "text-rose-600",
          },
          {
            label: "Graduated",
            value: `${passedOut.filter((r) => r.leavingReason === "Graduated").length}`,
            icon: Award,
            color: "text-purple-600",
          },
        ]}
      />

      {/* Controls Bar */}
      <div className="bg-stone-100 p-3 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, adm no, TC no..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300 w-52"
            />
          </div>
          <StudentSelect
            value={batchFilter}
            onChange={setBatchFilter}
            options={batches.map((b) => ({ label: b === "All" ? "All Batches" : b, value: b }))}
          />
          <StudentSelect
            value={reasonFilter}
            onChange={setReasonFilter}
            options={[
              { label: "All Leaving Reasons", value: "All" },
              { label: "Graduated", value: "Graduated" },
              { label: "Parent Transfer", value: "Parent Transfer" },
              { label: "Fee Issue", value: "Fee Issue" },
              { label: "Other", value: "Other" },
            ]}
          />
          <StudentSelect
            value={tcFilter}
            onChange={setTcFilter}
            options={[
              { label: "All TC Status", value: "All" },
              { label: "Issued", value: "Issued" },
              { label: "Pending", value: "Pending" },
            ]}
          />
        </div>
      </div>

      {/* Alumni Table */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200">
        <div className="overflow-x-auto bg-white rounded border border-stone-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase bg-stone-50">
                <th className="py-2.5 px-3">Adm No</th>
                <th className="py-2.5 px-3">Student &amp; Father</th>
                <th className="py-2.5 px-3">Batch &amp; Class</th>
                <th className="py-2.5 px-3">Leaving Reason</th>
                <th className="py-2.5 px-3">No-Dues Gate</th>
                <th className="py-2.5 px-3">TC Status</th>
                <th className="py-2.5 px-3 text-right">Certificates</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-stone-500">
                    No passed out records found.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => {
                  const cleared = isCleared(r);
                  return (
                    <tr key={r.id} className="hover:bg-stone-50/70">
                      <td className="py-2.5 px-3 font-mono text-[11px] text-stone-600">
                        {r.admissionNo}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-stone-800">{r.name}</div>
                        <div className="text-[11px] text-stone-400">S/o {r.fatherName}</div>
                      </td>
                      <td className="py-2.5 px-3 text-stone-700">
                        <div>{r.lastClass} ({r.percentage})</div>
                        <div className="text-[11px] text-stone-400">Batch {r.batchYear}</div>
                      </td>
                      <td className="py-2.5 px-3 text-stone-700">{r.leavingReason}</td>
                      <td className="py-2.5 px-3">
                        {cleared ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            {r.directorOverride ? "Override" : "Cleared"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200">
                            <Clock className="w-3 h-3" />
                            {r.feeDueAmount > 0 ? `₹${r.feeDueAmount} Due` : "Library Due"}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                            r.tcIssued
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          {r.tcIssued ? `Issued (${r.tcNumber})` : "Pending TC"}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelected(r);
                            setCertTab("Transfer Certificate");
                            setOverrideReason(r.overrideReason ?? "");
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-stone-200 text-stone-700 hover:bg-stone-100 cursor-pointer"
                        >
                          <FileCheck className="w-3 h-3" />
                          Certificates
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Clearance & Certificate Generator Modal */}
      <StudentModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Clearance & Certificates · ${selected.name}` : ""}
        maxWidth="max-w-xl"
      >
        {selected && (
          <div className="space-y-4 text-xs">
            {/* No-Dues Clearance Gate */}
            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-stone-800">No-Dues Clearance Gate</span>
                {isCleared(selected) ? (
                  <span className="text-emerald-700 font-semibold">Cleared for TC</span>
                ) : (
                  <span className="text-rose-600 font-semibold">Blocked until cleared</span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 rounded bg-white border border-stone-200 flex items-center justify-between">
                  <span>Fee Due: ₹{selected.feeDueAmount}</span>
                  {selected.feeDueAmount > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateRecord(selected.id, { feeDueAmount: 0 }, "Marked fee dues cleared")
                      }
                      className="text-blue-600 font-medium hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="p-2 rounded bg-white border border-stone-200 flex items-center justify-between">
                  <span>Library: {selected.libraryCleared ? "Returned" : "Pending"}</span>
                  {!selected.libraryCleared && (
                    <button
                      type="button"
                      onClick={() =>
                        updateRecord(
                          selected.id,
                          { libraryCleared: true },
                          "Marked library clearance"
                        )
                      }
                      className="text-blue-600 font-medium hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {!isCleared(selected) && (
                <div className="pt-1 border-t border-stone-200 flex flex-wrap items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <input
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                    placeholder="Director override reason (optional)"
                    className="flex-1 px-2.5 py-1 border border-stone-200 rounded bg-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateRecord(
                        selected.id,
                        { directorOverride: true, overrideReason: overrideReason || "Director approval" },
                        "Applied Director TC override"
                      )
                    }
                    className="px-2.5 py-1 rounded bg-amber-600 text-white font-medium hover:bg-amber-700 cursor-pointer"
                  >
                    Director Override
                  </button>
                </div>
              )}
            </div>

            {/* Certificate Tabs */}
            <div className="flex gap-1.5 border-b border-stone-200 pb-2">
              {(["Transfer Certificate", "Bonafide", "Character"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setCertTab(tab)}
                  className={`px-2.5 py-1 rounded font-medium cursor-pointer ${
                    certTab === tab
                      ? "bg-blue-600 text-white"
                      : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Printable Certificate Preview */}
            <div className="p-4 rounded-lg bg-stone-50 border border-stone-300 space-y-2">
              <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                <span className="font-bold text-stone-800">Anavya Public School</span>
                <span className="font-mono text-[11px] text-stone-500">
                  {certTab === "Transfer Certificate" ? selected.tcNumber : `REF-${selected.admissionNo}`}
                </span>
              </div>
              {certTab === "Transfer Certificate" && (
                <p className="text-stone-700 leading-relaxed">
                  This is to certify that <strong>{selected.name}</strong> (S/o{" "}
                  {selected.fatherName}, Adm No {selected.admissionNo}) passed{" "}
                  <strong>{selected.lastClass}</strong> in batch {selected.batchYear} with{" "}
                  <strong>{selected.percentage}</strong>. Leaving reason: {selected.leavingReason}.
                </p>
              )}
              {certTab === "Bonafide" && (
                <p className="text-stone-700 leading-relaxed">
                  This certifies that <strong>{selected.name}</strong> (Adm No{" "}
                  {selected.admissionNo}) was a bonafide student of Anavya Public School up to{" "}
                  <strong>{selected.leavingDate}</strong> in {selected.lastClass}. (Issued:{" "}
                  {selected.bonafideCount} time(s))
                </p>
              )}
              {certTab === "Character" && (
                <p className="text-stone-700 leading-relaxed">
                  During their academic tenure at Anavya Public School,{" "}
                  <strong>{selected.name}</strong> maintained good moral character and disciplined
                  conduct. (Issued: {selected.characterCount} time(s))
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={certTab === "Transfer Certificate" && !isCleared(selected)}
                onClick={() => issueCurrentCert(selected)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:bg-stone-300 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                {certTab === "Transfer Certificate"
                  ? selected.tcIssued
                    ? "Reprint TC"
                    : "Issue & Print TC"
                  : `Generate & Print ${certTab}`}
              </button>
            </div>
          </div>
        )}
      </StudentModal>

      <StudentToast message={message} onClose={clearToast} />
    </div>
  );
}
