"use client";

import Link from "next/link";
import { useAdminUser } from "@/components/admin/AdminUserContext";
import { useState } from "react";
import {
  Settings,
  Building2,
  GraduationCap,
  IndianRupee,
  Clock,
  Award,
  Wallet,
  Bus,
  MessageSquare,
  ShieldCheck,
  Save,
  CheckCircle2,

} from "lucide-react";


type TabId =
  | "general"
  | "branches"
  | "admissions"
  | "fees"
  | "attendance"
  | "exams"
  | "payroll"
  | "transport"
  | "communication"
  | "security";

const TAB_GROUPS: {
  group: string;
  items: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[];
}[] = [
  {
    group: "School & General",
    items: [
      { id: "general", label: "General", icon: Settings },
      { id: "branches", label: "Branches", icon: Building2 },
    ],
  },
  {
    group: "Academics & Students",
    items: [
      { id: "admissions", label: "Admissions", icon: GraduationCap },
      { id: "attendance", label: "Attendance", icon: Clock },
      { id: "exams", label: "Exams", icon: Award },
    ],
  },
  {
    group: "Finance & Payroll",
    items: [
      { id: "fees", label: "Fees & Finance", icon: IndianRupee },
      { id: "payroll", label: "Payroll", icon: Wallet },
    ],
  },
  {
    group: "Operations & Comms",
    items: [
      { id: "transport", label: "Transport", icon: Bus },
      { id: "communication", label: "WhatsApp & Email", icon: MessageSquare },
    ],
  },
  {
    group: "System",
    items: [{ id: "security", label: "Security", icon: ShieldCheck }],
  },
];

