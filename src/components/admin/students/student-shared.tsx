"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { LucideIcon } from "lucide-react";
import { Check, CheckCircle2, ChevronDown, X } from "lucide-react";

export type FeeQuota = "Regular" | "RTE" | "Scholarship" | "Staff Child";
export type HouseColor = "Red" | "Blue" | "Green" | "Yellow";
export type LeavingReason = "Graduated" | "Parent Transfer" | "Fee Issue" | "Other";

export interface DocumentChecklist {
  birthCert: boolean;
  prevTc: boolean;
  aadhaar: boolean;
  photo: boolean;
  reportCard: boolean;
}

export interface StudentAuditEntry {
  at: string;
  by: string;
  action: string;
}

export interface StudentItem {
  id: string;
  admissionNo: string;
  name: string;
  fatherName: string;
  className: string;
  section: string;
  rollNo: number;
  gender: "Male" | "Female" | "Other";
  dob: string;
  phone: string;
  address: string;
  district: string;
  feeStatus: "Paid" | "Pending" | "Partial";
  feePendingAmount: number;
  quota: FeeQuota;
  busRoute: string;
  house: HouseColor;
  bloodGroup: string;
  medicalNotes: string;
  emergencyContact: string;
  attendancePct: number;
  examAvgPct: number;
  status: "Active" | "Inactive";
  admissionDate: string;
  siblingAdmNo?: string;
  documents: DocumentChecklist;
  auditLog: StudentAuditEntry[];
}

export interface EnquiryItem {
  id: string;
  studentName: string;
  parentName: string;
  phone: string;
  applyingClass: string;
  source: "Walk-in" | "Website" | "Referral";
  enquiryDate: string;
  followUpDate: string;
  counsellor: string;
  visitDate: string;
  testStatus: "Not Scheduled" | "Scheduled" | "Cleared" | "Waitlisted";
  testScore: string;
  status: "New" | "Follow-up" | "Converted" | "Closed";
  notes: string;
}

export interface PassedOutItem {
  id: string;
  admissionNo: string;
  name: string;
  fatherName: string;
  batchYear: string;
  lastClass: string;
  percentage: string;
  tcNumber: string;
  tcIssued: boolean;
  leavingDate: string;
  leavingReason: LeavingReason;
  feeDueAmount: number;
  libraryCleared: boolean;
  directorOverride: boolean;
  overrideReason?: string;
  bonafideCount: number;
  characterCount: number;
}

export interface AdmissionDraft {
  enquiryId?: string;
  name: string;
  fatherName: string;
  phone: string;
  className: string;
}

export interface PromotionSnapshot {
  label: string;
  students: StudentItem[];
  passedOut: PassedOutItem[];
}

export const CLASS_OPTIONS = [
  "Nursery",
  "LKG",
  "UKG",
  "Class 1",
  "Class 2",
  "Class 3",
  "Class 4",
  "Class 5",
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
  "Class 11",
  "Class 12",
];

export const CLASS_SEAT_LIMITS: Record<string, number> = {
  Nursery: 40,
  LKG: 40,
  UKG: 40,
  "Class 1": 60,
  "Class 2": 60,
  "Class 3": 60,
  "Class 4": 60,
  "Class 5": 60,
  "Class 6": 60,
  "Class 7": 60,
  "Class 8": 60,
  "Class 9": 80,
  "Class 10": 80,
  "Class 11": 80,
  "Class 12": 80,
};

export const COUNSELLOR_OPTIONS = [
  "Rekha Chauhan",
  "Sandeep Tiwari",
  "Meera Subramanian",
  "Nikhil Bansal",
];

export const BUS_ROUTE_FEES: Record<string, number> = {
  "No Transport": 0,
  "Route 1 - Civil Lines": 14400,
  "Route 2 - Swaroop Nagar": 16800,
  "Route 3 - Kakadeo": 15600,
  "Route 4 - Govind Nagar": 18000,
};

