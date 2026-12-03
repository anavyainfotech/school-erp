"use client";

import { useState } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Search, User, X, Users, GraduationCap, DollarSign, UserCheck } from "lucide-react";

export default function DashboardPage() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-stone-100 p-2">
      <AdminSidebar />
      <AdminLayout>
        <div className="flex items-center justify-between py-4 mt-1 border-b border-stone-200">
          <div className="flex items-center gap-6 flex-1">
            <h1 className="text-2xl font-semibold text-stone-800 whitespace-nowrap">Admin Dashboard</h1>

            {/* Permanent Search Bar next to title */}
            <div className="relative flex items-center bg-stone-200/60 rounded-full px-3 py-1.5 w-72 h-10">
              <Search className="w-5 h-5 text-stone-500 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-sm bg-transparent focus:outline-none text-stone-800"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery("")}
                  className="text-stone-400 hover:text-stone-600 ml-1 shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div 
              className="p-2.5 rounded-full bg-stone-200/60 flex items-center justify-center text-stone-700 cursor-pointer hover:bg-stone-300/70 transition-colors shrink-0"
              title="Profile"
            >
              <User className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Daily Summary Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {/* Student Attendance */}
          <div className="bg-stone-200/60 border border-stone-200 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-stone-600">Student Attendance</span>
              <div className="p-2 bg-stone-300/60 rounded-lg text-stone-700">
                <GraduationCap className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold text-stone-800">1,240 <span className="text-xs font-normal text-stone-500">/ 1,300</span></h3>
              <p className="text-xs text-stone-500 mt-1"><span className="text-stone-700 font-medium">95.3%</span> Present today</p>
            </div>
          </div>

          {/* Teacher Attendance */}
          <div className="bg-stone-200/60 border border-stone-200 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-stone-600">Teacher Attendance</span>
              <div className="p-2 bg-stone-300/60 rounded-lg text-stone-700">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold text-stone-800">78 <span className="text-xs font-normal text-stone-500">/ 80</span></h3>
              <p className="text-xs text-stone-500 mt-1"><span className="text-stone-700 font-medium">97.5%</span> Present today</p>
            </div>
          </div>

          {/* Fee Collection */}
          <div className="bg-stone-200/60 border border-stone-200 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-stone-600">Fee Collection (Today)</span>
              <div className="p-2 bg-stone-300/60 rounded-lg text-stone-700">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold text-stone-800">₹45,250</h3>
              <p className="text-xs text-stone-500 mt-1"><span className="text-stone-700 font-medium">18</span> Transactions today</p>
            </div>
          </div>

          {/* New Admission */}
          <div className="bg-stone-200/60 border border-stone-200 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-stone-600">New Admissions</span>
              <div className="p-2 bg-stone-300/60 rounded-lg text-stone-700">
                <UserCheck className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold text-stone-800">5</h3>
              <p className="text-xs text-stone-500 mt-1"><span className="text-stone-700 font-medium">+2</span> compared to yesterday</p>
            </div>
          </div>
        </div>
      </AdminLayout>
    </div>
  );
}