export default function SettingsPage() {
  const user = useAdminUser();
  const [activeTab, setActiveTab] = useState<TabId>("general");
  const [savedMsg, setSavedMsg] = useState("");

  const [general, setGeneral] = useState({
    schoolName: "Anavya Public School",
    udiseCode: "UDISE-091234001",
    workingDays: "Mon - Sat",
    currency: "INR (₹)",
    timezone: "Asia/Kolkata (IST)",
  });



  const [admissions, setAdmissions] = useState({
    admissionPrefix: "ADM-2026-",
    tcPrefix: "TC-2026-",
    minAttendanceForPromotion: "75",
    autoRollNumber: true,
  });

  const [fees, setFees] = useState({
    receiptPrefix: "REC-2026-",
    lateFinePerDay: "50",
    graceDays: "5",
    gatewayProvider: "Razorpay",
    gatewayKey: "rzp_live_••••••••••••",
  });

  const [attendance, setAttendance] = useState({
    schoolStartTime: "08:30",
    lateGraceMins: "15",
    biometricWebhook: "https://erp.school.in/api/biometric/sync",
    autoAbsentSMS: true,
  });

  const [exams, setExams] = useState({
    passingPercentage: "33",
    gradingSystem: "CBSE 9-Point (A1 - E)",
    principalSignTitle: "Principal",
    showRankOnReportCard: true,
  });

  const [payroll, setPayroll] = useState({
    workingDaysPerMonth: "26",
    pfPercentage: "12",
    tdsThresholdAnnual: "700000",
    autoLopDeduction: true,
  });

  const [transport, setTransport] = useState({
    defaultRatePerKm: "150",
    gpsProvider: "Traccar / Fleetx",
    gpsApiEndpoint: "https://gps.school.in/api/positions",
    parentLiveTracking: true,
  });

  const [comm, setComm] = useState({
    whatsappProvider: "Meta Cloud API",
    whatsappToken: "EAAG••••••••••••",
    smtpHost: "smtp.resend.com",
    smtpPort: "587",
    smtpUser: "noreply@schoolerp.in",
  });

  const [security, setSecurity] = useState({
    sessionTimeout: "24 hours",
    twoFactorAuth: false,
    strongPassword: true,
    auditLogging: true,
  });

  const showSaved = (msg: string) => {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(""), 2500);
  };

  if (user.role !== "school_admin") {
    return <p className="text-sm text-stone-600">School settings are managed by your school administrator.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {savedMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-2 rounded-lg text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Stacked Module Settings Sections */}
      <div className="flex flex-col gap-4">
        <Link href="/admin/settings/academics" className="rounded-xl border border-stone-200 bg-white p-4 text-sm font-semibold text-blue-700 hover:bg-blue-50">
          Manage academic sessions, classes & sections
        </Link>
      {/* 1. General */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          showSaved("General settings saved.");
        }}
        className="bg-stone-100 rounded-xl border border-stone-200 p-4 flex flex-col gap-4 text-xs"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-stone-100">
          <Settings className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-stone-800">General & School</h2>
        </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-stone-600 font-medium mb-1">School Name</label>
              <input
                type="text"
                value={general.schoolName}
                onChange={(e) => setGeneral({ ...general, schoolName: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">UDISE / Affiliation No.</label>
              <input
                type="text"
                value={general.udiseCode}
                onChange={(e) => setGeneral({ ...general, udiseCode: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <p className="block text-stone-600 font-medium mb-1">Academic Session</p>
              <Link href="/admin/settings/academics" className="inline-block py-1.5 font-medium text-blue-700 hover:underline">
                Manage sessions in Academic Setup
              </Link>
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">Working Days</label>
              <input
                type="text"
                value={general.workingDays}
                onChange={(e) => setGeneral({ ...general, workingDays: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">Currency</label>
              <input
                type="text"
                value={general.currency}
                onChange={(e) => setGeneral({ ...general, currency: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">Timezone</label>
              <input
                type="text"
                value={general.timezone}
                onChange={(e) => setGeneral({ ...general, timezone: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
          </div>
          <div className="flex justify-end pt-2 border-t border-stone-100">
            <button type="submit" className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 font-medium">
              <Save className="w-3.5 h-3.5" /> Save General
            </button>
          </div>
        </form>

      <Link href="/admin/settings/branches" className="rounded-xl border border-stone-200 bg-white p-4 text-sm font-semibold text-blue-700 hover:bg-blue-50">Manage branches & account access</Link>
      {/* 3. Admissions */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          showSaved("Admission settings saved.");
        }}
        className="bg-stone-100 rounded-xl border border-stone-200 p-4 flex flex-col gap-3 text-xs"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-stone-100">
          <GraduationCap className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-stone-800">Admissions & Students</h2>
        </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-stone-600 font-medium mb-1">Admission No. Prefix</label>
              <input
                type="text"
                value={admissions.admissionPrefix}
                onChange={(e) => setAdmissions({ ...admissions, admissionPrefix: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">TC / Passed-out Prefix</label>
              <input
                type="text"
                value={admissions.tcPrefix}
                onChange={(e) => setAdmissions({ ...admissions, tcPrefix: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">Min Attendance % for Promotion</label>
              <input
                type="number"
                value={admissions.minAttendanceForPromotion}
                onChange={(e) => setAdmissions({ ...admissions, minAttendanceForPromotion: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
          </div>
          <label className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-stone-200 cursor-pointer">
            <span className="font-medium text-stone-700">Auto-generate Roll Numbers alphabetically</span>
            <input
              type="checkbox"
              checked={admissions.autoRollNumber}
              onChange={() => setAdmissions({ ...admissions, autoRollNumber: !admissions.autoRollNumber })}
              className="rounded border-stone-300"
            />
          </label>
          <div className="flex justify-end pt-2 border-t border-stone-100">
            <button type="submit" className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 font-medium">
              <Save className="w-3.5 h-3.5" /> Save Admissions
            </button>
          </div>
      </form>

      {/* 4. Fees & Finance */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          showSaved("Fee & Finance settings saved.");
        }}
        className="bg-stone-100 rounded-xl border border-stone-200 p-4 flex flex-col gap-3 text-xs"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-stone-100">
          <IndianRupee className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-stone-800">Fees & Finance</h2>
        </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-stone-600 font-medium mb-1">Receipt Prefix</label>
              <input
                type="text"
                value={fees.receiptPrefix}
                onChange={(e) => setFees({ ...fees, receiptPrefix: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">Late Fee Fine (₹ / day)</label>
              <input
                type="number"
                value={fees.lateFinePerDay}
                onChange={(e) => setFees({ ...fees, lateFinePerDay: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">Grace Period (Days)</label>
              <input
                type="number"
                value={fees.graceDays}
                onChange={(e) => setFees({ ...fees, graceDays: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">Payment Gateway</label>
              <input
                type="text"
                value={fees.gatewayProvider}
                onChange={(e) => setFees({ ...fees, gatewayProvider: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-stone-600 font-medium mb-1">Gateway API Key</label>
              <input
                type="password"
                value={fees.gatewayKey}
                onChange={(e) => setFees({ ...fees, gatewayKey: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
          </div>
          <div className="flex justify-end pt-2 border-t border-stone-100">
            <button type="submit" className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 font-medium">
              <Save className="w-3.5 h-3.5" /> Save Finance
            </button>
          </div>
      </form>

      {/* 5. Attendance */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          showSaved("Attendance settings saved.");
        }}
        className="bg-stone-100 rounded-xl border border-stone-200 p-4 flex flex-col gap-3 text-xs"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-stone-100">
          <Clock className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-stone-800">Attendance & Biometric</h2>
        </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-stone-600 font-medium mb-1">School Start Time</label>
              <input
                type="time"
                value={attendance.schoolStartTime}
                onChange={(e) => setAttendance({ ...attendance, schoolStartTime: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">Late Grace (Minutes)</label>
              <input
                type="number"
                value={attendance.lateGraceMins}
                onChange={(e) => setAttendance({ ...attendance, lateGraceMins: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">Biometric Webhook URL</label>
              <input
                type="text"
                value={attendance.biometricWebhook}
                onChange={(e) => setAttendance({ ...attendance, biometricWebhook: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
          </div>
          <label className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-stone-200 cursor-pointer">
            <span className="font-medium text-stone-700">Send Auto Absentee SMS / WhatsApp to Parents</span>
            <input
              type="checkbox"
              checked={attendance.autoAbsentSMS}
              onChange={() => setAttendance({ ...attendance, autoAbsentSMS: !attendance.autoAbsentSMS })}
              className="rounded border-stone-300"
            />
          </label>
          <div className="flex justify-end pt-2 border-t border-stone-100">
            <button type="submit" className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 font-medium">
              <Save className="w-3.5 h-3.5" /> Save Attendance
            </button>
          </div>
      </form>

      {/* 6. Exams */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          showSaved("Exam settings saved.");
        }}
        className="bg-stone-100 rounded-xl border border-stone-200 p-4 flex flex-col gap-3 text-xs"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-stone-100">
          <Award className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-stone-800">Exams & Grading</h2>
        </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-stone-600 font-medium mb-1">Passing Marks (%)</label>
              <input
                type="number"
                value={exams.passingPercentage}
                onChange={(e) => setExams({ ...exams, passingPercentage: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">Grading System</label>
              <input
                type="text"
                value={exams.gradingSystem}
                onChange={(e) => setExams({ ...exams, gradingSystem: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">Report Card Signatory</label>
              <input
                type="text"
                value={exams.principalSignTitle}
                onChange={(e) => setExams({ ...exams, principalSignTitle: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
          </div>
          <label className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-stone-200 cursor-pointer">
            <span className="font-medium text-stone-700">Show Class Rank on Report Card</span>
            <input
              type="checkbox"
              checked={exams.showRankOnReportCard}
              onChange={() => setExams({ ...exams, showRankOnReportCard: !exams.showRankOnReportCard })}
              className="rounded border-stone-300"
            />
          </label>
          <div className="flex justify-end pt-2 border-t border-stone-100">
            <button type="submit" className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 font-medium">
              <Save className="w-3.5 h-3.5" /> Save Exams
            </button>
          </div>
      </form>

      {/* 7. Payroll */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          showSaved("Payroll settings saved.");
        }}
        className="bg-stone-100 rounded-xl border border-stone-200 p-4 flex flex-col gap-3 text-xs"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-stone-100">
          <Wallet className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-stone-800">Staff & Payroll</h2>
        </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-stone-600 font-medium mb-1">Working Days / Month</label>
              <input
                type="number"
                value={payroll.workingDaysPerMonth}
                onChange={(e) => setPayroll({ ...payroll, workingDaysPerMonth: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">Provident Fund (PF %)</label>
              <input
                type="number"
                value={payroll.pfPercentage}
                onChange={(e) => setPayroll({ ...payroll, pfPercentage: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">Annual TDS Threshold (₹)</label>
              <input
                type="number"
                value={payroll.tdsThresholdAnnual}
                onChange={(e) => setPayroll({ ...payroll, tdsThresholdAnnual: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
          </div>
          <label className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-stone-200 cursor-pointer">
            <span className="font-medium text-stone-700">Auto-calculate LOP from Staff Attendance</span>
            <input
              type="checkbox"
              checked={payroll.autoLopDeduction}
              onChange={() => setPayroll({ ...payroll, autoLopDeduction: !payroll.autoLopDeduction })}
              className="rounded border-stone-300"
            />
          </label>
          <div className="flex justify-end pt-2 border-t border-stone-100">
            <button type="submit" className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 font-medium">
              <Save className="w-3.5 h-3.5" /> Save Payroll
            </button>
          </div>
      </form>

      {/* 8. Transport */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          showSaved("Transport settings saved.");
        }}
        className="bg-stone-100 rounded-xl border border-stone-200 p-4 flex flex-col gap-3 text-xs"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-stone-100">
          <Bus className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-stone-800">Transport & GPS</h2>
        </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-stone-600 font-medium mb-1">Default Rate (₹ / km)</label>
              <input
                type="number"
                value={transport.defaultRatePerKm}
                onChange={(e) => setTransport({ ...transport, defaultRatePerKm: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">GPS Provider</label>
              <input
                type="text"
                value={transport.gpsProvider}
                onChange={(e) => setTransport({ ...transport, gpsProvider: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">GPS API Endpoint</label>
              <input
                type="text"
                value={transport.gpsApiEndpoint}
                onChange={(e) => setTransport({ ...transport, gpsApiEndpoint: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
          </div>
          <label className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-stone-200 cursor-pointer">
            <span className="font-medium text-stone-700">Enable Live Bus Tracking for Parents</span>
            <input
              type="checkbox"
              checked={transport.parentLiveTracking}
              onChange={() => setTransport({ ...transport, parentLiveTracking: !transport.parentLiveTracking })}
              className="rounded border-stone-300"
            />
          </label>
          <div className="flex justify-end pt-2 border-t border-stone-100">
            <button type="submit" className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 font-medium">
              <Save className="w-3.5 h-3.5" /> Save Transport
            </button>
          </div>
      </form>

      {/* 9. WhatsApp & Email */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          showSaved("Communication settings saved.");
        }}
        className="bg-stone-100 rounded-xl border border-stone-200 p-4 flex flex-col gap-3 text-xs"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-stone-100">
          <MessageSquare className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-stone-800">WhatsApp & Email</h2>
        </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-stone-600 font-medium mb-1">WhatsApp Provider</label>
              <input
                type="text"
                value={comm.whatsappProvider}
                onChange={(e) => setComm({ ...comm, whatsappProvider: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-stone-600 font-medium mb-1">WhatsApp API Token</label>
              <input
                type="password"
                value={comm.whatsappToken}
                onChange={(e) => setComm({ ...comm, whatsappToken: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">SMTP Host</label>
              <input
                type="text"
                value={comm.smtpHost}
                onChange={(e) => setComm({ ...comm, smtpHost: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">SMTP Port</label>
              <input
                type="text"
                value={comm.smtpPort}
                onChange={(e) => setComm({ ...comm, smtpPort: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">SMTP Sender Email</label>
              <input
                type="email"
                value={comm.smtpUser}
                onChange={(e) => setComm({ ...comm, smtpUser: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
          </div>
          <div className="flex justify-end pt-2 border-t border-stone-100">
            <button type="submit" className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 font-medium">
              <Save className="w-3.5 h-3.5" /> Save Communication
            </button>
          </div>
      </form>

      {/* 10. Security */}
      <div className="bg-stone-100 rounded-xl border border-stone-200 p-4 flex flex-col gap-3 text-xs">
        <div className="flex items-center gap-2 pb-2 border-b border-stone-100">
          <ShieldCheck className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-stone-800">Security & Audit</h2>
        </div>
          <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-stone-200">
            <span className="font-medium text-stone-700">Two-Factor Authentication (2FA)</span>
            <input
              type="checkbox"
              checked={security.twoFactorAuth}
              onChange={() => setSecurity({ ...security, twoFactorAuth: !security.twoFactorAuth })}
              className="rounded border-stone-300"
            />
          </div>
          <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-stone-200">
            <span className="font-medium text-stone-700">Enforce Strong Passwords</span>
            <input
              type="checkbox"
              checked={security.strongPassword}
              onChange={() => setSecurity({ ...security, strongPassword: !security.strongPassword })}
              className="rounded border-stone-300"
            />
          </div>
          <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-stone-200">
            <span className="font-medium text-stone-700">Enable Admin Audit Logging</span>
            <input
              type="checkbox"
              checked={security.auditLogging}
              onChange={() => setSecurity({ ...security, auditLogging: !security.auditLogging })}
              className="rounded border-stone-300"
            />
          </div>
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => showSaved("Security settings saved.")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 font-medium"
            >
              <Save className="w-3.5 h-3.5" /> Save Security
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