export const INITIAL_STUDENTS: StudentItem[] = [
  {
    id: "st-1",
    admissionNo: "ADM-26-1001",
    name: "Aarav Sharma",
    fatherName: "Rajesh Sharma",
    className: "Class 10",
    section: "A",
    rollNo: 1,
    gender: "Male",
    dob: "2011-04-14",
    phone: "+91 98765 41001",
    address: "14 Civil Lines, Kanpur",
    district: "Kanpur Nagar",
    feeStatus: "Paid",
    feePendingAmount: 0,
    quota: "Regular",
    busRoute: "Route 1 - Civil Lines",
    house: "Blue",
    bloodGroup: "O+",
    medicalNotes: "No known allergies",
    emergencyContact: "+91 98765 41099 (Mother)",
    attendancePct: 96,
    examAvgPct: 91,
    status: "Active",
    admissionDate: "2024-04-02",
    documents: { birthCert: true, prevTc: true, aadhaar: true, photo: true, reportCard: true },
    auditLog: [{ at: "2024-04-02", by: "Admin", action: "Initial admission verified" }],
  },
  {
    id: "st-2",
    admissionNo: "ADM-26-1002",
    name: "Ananya Verma",
    fatherName: "Suresh Verma",
    className: "Class 10",
    section: "A",
    rollNo: 2,
    gender: "Female",
    dob: "2011-08-22",
    phone: "+91 98765 41002",
    address: "28 Swaroop Nagar, Kanpur",
    district: "Kanpur Nagar",
    feeStatus: "Pending",
    feePendingAmount: 6000,
    quota: "Regular",
    busRoute: "Route 2 - Swaroop Nagar",
    house: "Red",
    bloodGroup: "A+",
    medicalNotes: "Mild dust allergy",
    emergencyContact: "+91 98765 41022",
    attendancePct: 93,
    examAvgPct: 88,
    status: "Active",
    admissionDate: "2024-04-03",
    documents: { birthCert: true, prevTc: true, aadhaar: true, photo: true, reportCard: true },
    auditLog: [{ at: "2024-04-03", by: "Admin", action: "Enrolled in Class 8A" }],
  },
  {
    id: "st-3",
    admissionNo: "ADM-26-1003",
    name: "Vivaan Patel",
    fatherName: "Kiran Patel",
    className: "Class 9",
    section: "B",
    rollNo: 4,
    gender: "Male",
    dob: "2012-01-19",
    phone: "+91 98765 41003",
    address: "91 Kakadeo, Kanpur",
    district: "Kanpur Nagar",
    feeStatus: "Paid",
    feePendingAmount: 0,
    quota: "Scholarship",
    busRoute: "Route 3 - Kakadeo",
    house: "Green",
    bloodGroup: "B+",
    medicalNotes: "None",
    emergencyContact: "+91 98765 41033",
    attendancePct: 71,
    examAvgPct: 79,
    status: "Active",
    admissionDate: "2024-04-05",
    documents: { birthCert: true, prevTc: false, aadhaar: true, photo: true, reportCard: true },
    auditLog: [{ at: "2026-11-18", by: "Coordinator", action: "Flagged for <75% attendance review" }],
  },
  {
    id: "st-4",
    admissionNo: "ADM-26-1004",
    name: "Diya Nair",
    fatherName: "Pradeep Nair",
    className: "Class 8",
    section: "A",
    rollNo: 7,
    gender: "Female",
    dob: "2013-06-11",
    phone: "+91 98765 41004",
    address: "72 Kidwai Nagar, Kanpur",
    district: "Kanpur Nagar",
    feeStatus: "Partial",
    feePendingAmount: 2700,
    quota: "Regular",
    busRoute: "No Transport",
    house: "Yellow",
    bloodGroup: "AB+",
    medicalNotes: "Wears prescription glasses",
    emergencyContact: "+91 98765 41044",
    attendancePct: 88,
    examAvgPct: 90,
    status: "Active",
    admissionDate: "2024-04-10",
    documents: { birthCert: true, prevTc: true, aadhaar: false, photo: true, reportCard: true },
    auditLog: [{ at: "2024-04-10", by: "Admin", action: "Provisional admission (Aadhaar pending)" }],
  },
  {
    id: "st-5",
    admissionNo: "ADM-26-1005",
    name: "Kabir Mehta",
    fatherName: "Anil Mehta",
    className: "Class 12",
    section: "A",
    rollNo: 3,
    gender: "Male",
    dob: "2009-09-05",
    phone: "+91 98765 41005",
    address: "5 Tilak Nagar, Kanpur",
    district: "Kanpur Nagar",
    feeStatus: "Paid",
    feePendingAmount: 0,
    quota: "Regular",
    busRoute: "Route 1 - Civil Lines",
    house: "Blue",
    bloodGroup: "O-",
    medicalNotes: "None",
    emergencyContact: "+91 98765 41055",
    attendancePct: 98,
    examAvgPct: 94,
    status: "Active",
    admissionDate: "2023-04-01",
    documents: { birthCert: true, prevTc: true, aadhaar: true, photo: true, reportCard: true },
    auditLog: [{ at: "2023-04-01", by: "Admin", action: "Verified admission" }],
  },
  {
    id: "st-6",
    admissionNo: "ADM-26-1006",
    name: "Myra Kapoor",
    fatherName: "Vikram Kapoor",
    className: "Class 5",
    section: "B",
    rollNo: 11,
    gender: "Female",
    dob: "2016-02-27",
    phone: "+91 98765 41006",
    address: "44 Govind Nagar, Kanpur",
    district: "Kanpur Nagar",
    feeStatus: "Pending",
    feePendingAmount: 3200,
    quota: "RTE",
    busRoute: "Route 4 - Govind Nagar",
    house: "Red",
    bloodGroup: "B-",
    medicalNotes: "Asthma inhaler in bag",
    emergencyContact: "+91 98765 41066",
    attendancePct: 85,
    examAvgPct: 82,
    status: "Active",
    admissionDate: "2025-04-08",
    documents: { birthCert: true, prevTc: true, aadhaar: true, photo: false, reportCard: true },
    auditLog: [{ at: "2025-04-08", by: "Admin", action: "Enrolled under RTE quota" }],
  },
  {
    id: "st-7",
    admissionNo: "ADM-26-1007",
    name: "Reyansh Joshi",
    fatherName: "Alok Joshi",
    className: "Class 9",
    section: "A",
    rollNo: 9,
    gender: "Male",
    dob: "2012-11-12",
    phone: "+91 98765 41007",
    address: "19 Arya Nagar, Kanpur",
    district: "Kanpur Nagar",
    feeStatus: "Paid",
    feePendingAmount: 0,
    quota: "Staff Child",
    busRoute: "No Transport",
    house: "Green",
    bloodGroup: "A-",
    medicalNotes: "None",
    emergencyContact: "+91 98765 41077",
    attendancePct: 94,
    examAvgPct: 37,
    status: "Active",
    admissionDate: "2024-04-12",
    documents: { birthCert: true, prevTc: true, aadhaar: true, photo: true, reportCard: true },
    auditLog: [{ at: "2024-04-12", by: "Admin", action: "Verified admission" }],
  },
  {
    id: "st-8",
    admissionNo: "ADM-26-1008",
    name: "Ishita Gupta",
    fatherName: "Manish Gupta",
    className: "Class 11",
    section: "A",
    rollNo: 6,
    gender: "Female",
    dob: "2010-07-03",
    phone: "+91 98765 41008",
    address: "63 Gumti No 5, Kanpur",
    district: "Kanpur Nagar",
    feeStatus: "Paid",
    feePendingAmount: 0,
    quota: "Regular",
    busRoute: "Route 3 - Kakadeo",
    house: "Yellow",
    bloodGroup: "O+",
    medicalNotes: "None",
    emergencyContact: "+91 98765 41088",
    attendancePct: 68,
    examAvgPct: 76,
    status: "Inactive",
    admissionDate: "2023-04-15",
    documents: { birthCert: true, prevTc: true, aadhaar: true, photo: true, reportCard: true },
    auditLog: [{ at: "2026-11-05", by: "Principal", action: "Marked Inactive (medical leave)" }],
  },
];

