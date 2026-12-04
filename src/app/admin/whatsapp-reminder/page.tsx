"use client";

import { useState } from "react";
import { MessageSquare, Users, CheckCheck, Clock } from "lucide-react";

type AutoRule = {
  id: string;
  title: string;
  trigger: string;
  template: string;
  enabled: boolean;
};

type SentLog = {
  id: string;
  time: string;
  studentName: string;
  phone: string;
  rule: string;
  status: "Delivered" | "Read";
};

const INITIAL_RULES: AutoRule[] = [
  {
    id: "1",
    title: "Upcoming Due Reminder",
    trigger: "2 Days Before Due Date (8th of Month)",
    template: "Approved: fee_upcoming_reminder",
    enabled: true,
  },
  {
    id: "2",
    title: "Due Date Alert",
    trigger: "On Due Date (10th of Month)",
    template: "Approved: fee_due_today",
    enabled: true,
  },
  {
    id: "3",
    title: "Overdue Fee Warning",
    trigger: "2 Days After Due Date (12th of Month)",
    template: "Approved: fee_overdue_alert",
    enabled: true,
  },
];

const INITIAL_LOGS: SentLog[] = [
  { id: "1", time: "10:15 AM", studentName: "Aarav Sharma", phone: "+91 98765 43210", rule: "Overdue Fee Warning", status: "Read" },
  { id: "2", time: "10:15 AM", studentName: "Rohan Gupta", phone: "+91 99887 76655", rule: "Due Date Alert", status: "Delivered" },
  { id: "3", time: "10:14 AM", studentName: "Ananya Verma", phone: "+91 98112 33445", rule: "Upcoming Due Reminder", status: "Read" },
];

export default function WhatsAppReminderPage() {
  const [rules, setRules] = useState<AutoRule[]>(INITIAL_RULES);
  const [logs] = useState<SentLog[]>(INITIAL_LOGS);

  const toggleRule = (id: string) => {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  const activeCount = rules.filter((r) => r.enabled).length;

  return (
    <div className="flex flex-col gap-3">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
        {[
          { label: "Pending Parents", value: "5 Contacts", icon: Users, color: "text-blue-600" },
          { label: "Auto-Sent Today", value: `${logs.length} Messages`, icon: MessageSquare, color: "text-emerald-600" },
          { label: "Delivery Rate", value: "98.4%", icon: CheckCheck, color: "text-purple-600" },
          { label: "Active Auto Rules", value: `${activeCount} / ${rules.length} Active`, icon: Clock, color: "text-amber-600" },
        ].map((stat, idx) => (
          <div key={idx} className="bg-stone-100 p-4 rounded-xl border border-stone-200 flex items-center justify-between">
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

      {/* Delivery Logs */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200">
        <h3 className="text-sm font-bold text-stone-800 mb-2.5">Recent Auto-Delivery Logs</h3>
        <div className="overflow-x-auto bg-white rounded border border-stone-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase bg-stone-50">
                <th className="py-2 px-3">Time</th>
                <th className="py-2 px-3">Student</th>
                <th className="py-2 px-3">Parent Phone</th>
                <th className="py-2 px-3">Trigger Rule</th>
                <th className="py-2 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs text-stone-700">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-stone-50/80 transition">
                  <td className="py-2 px-3 text-stone-500">{log.time}</td>
                  <td className="py-2 px-3 font-semibold text-stone-800">{log.studentName}</td>
                  <td className="py-2 px-3 text-stone-500">{log.phone}</td>
                  <td className="py-2 px-3">{log.rule}</td>
                  <td className="py-2 px-3 text-right">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        log.status === "Read" ? "bg-blue-50 text-blue-700" : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
