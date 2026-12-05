"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { Plus, Search, Users, GraduationCap, Briefcase, UserCheck, ChevronDown, Check, Trash2, X, Eye } from "lucide-react";

function CustomSelect({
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
        className="w-full flex items-center justify-between gap-2 px-3 py-1.5 text-xs font-medium bg-white border border-stone-200 rounded text-stone-700 hover:bg-stone-50 focus:outline-none focus:ring-2 focus:ring-stone-300 transition"
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-stone-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute left-0 mt-1 w-full min-w-[130px] bg-white border border-stone-200 rounded shadow-lg py-1 z-50 max-h-56 overflow-y-auto">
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
                className={`w-full flex items-center justify-between px-3 py-1.5 text-xs text-left transition ${
                  isSelected ? "bg-blue-50 text-blue-700 font-medium" : "text-stone-700 hover:bg-stone-100"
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

type Staff = {
  id: string;
  empId: string;
  name: string;
  email: string;
  role: string;
  department: "Teaching" | "Non-Teaching";
  subjectOrArea: string;
  phone: string;
  salary: number;
  status: "Active" | "On Leave";
  gender?: string;
  dob?: string;
  address?: string;
  aadhaar?: string;
  pan?: string;
  qualification?: string;
  experience?: string;
  joiningDate?: string;
  bankName?: string;
  accountNo?: string;
  ifsc?: string;
  emergencyContact?: string;
  avatarUrl?: string;
};

const INITIAL_STAFF: Staff[] = [
  { id: "1", empId: "EMP-101", name: "R. K. Sharma", email: "rk.sharma@school.edu", role: "Senior Teacher", department: "Teaching", subjectOrArea: "Mathematics (Class 10)", phone: "+91 98765 11101", salary: 45000, status: "Active", gender: "Male", dob: "1985-04-12", address: "Civil Lines, Lucknow", aadhaar: "4512-8890-1122", pan: "ABCPS1234F", qualification: "M.Sc, B.Ed", experience: "12", joiningDate: "2018-07-01", bankName: "SBI", accountNo: "30981234567", ifsc: "SBIN0001234", emergencyContact: "S. Sharma (+91 98765 00001)" },
  { id: "2", empId: "EMP-102", name: "Priya Nair", email: "priya.nair@school.edu", role: "TGT Science", department: "Teaching", subjectOrArea: "Science (Class 8-10)", phone: "+91 98765 11102", salary: 38000, status: "Active", gender: "Female", dob: "1990-08-21", address: "Gomti Nagar, Lucknow", aadhaar: "7821-3344-5566", pan: "DEFGN5678K", qualification: "M.Sc Physics, B.Ed", experience: "7", joiningDate: "2020-04-10", bankName: "HDFC", accountNo: "501002345678", ifsc: "HDFC0000456", emergencyContact: "R. Nair (+91 98765 00002)" },
  { id: "3", empId: "EMP-103", name: "Amit Verma", email: "amit.verma@school.edu", role: "TGT English", department: "Teaching", subjectOrArea: "English (Class 6-10)", phone: "+91 98765 11103", salary: 36000, status: "Active", gender: "Male", qualification: "M.A English, B.Ed", experience: "6", joiningDate: "2021-06-15", bankName: "ICICI", ifsc: "ICIC0000789" },
  { id: "4", empId: "EMP-104", name: "Sunita Rao", email: "sunita.rao@school.edu", role: "PRT Hindi", department: "Teaching", subjectOrArea: "Hindi (Class 1-6)", phone: "+91 98765 11104", salary: 30000, status: "On Leave", gender: "Female", qualification: "B.A, D.El.Ed", experience: "4", joiningDate: "2022-07-01" },
  { id: "5", empId: "EMP-106", name: "Rajesh Kumar", email: "rajesh.k@school.edu", role: "Accountant", department: "Non-Teaching", subjectOrArea: "Accounts & Fees", phone: "+91 98765 11106", salary: 32000, status: "Active", gender: "Male", qualification: "M.Com", experience: "8", joiningDate: "2019-03-01", bankName: "PNB", ifsc: "PUNB0123400" },
];

export default function StaffManagementPage() {
  const [staffList, setStaffList] = useState<Staff[]>(INITIAL_STAFF);
  const [searchQuery, setSearchQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewingStaff, setViewingStaff] = useState<Staff | null>(null);

  const [form, setForm] = useState({
    empId: "",
    name: "",
    gender: "Male",
    dob: "",
    phone: "",
    email: "",
    address: "",
    aadhaar: "",
    pan: "",
    department: "Teaching" as Staff["department"],
    role: "",
    qualification: "",
    experience: "",
    joiningDate: "2026-12-04",
    subjectOrArea: "",
    salary: "35000",
    bankName: "",
    accountNo: "",
    ifsc: "",
    emergencyContact: "",
    avatarUrl: "",
  });

  const filtered = useMemo(() => {
    return staffList.filter((s) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        s.name.toLowerCase().includes(q) ||
        s.empId.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.subjectOrArea.toLowerCase().includes(q);
      const matchDept = deptFilter === "All" || s.department === deptFilter;
      const matchStatus = statusFilter === "All" || s.status === statusFilter;
      return matchSearch && matchDept && matchStatus;
    });
  }, [staffList, searchQuery, deptFilter, statusFilter]);

  const handleDelete = (id: string) => {
    setStaffList((prev) => prev.filter((s) => s.id !== id));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setStaffList((prev) => [
      {
        id: Date.now().toString(),
        empId: form.empId.toUpperCase() || `EMP-${Math.floor(110 + Math.random() * 890)}`,
        name: form.name,
        email: form.email || "staff@school.edu",
        role: form.role,
        department: form.department,
        subjectOrArea: form.subjectOrArea || "-",
        phone: form.phone || "-",
        salary: Number(form.salary) || 0,
        status: "Active",
        gender: form.gender,
        dob: form.dob,
        address: form.address,
        aadhaar: form.aadhaar,
        pan: form.pan,
        qualification: form.qualification,
        experience: form.experience,
        joiningDate: form.joiningDate,
        bankName: form.bankName,
        accountNo: form.accountNo,
        ifsc: form.ifsc,
        emergencyContact: form.emergencyContact,
        avatarUrl: form.avatarUrl,
      },
      ...prev,
    ]);
    setIsModalOpen(false);
    setForm({
      empId: "",
      name: "",
      gender: "Male",
      dob: "",
      phone: "",
      email: "",
      address: "",
      aadhaar: "",
      pan: "",
      department: "Teaching",
      role: "",
      qualification: "",
      experience: "",
      joiningDate: "2026-12-04",
      subjectOrArea: "",
      salary: "35000",
      bankName: "",
      accountNo: "",
      ifsc: "",
      emergencyContact: "",
      avatarUrl: "",
    });
  };

  return (
    <div className="flex flex-col gap-3">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
        {[
          { label: "Total Staff", value: `${staffList.length}`, icon: Users, color: "text-blue-600" },
          { label: "Teaching Staff", value: `${staffList.filter((s) => s.department === "Teaching").length}`, icon: GraduationCap, color: "text-emerald-600" },
          { label: "Non-Teaching", value: `${staffList.filter((s) => s.department === "Non-Teaching").length}`, icon: Briefcase, color: "text-purple-600" },
          { label: "Active Staff", value: `${staffList.filter((s) => s.status === "Active").length}`, icon: UserCheck, color: "text-amber-600" },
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

      {/* Controls Bar */}
      <div className="bg-stone-100 p-3 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, ID, role..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300 w-52"
            />
          </div>
          <CustomSelect
            value={deptFilter}
            onChange={setDeptFilter}
            options={[
              { label: "All Departments", value: "All" },
              { label: "Teaching", value: "Teaching" },
              { label: "Non-Teaching", value: "Non-Teaching" },
            ]}
          />
          <CustomSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: "All Status", value: "All" },
              { label: "Active", value: "Active" },
              { label: "On Leave", value: "On Leave" },
            ]}
          />
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Staff
        </button>
      </div>

      {/* Staff Directory Table */}
      <div className="bg-stone-100 p-4 rounded-xl border border-stone-200">
        <div className="overflow-x-auto bg-white rounded border border-stone-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase bg-stone-50">
                <th className="py-2.5 px-3">Emp ID</th>
                <th className="py-2.5 px-3">Name & Email</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Subject / Area</th>
                <th className="py-2.5 px-3">Phone</th>
                <th className="py-2.5 px-3">Salary</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs text-stone-700">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-stone-50/80 transition">
                  <td className="py-2.5 px-3 font-medium text-blue-600">{s.empId}</td>
                  <td className="py-2.5 px-3">
                    <p className="font-semibold text-stone-800">{s.name}</p>
                    <p className="text-[11px] text-stone-500">{s.email}</p>
                  </td>
                  <td className="py-2.5 px-3">
                    <p className="font-medium text-stone-700">{s.role}</p>
                    <p className="text-[10px] text-stone-400">{s.department}</p>
                  </td>
                  <td className="py-2.5 px-3 text-stone-600">{s.subjectOrArea}</td>
                  <td className="py-2.5 px-3 text-stone-500">{s.phone}</td>
                  <td className="py-2.5 px-3 font-medium">₹ {s.salary.toLocaleString("en-IN")}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        s.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setViewingStaff(s)}
                        className="p-1 rounded hover:bg-stone-100 text-stone-600"
                        data-tooltip="View Profile"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(s.id)}
                        className="p-1 rounded hover:bg-red-50 text-red-500"
                        data-tooltip="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Staff Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-stone-200 w-full max-w-2xl p-5 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-stone-200">
              <h3 className="text-base font-bold text-stone-800">Add Staff Member</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded hover:bg-stone-100 text-stone-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="flex flex-col gap-4 text-xs">
              {/* Personal & Identity */}
              <div className="space-y-2">
                <p className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Personal & Identity</p>
                <div className="flex items-center gap-3 pb-1">
                  <div className="w-12 h-12 rounded-full bg-stone-200 border border-stone-300 overflow-hidden flex items-center justify-center text-stone-500 font-bold shrink-0">
                    {form.avatarUrl ? (
                      <img src={form.avatarUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      "IMG"
                    )}
                  </div>
                  <div className="flex-1">
                    <label className="block text-stone-600 font-medium mb-1">Profile Photo</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) setForm({ ...form, avatarUrl: URL.createObjectURL(file) });
                      }}
                      className="w-full px-2 py-1 text-[11px] border border-stone-200 rounded bg-stone-50 file:mr-2 file:py-0.5 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-medium file:bg-blue-50 file:text-blue-700"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Full Name *</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Meenakshi Iyer"
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Gender</label>
                    <CustomSelect
                      value={form.gender}
                      onChange={(val) => setForm({ ...form, gender: val })}
                      options={[
                        { label: "Male", value: "Male" },
                        { label: "Female", value: "Female" },
                        { label: "Other", value: "Other" },
                      ]}
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Date of Birth</label>
                    <input
                      type="date"
                      value={form.dob}
                      onChange={(e) => setForm({ ...form, dob: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Phone *</label>
                    <input
                      type="text"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 98765 00000"
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Email</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@school.edu"
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Emergency Contact</label>
                    <input
                      type="text"
                      value={form.emergencyContact}
                      onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
                      placeholder="Name & Phone"
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Aadhaar No.</label>
                    <input
                      type="text"
                      value={form.aadhaar}
                      onChange={(e) => setForm({ ...form, aadhaar: e.target.value })}
                      placeholder="XXXX-XXXX-XXXX"
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">PAN No.</label>
                    <input
                      type="text"
                      value={form.pan}
                      onChange={(e) => setForm({ ...form, pan: e.target.value })}
                      placeholder="ABCDE1234F"
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Address</label>
                    <input
                      type="text"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      placeholder="City, State"
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    />
                  </div>
                </div>
              </div>

              {/* Employment & Academic */}
              <div className="space-y-2 pt-2 border-t border-stone-200">
                <p className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Employment & Qualification</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Emp ID</label>
                    <input
                      type="text"
                      value={form.empId}
                      onChange={(e) => setForm({ ...form, empId: e.target.value })}
                      placeholder="Auto if blank"
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Department</label>
                    <CustomSelect
                      value={form.department}
                      onChange={(val) => setForm({ ...form, department: val as Staff["department"] })}
                      options={[
                        { label: "Teaching", value: "Teaching" },
                        { label: "Non-Teaching", value: "Non-Teaching" },
                      ]}
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Designation / Role *</label>
                    <input
                      type="text"
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      placeholder="e.g. PGT Physics"
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Qualification</label>
                    <input
                      type="text"
                      value={form.qualification}
                      onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                      placeholder="e.g. M.Sc, B.Ed"
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Experience (Yrs)</label>
                    <input
                      type="number"
                      value={form.experience}
                      onChange={(e) => setForm({ ...form, experience: e.target.value })}
                      placeholder="e.g. 5"
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Joining Date</label>
                    <input
                      type="date"
                      value={form.joiningDate}
                      onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Subject / Area</label>
                    <input
                      type="text"
                      value={form.subjectOrArea}
                      onChange={(e) => setForm({ ...form, subjectOrArea: e.target.value })}
                      placeholder="e.g. Physics (10)"
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    />
                  </div>
                </div>
              </div>

              {/* Salary & Bank Details */}
              <div className="space-y-2 pt-2 border-t border-stone-200">
                <p className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Salary & Bank Details</p>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Monthly Salary (₹) *</label>
                    <input
                      type="number"
                      value={form.salary}
                      onChange={(e) => setForm({ ...form, salary: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Bank Name</label>
                    <input
                      type="text"
                      value={form.bankName}
                      onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                      placeholder="e.g. SBI"
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Account No.</label>
                    <input
                      type="text"
                      value={form.accountNo}
                      onChange={(e) => setForm({ ...form, accountNo: e.target.value })}
                      placeholder="Account Number"
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">IFSC Code</label>
                    <input
                      type="text"
                      value={form.ifsc}
                      onChange={(e) => setForm({ ...form, ifsc: e.target.value })}
                      placeholder="SBIN0001234"
                      className="w-full px-2.5 py-1.5 border border-stone-200 rounded"
                    />
                  </div>
                </div>
              </div>

              {/* Documents (PDF) */}
              <div className="space-y-2 pt-2 border-t border-stone-200">
                <p className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Documents (PDF Only)</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">ID Proof (Aadhaar/PAN)</label>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      className="w-full px-2 py-1 text-[11px] border border-stone-200 rounded bg-stone-50 file:mr-2 file:py-0.5 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-medium file:bg-blue-50 file:text-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Qualification / Degree</label>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      className="w-full px-2 py-1 text-[11px] border border-stone-200 rounded bg-stone-50 file:mr-2 file:py-0.5 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-medium file:bg-blue-50 file:text-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Resume / Experience</label>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      className="w-full px-2 py-1 text-[11px] border border-stone-200 rounded bg-stone-50 file:mr-2 file:py-0.5 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-medium file:bg-blue-50 file:text-blue-700"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded border border-stone-200 text-stone-600 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-blue-600 text-white font-medium hover:bg-blue-700"
                >
                  Save Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Staff Profile Modal */}
      {viewingStaff && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-stone-200 w-full max-w-2xl p-5 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-stone-200 border border-stone-300 overflow-hidden flex items-center justify-center text-stone-600 font-bold shrink-0">
                  {viewingStaff.avatarUrl ? (
                    <img src={viewingStaff.avatarUrl} alt={viewingStaff.name} className="w-full h-full object-cover" />
                  ) : (
                    viewingStaff.name.slice(0, 2).toUpperCase()
                  )}
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-800">{viewingStaff.name}</h3>
                  <p className="text-[11px] text-blue-600 font-semibold">
                    {viewingStaff.empId} • {viewingStaff.role} ({viewingStaff.department})
                  </p>
                </div>
              </div>
              <button onClick={() => setViewingStaff(null)} className="p-1 rounded hover:bg-stone-100 text-stone-500">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-3 space-y-3 text-xs">
              <div className="bg-stone-50 p-3 rounded border border-stone-200">
                <p className="text-[10px] font-semibold text-stone-400 uppercase mb-2">Personal & Identity</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <div><span className="text-stone-400 block text-[10px]">Email</span><span className="font-medium">{viewingStaff.email}</span></div>
                  <div><span className="text-stone-400 block text-[10px]">Phone</span><span className="font-medium">{viewingStaff.phone}</span></div>
                  <div><span className="text-stone-400 block text-[10px]">Gender / DOB</span><span className="font-medium">{viewingStaff.gender || "-"} • {viewingStaff.dob || "-"}</span></div>
                  <div><span className="text-stone-400 block text-[10px]">Aadhaar No.</span><span className="font-medium">{viewingStaff.aadhaar || "-"}</span></div>
                  <div><span className="text-stone-400 block text-[10px]">PAN No.</span><span className="font-medium">{viewingStaff.pan || "-"}</span></div>
                  <div><span className="text-stone-400 block text-[10px]">Address</span><span className="font-medium">{viewingStaff.address || "-"}</span></div>
                </div>
              </div>

              <div className="bg-stone-50 p-3 rounded border border-stone-200">
                <p className="text-[10px] font-semibold text-stone-400 uppercase mb-2">Employment & Qualification</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div><span className="text-stone-400 block text-[10px]">Subject / Area</span><span className="font-medium">{viewingStaff.subjectOrArea}</span></div>
                  <div><span className="text-stone-400 block text-[10px]">Qualification</span><span className="font-medium">{viewingStaff.qualification || "-"}</span></div>
                  <div><span className="text-stone-400 block text-[10px]">Experience</span><span className="font-medium">{viewingStaff.experience ? `${viewingStaff.experience} Yrs` : "-"}</span></div>
                  <div><span className="text-stone-400 block text-[10px]">Joining Date</span><span className="font-medium">{viewingStaff.joiningDate || "-"}</span></div>
                </div>
              </div>

              <div className="bg-stone-50 p-3 rounded border border-stone-200">
                <p className="text-[10px] font-semibold text-stone-400 uppercase mb-2">Salary & Bank Details</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div><span className="text-stone-400 block text-[10px]">Monthly Salary</span><span className="font-bold text-emerald-700">₹ {viewingStaff.salary.toLocaleString("en-IN")}</span></div>
                  <div><span className="text-stone-400 block text-[10px]">Bank Name</span><span className="font-medium">{viewingStaff.bankName || "-"}</span></div>
                  <div><span className="text-stone-400 block text-[10px]">Account No.</span><span className="font-medium">{viewingStaff.accountNo || "-"}</span></div>
                  <div><span className="text-stone-400 block text-[10px]">IFSC Code</span><span className="font-medium">{viewingStaff.ifsc || "-"}</span></div>
                </div>
              </div>

              <div className="flex items-center justify-between px-1">
                <span className="text-stone-500">Emergency Contact: <strong className="text-stone-700">{viewingStaff.emergencyContact || "-"}</strong></span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                    viewingStaff.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {viewingStaff.status}
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-stone-200">
              <button
                type="button"
                onClick={() => setViewingStaff(null)}
                className="px-3 py-1.5 rounded border border-stone-200 text-xs text-stone-600 hover:bg-stone-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