export const INITIAL_ENQUIRIES: EnquiryItem[] = [
  {
    id: "enq-1",
    studentName: "Rohan Malhotra",
    parentName: "Deepak Malhotra",
    phone: "+91 98111 22334",
    applyingClass: "Class 6",
    source: "Walk-in",
    enquiryDate: "2026-11-28",
    followUpDate: "2026-12-01",
    counsellor: "Rekha Chauhan",
    visitDate: "2026-12-05",
    testStatus: "Scheduled",
    testScore: "-",
    status: "New",
    notes: "Interested in science lab & transport route",
  },
  {
    id: "enq-2",
    studentName: "Saanvi Iyer",
    parentName: "Lakshmi Iyer",
    phone: "+91 98222 33445",
    applyingClass: "Class 9",
    source: "Website",
    enquiryDate: "2026-11-25",
    followUpDate: "2026-12-02",
    counsellor: "Meera Subramanian",
    visitDate: "2026-12-01",
    testStatus: "Cleared",
    testScore: "44 / 50",
    status: "Follow-up",
    notes: "Cleared entrance assessment; requested fee brochure",
  },
  {
    id: "enq-3",
    studentName: "Arjun Reddy",
    parentName: "Venkat Reddy",
    phone: "+91 98333 44556",
    applyingClass: "Class 1",
    source: "Referral",
    enquiryDate: "2026-11-20",
    followUpDate: "2026-12-03",
    counsellor: "Rekha Chauhan",
    visitDate: "2026-11-24",
    testStatus: "Cleared",
    testScore: "Interaction OK",
    status: "Converted",
    notes: "Sibling already enrolled in Class 5",
  },
  {
    id: "enq-4",
    studentName: "Tara Deshmukh",
    parentName: "Prakash Deshmukh",
    phone: "+91 98444 55667",
    applyingClass: "Class 11",
    source: "Walk-in",
    enquiryDate: "2026-12-02",
    followUpDate: "2026-12-08",
    counsellor: "Sandeep Tiwari",
    visitDate: "2026-12-06",
    testStatus: "Not Scheduled",
    testScore: "-",
    status: "New",
    notes: "PCM stream inquiry",
  },
  {
    id: "enq-5",
    studentName: "Devansh Singh",
    parentName: "Manoj Singh",
    phone: "+91 98555 66778",
    applyingClass: "Class 4",
    source: "Website",
    enquiryDate: "2026-11-15",
    followUpDate: "2026-11-29",
    counsellor: "Nikhil Bansal",
    visitDate: "-",
    testStatus: "Waitlisted",
    testScore: "28 / 50",
    status: "Closed",
    notes: "Family relocated",
  },
];

