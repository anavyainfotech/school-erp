"use client";

import { useAdminUser } from "@/components/admin/AdminUserContext";
import { useState } from "react";
import { User, Building2, ShieldCheck, Save, CheckCircle2, Mail, Phone, MapPin } from "lucide-react";

export default function AdminProfilePage() {
  const user = useAdminUser();
  const [savedMsg, setSavedMsg] = useState("");

  const [personal, setPersonal] = useState({
    name: user.name,
    email: user.email,
    phone: "+91 98765 43210",
    designation: "Principal / School Admin",
  });

  const [school, setSchool] = useState({
    schoolName: "Anavya Public School",
    udiseCode: "UDISE-091234001",
    academicYear: "2026-27",
    address: "Sector 14, New Delhi - 110001",
  });

  const [security, setSecurity] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const showSaved = (msg: string) => {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(""), 3000);
  };

  const handleSavePersonal = (e: React.FormEvent) => {
    e.preventDefault();
    showSaved("Personal details updated.");
  };

  const handleSaveSchool = (e: React.FormEvent) => {
    e.preventDefault();
    showSaved("School details updated.");
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!security.newPassword || security.newPassword !== security.confirmPassword) {
      showSaved("New passwords do not match.");
      return;
    }
    setSecurity({ currentPassword: "", newPassword: "", confirmPassword: "" });
    showSaved("Password updated successfully.");
  };

  return (
    <div className="flex flex-col gap-3">
      {savedMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-2 rounded-lg text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Top Profile Summary Card */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-blue-600 text-white flex items-center justify-center text-lg font-semibold shrink-0">
            {personal.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div>
            <h2 className="text-base font-semibold text-stone-800">{personal.name}</h2>
            <p className="text-xs text-stone-500">{personal.designation}</p>
            <div className="flex flex-wrap items-center gap-3 mt-1 text-[11px] text-stone-500">
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3 h-3" />
                {personal.email}
              </span>
              <span className="inline-flex items-center gap-1">
                <Phone className="w-3 h-3" />
                {personal.phone}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {school.schoolName}
              </span>
            </div>
          </div>
        </div>
        <span className="inline-flex items-center self-start sm:self-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
          School Admin • {school.academicYear}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Personal Details */}
        <form
          onSubmit={handleSavePersonal}
          className="bg-white rounded-xl border border-stone-200 p-4 flex flex-col gap-3"
        >
          <div className="flex items-center gap-2 pb-2 border-b border-stone-100">
            <User className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-semibold text-stone-800">Personal Details</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-stone-600 font-medium mb-1">Full Name</label>
              <input
                type="text"
                value={personal.name}
                onChange={(e) => setPersonal({ ...personal, name: e.target.value })}
                className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">Designation</label>
              <input
                type="text"
                value={personal.designation}
                onChange={(e) => setPersonal({ ...personal, designation: e.target.value })}
                className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">Email</label>
              <input
                type="email"
                value={personal.email}
                onChange={(e) => setPersonal({ ...personal, email: e.target.value })}
                className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">Phone</label>
              <input
                type="text"
                value={personal.phone}
                onChange={(e) => setPersonal({ ...personal, phone: e.target.value })}
                className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
          </div>
          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              <Save className="w-3.5 h-3.5" />
              Save Personal Info
            </button>
          </div>
        </form>

        {/* School Details */}
        <form
          onSubmit={handleSaveSchool}
          className="bg-white rounded-xl border border-stone-200 p-4 flex flex-col gap-3"
        >
          <div className="flex items-center gap-2 pb-2 border-b border-stone-100">
            <Building2 className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-semibold text-stone-800">School Details</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-stone-600 font-medium mb-1">School Name</label>
              <input
                type="text"
                value={school.schoolName}
                onChange={(e) => setSchool({ ...school, schoolName: e.target.value })}
                className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">UDISE / Affiliation Code</label>
              <input
                type="text"
                value={school.udiseCode}
                onChange={(e) => setSchool({ ...school, udiseCode: e.target.value })}
                className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">Academic Year</label>
              <input
                type="text"
                value={school.academicYear}
                onChange={(e) => setSchool({ ...school, academicYear: e.target.value })}
                className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
            <div>
              <label className="block text-stone-600 font-medium mb-1">Address</label>
              <input
                type="text"
                value={school.address}
                onChange={(e) => setSchool({ ...school, address: e.target.value })}
                className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
            </div>
          </div>
          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              <Save className="w-3.5 h-3.5" />
              Save School Info
            </button>
          </div>
        </form>
      </div>

      {/* Security & Password */}
      <form
        onSubmit={handleChangePassword}
        className="bg-white rounded-xl border border-stone-200 p-4 flex flex-col gap-3"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-stone-100">
          <ShieldCheck className="w-4 h-4 text-purple-600" />
          <h3 className="text-sm font-semibold text-stone-800">Security & Password</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block text-stone-600 font-medium mb-1">Current Password</label>
            <input
              type="password"
              value={security.currentPassword}
              onChange={(e) => setSecurity({ ...security, currentPassword: e.target.value })}
              placeholder="••••••••"
              className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
            />
          </div>
          <div>
            <label className="block text-stone-600 font-medium mb-1">New Password</label>
            <input
              type="password"
              value={security.newPassword}
              onChange={(e) => setSecurity({ ...security, newPassword: e.target.value })}
              placeholder="••••••••"
              className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
            />
          </div>
          <div>
            <label className="block text-stone-600 font-medium mb-1">Confirm New Password</label>
            <input
              type="password"
              value={security.confirmPassword}
              onChange={(e) => setSecurity({ ...security, confirmPassword: e.target.value })}
              placeholder="••••••••"
              className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
            />
          </div>
        </div>
        <div className="flex justify-end pt-1">
          <button
            type="submit"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-stone-800 text-white rounded hover:bg-stone-900 transition"
          >
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}
