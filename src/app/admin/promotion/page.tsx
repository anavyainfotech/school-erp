"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  RotateCcw,
  Search,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  CLASS_OPTIONS,
  StudentKpiStrip,
  StudentSelect,
  StudentToast,
  useStudentStore,
  useStudentToast,
  type StudentItem,
} from "@/components/admin/students/student-shared";

type ActionChoice = "Promote" | "Detain" | "Passed Out";

export default function PromotionPage() {
  const { students, passedOut, lastPromotion, updateFullState } = useStudentStore();
  const [fromClass, setFromClass] = useState("Class 9");
  const [toClass, setToClass] = useState("Class 10");
  const [searchQuery, setSearchQuery] = useState("");
  const [reassignRolls, setReassignRolls] = useState(true);
  const [actions, setActions] = useState<Record<string, ActionChoice>>({});
  const { message, showToast, clearToast } = useStudentToast();

  const eligible = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return students.filter(
      (s) =>
        s.className === fromClass &&
        s.status === "Active" &&
        (s.name.toLowerCase().includes(q) || s.admissionNo.toLowerCase().includes(q))
    );
  }, [students, fromClass, searchQuery]);

  const getDefaultChoice = (st: StudentItem): ActionChoice => {
    if (fromClass === "Class 12") return "Passed Out";
    if (st.attendancePct < 75 || (st.examAvgPct > 0 && st.examAvgPct < 40)) return "Detain";
    return "Promote";
  };

  const getChoice = (st: StudentItem): ActionChoice => actions[st.id] ?? getDefaultChoice(st);

  const setAllChoice = (choice: ActionChoice) => {
    const next: Record<string, ActionChoice> = { ...actions };
    eligible.forEach((s) => {
      next[s.id] = choice;
    });
    setActions(next);
  };

  const promoteCount = eligible.filter((s) => getChoice(s) === "Promote").length;
  const detainCount = eligible.filter((s) => getChoice(s) === "Detain").length;
  const passedOutCount = eligible.filter((s) => getChoice(s) === "Passed Out").length;

  const handleApplyBatch = () => {
    if (eligible.length === 0) return;
    if (promoteCount > 0 && fromClass === toClass) {
      showToast("Choose a different target class to promote students");
      return;
    }

    const toPromoteIds = new Set(eligible.filter((s) => getChoice(s) === "Promote").map((s) => s.id));
    const toPassOutList = eligible.filter((s) => getChoice(s) === "Passed Out");
    const toPassOutIds = new Set(toPassOutList.map((s) => s.id));

    updateFullState((prev) => {
      const snapshot = {
        label: `${fromClass} batch (${toPromoteIds.size} promoted, ${toPassOutIds.size} passed out, ${detainCount} detained)`,
        students: prev.students,
        passedOut: prev.passedOut,
      };

      let nextStudents = prev.students
        .filter((s) => !toPassOutIds.has(s.id))
        .map((s) => {
          if (!toPromoteIds.has(s.id)) return s;
          return {
            ...s,
            className: toClass,
            auditLog: [
              { at: "2026-12-04", by: "Director", action: `Promoted from ${fromClass} to ${toClass}` },
              ...s.auditLog,
            ],
          };
        });

      if (reassignRolls && toPromoteIds.size > 0) {
        const targetSorted = nextStudents
          .filter((s) => s.className === toClass)
          .sort((a, b) => a.name.localeCompare(b.name));
        const rollMap = new Map(targetSorted.map((s, idx) => [s.id, idx + 1]));
        nextStudents = nextStudents.map((s) =>
          rollMap.has(s.id) ? { ...s, rollNo: rollMap.get(s.id)! } : s
        );
      }

      const addedAlumni = toPassOutList.map((s, idx) => ({
        id: `po-${Date.now()}-${idx}`,
        admissionNo: s.admissionNo,
        name: s.name,
        fatherName: s.fatherName,
        batchYear: "2026-27",
        lastClass: s.className,
        percentage: `${s.examAvgPct || 85}%`,
        tcNumber: `TC-2027-${String(passedOut.length + idx + 101)}`,
        tcIssued: false,
        leavingDate: "2026-12-04",
        leavingReason: "Graduated" as const,
        feeDueAmount: s.feePendingAmount,
        libraryCleared: true,
        directorOverride: false,
        bonafideCount: 0,
        characterCount: 0,
      }));

      return {
        ...prev,
        students: nextStudents,
        passedOut: [...addedAlumni, ...prev.passedOut],
        lastPromotion: snapshot,
      };
    });

    setActions({});
    showToast(
      `Processed ${fromClass}: ${promoteCount} promoted, ${passedOutCount} moved to Passed Out, ${detainCount} detained`
    );
  };

  const handleUndo = () => {
    if (!lastPromotion) return;
    const label = lastPromotion.label;
    updateFullState((prev) => ({
      ...prev,
      students: lastPromotion.students,
      passedOut: lastPromotion.passedOut,
      lastPromotion: null,
    }));
    setActions({});
    showToast(`Reverted: ${label}`);
  };

  return (
    <div className="flex flex-col gap-3">
      <StudentKpiStrip
        items={[
          { label: `Students in ${fromClass}`, value: `${eligible.length}`, icon: Users, color: "text-blue-600" },
          { label: "Marked Promote", value: `${promoteCount}`, icon: TrendingUp, color: "text-emerald-600" },
          { label: "Marked Detain", value: `${detainCount}`, icon: AlertTriangle, color: "text-amber-600" },
          { label: "Move to Passed Out", value: `${passedOutCount}`, icon: GraduationCap, color: "text-purple-600" },
        ]}
      />

      {/* Promotion Controls */}
      <div className="bg-stone-100 p-3 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter student in class..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300 w-44"
            />
          </div>

          <StudentSelect
            value={fromClass}
            onChange={(val) => {
              setFromClass(val);
              setActions({});
              const idx = CLASS_OPTIONS.indexOf(val);
              if (idx >= 0 && idx + 1 < CLASS_OPTIONS.length) {
                setToClass(CLASS_OPTIONS[idx + 1]);
              }
            }}
            options={CLASS_OPTIONS.map((c) => ({ label: `From: ${c}`, value: c }))}
          />

          <ArrowRight className="w-3.5 h-3.5 text-stone-400 hidden sm:block" />

          <StudentSelect
            value={toClass}
            onChange={setToClass}
            options={CLASS_OPTIONS.map((c) => ({ label: `To: ${c}`, value: c }))}
          />

          <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-white border border-stone-200 text-xs text-stone-700 cursor-pointer">
            <input
              type="checkbox"
              checked={reassignRolls}
              onChange={(e) => setReassignRolls(e.target.checked)}
              className="w-3.5 h-3.5 accent-blue-600"
            />
            <span>Re-assign Roll # Alphabetically</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {lastPromotion && (
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-amber-50 border border-amber-300 text-amber-800 rounded hover:bg-amber-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Undo Last Batch
            </button>
          )}
          <button
            type="button"
            onClick={() => setAllChoice("Promote")}
            disabled={eligible.length === 0}
            className="px-2.5 py-1.5 text-xs font-medium bg-white border border-stone-200 text-stone-700 rounded hover:bg-stone-50 disabled:opacity-50 cursor-pointer"
          >
            All Promote
          </button>
          <button
            type="button"
            onClick={() => setAllChoice("Passed Out")}
            disabled={eligible.length === 0}
            className="px-2.5 py-1.5 text-xs font-medium bg-white border border-stone-200 text-stone-700 rounded hover:bg-stone-50 disabled:opacity-50 cursor-pointer"
          >
            All Passed Out
          </button>
          <button
            type="button"
            onClick={handleApplyBatch}
            disabled={eligible.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-stone-300 transition cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Apply Promotion Batch
          </button>
        </div>
      </div>

      {/* Student Action Table */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200">
        <div className="overflow-x-auto bg-white rounded border border-stone-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase bg-stone-50">
                <th className="py-2.5 px-3">Student &amp; Adm No</th>
                <th className="py-2.5 px-3">Attendance / Exam</th>
                <th className="py-2.5 px-3">Eligibility Check</th>
                <th className="py-2.5 px-3 text-right">3-Way Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs">
              {eligible.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-stone-500">
                    No active students found in {fromClass}. Try Class 8, Class 9, Class 10, or Class 12.
                  </td>
                </tr>
              ) : (
                eligible.map((st) => {
                  const choice = getChoice(st);
                  const lowAtt = st.attendancePct < 75;
                  const lowExam = st.examAvgPct > 0 && st.examAvgPct < 40;
                  const feeDue = st.feePendingAmount > 0;
                  const hasRisk = lowAtt || lowExam || feeDue;
                  return (
                    <tr key={st.id} className="hover:bg-stone-50/70">
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-stone-800">{st.name}</div>
                        <div className="text-[11px] font-mono text-stone-400">
                          {st.admissionNo} · Sec {st.section} · Roll #{st.rollNo}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-stone-700">
                        <span className={lowAtt ? "text-rose-600 font-semibold" : ""}>
                          Att: {st.attendancePct}%
                        </span>{" "}
                        ·{" "}
                        <span className={lowExam ? "text-rose-600 font-semibold" : ""}>
                          Exam: {st.examAvgPct}%
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        {hasRisk ? (
                          <div className="flex flex-wrap gap-1">
                            {lowAtt && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-rose-50 text-rose-700 border border-rose-200">
                                Low Att &lt;75%
                              </span>
                            )}
                            {lowExam && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                                Low Marks
                              </span>
                            )}
                            {feeDue && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                                Fee Due
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Eligible
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          {(["Promote", "Detain", "Passed Out"] as const).map((opt) => {
                            const active = choice === opt;
                            const activeCls =
                              opt === "Promote"
                                ? "bg-blue-600 text-white border-blue-600"
                                : opt === "Detain"
                                ? "bg-amber-600 text-white border-amber-600"
                                : "bg-purple-600 text-white border-purple-600";
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setActions((prev) => ({ ...prev, [st.id]: opt }))}
                                className={`px-2 py-1 rounded border text-[11px] font-medium cursor-pointer transition ${
                                  active
                                    ? activeCls
                                    : "bg-white border-stone-200 text-stone-600 hover:bg-stone-100"
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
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

      <StudentToast message={message} onClose={clearToast} />
    </div>
  );
}