export const INITIAL_PASSED_OUT: PassedOutItem[] = [
  {
    id: "po-1",
    admissionNo: "ADM-21-0104",
    name: "Rhea Kulkarni",
    fatherName: "Sanjay Kulkarni",
    batchYear: "2025-26",
    lastClass: "Class 12",
    percentage: "94.6%",
    tcNumber: "TC-2026-041",
    tcIssued: true,
    leavingDate: "2026-04-30",
    leavingReason: "Graduated",
    feeDueAmount: 0,
    libraryCleared: true,
    directorOverride: false,
    bonafideCount: 1,
    characterCount: 1,
  },
  {
    id: "po-2",
    admissionNo: "ADM-21-0112",
    name: "Siddharth Rao",
    fatherName: "Mohan Rao",
    batchYear: "2025-26",
    lastClass: "Class 12",
    percentage: "91.2%",
    tcNumber: "TC-2026-042",
    tcIssued: true,
    leavingDate: "2026-05-02",
    leavingReason: "Graduated",
    feeDueAmount: 0,
    libraryCleared: true,
    directorOverride: false,
    bonafideCount: 0,
    characterCount: 1,
  },
  {
    id: "po-3",
    admissionNo: "ADM-20-0089",
    name: "Nandini Bose",
    fatherName: "Subrata Bose",
    batchYear: "2024-25",
    lastClass: "Class 10",
    percentage: "89.8%",
    tcNumber: "TC-2025-118",
    tcIssued: false,
    leavingDate: "2025-04-28",
    leavingReason: "Parent Transfer",
    feeDueAmount: 2400,
    libraryCleared: false,
    directorOverride: false,
    bonafideCount: 0,
    characterCount: 0,
  },
  {
    id: "po-4",
    admissionNo: "ADM-19-0055",
    name: "Karan Saxena",
    fatherName: "Vivek Saxena",
    batchYear: "2024-25",
    lastClass: "Class 12",
    percentage: "96.1%",
    tcNumber: "TC-2025-074",
    tcIssued: true,
    leavingDate: "2025-05-05",
    leavingReason: "Graduated",
    feeDueAmount: 0,
    libraryCleared: true,
    directorOverride: false,
    bonafideCount: 2,
    characterCount: 1,
  },
];

const STORAGE_KEY = "school-erp-students-section-v2";

interface PersistedStudentState {
  students: StudentItem[];
  enquiries: EnquiryItem[];
  passedOut: PassedOutItem[];
  admissionDraft: AdmissionDraft | null;
  lastPromotion: PromotionSnapshot | null;
}

const DEFAULT_STATE: PersistedStudentState = {
  students: INITIAL_STUDENTS,
  enquiries: INITIAL_ENQUIRIES,
  passedOut: INITIAL_PASSED_OUT,
  admissionDraft: null,
  lastPromotion: null,
};

function readStore(): PersistedStudentState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedStudentState>;
    return {
      students: parsed.students ?? INITIAL_STUDENTS,
      enquiries: parsed.enquiries ?? INITIAL_ENQUIRIES,
      passedOut: parsed.passedOut ?? INITIAL_PASSED_OUT,
      admissionDraft: parsed.admissionDraft ?? null,
      lastPromotion: parsed.lastPromotion ?? null,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

let cachedState: PersistedStudentState = DEFAULT_STATE;
let initializedFromStorage = false;
const storeListeners = new Set<() => void>();

function getClientSnapshot(): PersistedStudentState {
  if (typeof window !== "undefined" && !initializedFromStorage) {
    initializedFromStorage = true;
    cachedState = readStore();
  }
  return cachedState;
}

function getServerSnapshot(): PersistedStudentState {
  return DEFAULT_STATE;
}

function subscribeStore(listener: () => void) {
  storeListeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedState = readStore();
      storeListeners.forEach((l) => l());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    storeListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function commitStore(updater: (prev: PersistedStudentState) => PersistedStudentState) {
  cachedState = updater(getClientSnapshot());
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cachedState));
  } catch {
    // Ignore storage quota errors in preview mode
  }
  storeListeners.forEach((l) => l());
}

export function useStudentStore() {
  const state = useSyncExternalStore(subscribeStore, getClientSnapshot, getServerSnapshot);

  const setStudents = useCallback(
    (updater: StudentItem[] | ((prev: StudentItem[]) => StudentItem[])) => {
      commitStore((prev) => ({
        ...prev,
        students: typeof updater === "function" ? updater(prev.students) : updater,
      }));
    },
    []
  );

  const setEnquiries = useCallback(
    (updater: EnquiryItem[] | ((prev: EnquiryItem[]) => EnquiryItem[])) => {
      commitStore((prev) => ({
        ...prev,
        enquiries: typeof updater === "function" ? updater(prev.enquiries) : updater,
      }));
    },
    []
  );

  const setPassedOut = useCallback(
    (updater: PassedOutItem[] | ((prev: PassedOutItem[]) => PassedOutItem[])) => {
      commitStore((prev) => ({
        ...prev,
        passedOut: typeof updater === "function" ? updater(prev.passedOut) : updater,
      }));
    },
    []
  );

  const setAdmissionDraft = useCallback((draft: AdmissionDraft | null) => {
    commitStore((prev) => ({ ...prev, admissionDraft: draft }));
  }, []);

  const setLastPromotion = useCallback((snapshot: PromotionSnapshot | null) => {
    commitStore((prev) => ({ ...prev, lastPromotion: snapshot }));
  }, []);

  const updateFullState = useCallback(
    (updater: (prev: PersistedStudentState) => PersistedStudentState) => {
      commitStore(updater);
    },
    []
  );

  return {
    ...state,
    setStudents,
    setEnquiries,
    setPassedOut,
    setAdmissionDraft,
    setLastPromotion,
    updateFullState,
  };
}

export function hasMissingDocs(docs: DocumentChecklist): boolean {
  return !(docs.birthCert && docs.prevTc && docs.aadhaar && docs.photo && docs.reportCard);
}

export function countSubmittedDocs(docs: DocumentChecklist): number {
  return [docs.birthCert, docs.prevTc, docs.aadhaar, docs.photo, docs.reportCard].filter(Boolean)
    .length;
}

export function StudentSelect({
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
        className="w-full flex items-center justify-between gap-2 px-3 py-1.5 text-xs font-medium bg-white border border-stone-200 rounded text-stone-700 hover:bg-stone-50 focus:outline-none focus:ring-2 focus:ring-stone-300 transition cursor-pointer"
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-stone-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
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
                className={`w-full flex items-center justify-between px-3 py-1.5 text-xs text-left transition cursor-pointer ${
                  isSelected
                    ? "bg-blue-50 text-blue-700 font-medium"
                    : "text-stone-700 hover:bg-stone-100"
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

export function StudentKpiStrip({
  items,
}: {
  items: { label: string; value: string; icon: LucideIcon; color: string }[];
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
      {items.map((stat, idx) => (
        <div
          key={idx}
          className="bg-stone-100 p-4 rounded-xl border border-stone-200 flex items-center justify-between"
        >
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
  );
}

export function StudentModal({
  open,
  title,
  onClose,
  children,
  maxWidth = "max-w-lg",
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-900/40 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} bg-white border border-stone-200 rounded-xl shadow-xl overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-200">
          <h2 className="text-sm font-semibold text-stone-800">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-stone-100 text-stone-500 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 max-h-[78vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function useStudentToast() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), 3200);
    return () => clearTimeout(t);
  }, [message]);

  return { message, showToast: setMessage, clearToast: () => setMessage(null) };
}

export function StudentToast({
  message,
  onClose,
}: {
  message: string | null;
  onClose: () => void;
}) {
  if (!message) return null;
  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 bg-stone-900 text-white px-3.5 py-2 rounded-lg shadow-lg text-xs">
      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
      <span>{message}</span>
      <button
        type="button"
        onClick={onClose}
        className="text-stone-400 hover:text-white ml-1 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function exportStudentsCsv(
  filename: string,
  headers: string[],
  rows: (string | number)[][]
) {
  const escape = (val: string | number) => {
    const str = String(val ?? "");
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const csv = [
    headers.map(escape).join(","),
    ...rows.map((r) => r.map(escape).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
