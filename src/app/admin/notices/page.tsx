"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import {
  Search,
  Megaphone,
  Pin,
  Send,
  Clock,
  ChevronDown,
  Check,
  Plus,
  Trash2,
  Eye,
  X,
  Users,
  Calendar,
} from "lucide-react";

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

type NoticeAudience = "All" | "Students & Parents" | "Staff" | "Class 10";
type NoticeCategory = "Academic" | "Exam" | "Holiday" | "Fee" | "General";

type Notice = {
  id: string;
  title: string;
  message: string;
  audience: NoticeAudience;
  category: NoticeCategory;
  pinned: boolean;
  status: "Published" | "Draft";
  channels: ("App" | "WhatsApp" | "Email")[];
  publishedAt: string;
  author: string;
};

const INITIAL_NOTICES: Notice[] = [
  {
    id: "1",
    title: "Winter Vacation & School Reopening Schedule",
    message:
      "School will remain closed for Winter Break from 25th December 2026 to 4th January 2027. Classes will resume normally on 5th January 2027 at 8:30 AM.",
    audience: "All",
    category: "Holiday",
    pinned: true,
    status: "Published",
    channels: ["App", "WhatsApp", "Email"],
    publishedAt: "2026-12-04",
    author: "Principal Office",
  },
  {
    id: "2",
    title: "Pre-Board Examination Datesheet Released",
    message:
      "Pre-Board exams for Class 10 and Class 12 will commence from 15th December 2026. Students are requested to collect their admit cards from the exam cell.",
    audience: "Class 10",
    category: "Exam",
    pinned: true,
    status: "Published",
    channels: ["App", "WhatsApp"],
    publishedAt: "2026-12-03",
    author: "Exam Cell",
  },
  {
    id: "3",
    title: "Q3 Tuition Fee Last Date Reminder",
    message:
      "Parents are kindly reminded that the last date for Q3 tuition fee submission without late fine is 10th December 2026.",
    audience: "Students & Parents",
    category: "Fee",
    pinned: false,
    status: "Published",
    channels: ["App", "WhatsApp", "Email"],
    publishedAt: "2026-12-02",
    author: "Accounts Dept",
  },
  {
    id: "4",
    title: "Monthly Staff Review & PTM Preparation Meeting",
    message:
      "All teaching staff are requested to attend the PTM preparation meeting in the conference hall on Saturday at 1:30 PM.",
    audience: "Staff",
    category: "Academic",
    pinned: false,
    status: "Published",
    channels: ["App", "Email"],
    publishedAt: "2026-12-01",
    author: "Admin Office",
  },
];

const CATEGORY_BADGE: Record<NoticeCategory, string> = {
  Academic: "bg-blue-50 text-blue-700 border-blue-200",
  Exam: "bg-purple-50 text-purple-700 border-purple-200",
  Holiday: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Fee: "bg-amber-50 text-amber-700 border-amber-200",
  General: "bg-stone-100 text-stone-700 border-stone-200",
};

export default function NoticesPage() {
  const [notices, setNotices] = useState<Notice[]>(INITIAL_NOTICES);
  const [searchQuery, setSearchQuery] = useState("");
  const [audienceFilter, setAudienceFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewNotice, setViewNotice] = useState<Notice | null>(null);

  const [form, setForm] = useState({
    title: "",
    message: "",
    audience: "All" as NoticeAudience,
    category: "General" as NoticeCategory,
    pinned: false,
    status: "Published" as "Published" | "Draft",
    channels: ["App"] as ("App" | "WhatsApp" | "Email")[],
  });

  const filteredNotices = useMemo(() => {
    return notices
      .filter((n) => {
        const matchesSearch =
          n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.author.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesAudience = audienceFilter === "All" || n.audience === audienceFilter;
        const matchesCategory = categoryFilter === "All" || n.category === categoryFilter;
        return matchesSearch && matchesAudience && matchesCategory;
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [notices, searchQuery, audienceFilter, categoryFilter]);

  const togglePin = (id: string) => {
    setNotices((prev) => prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)));
  };

  const deleteNotice = (id: string) => {
    setNotices((prev) => prev.filter((n) => n.id !== id));
  };

  const toggleChannel = (ch: "App" | "WhatsApp" | "Email") => {
    setForm((prev) => ({
      ...prev,
      channels: prev.channels.includes(ch)
        ? prev.channels.filter((c) => c !== ch)
        : [...prev.channels, ch],
    }));
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) return;
    const newNotice: Notice = {
      id: Date.now().toString(),
      title: form.title.trim(),
      message: form.message.trim(),
      audience: form.audience,
      category: form.category,
      pinned: form.pinned,
      status: form.status,
      channels: form.channels.length > 0 ? form.channels : ["App"],
      publishedAt: "2026-12-04",
      author: "Admin Office",
    };
    setNotices((prev) => [newNotice, ...prev]);
    setIsModalOpen(false);
    setForm({
      title: "",
      message: "",
      audience: "All",
      category: "General",
      pinned: false,
      status: "Published",
      channels: ["App"],
    });
  };

  return (
    <div className="flex flex-col gap-3">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
        {[
          {
            label: "Total Notices",
            value: `${notices.length}`,
            icon: Megaphone,
            color: "text-blue-600",
          },
          {
            label: "Pinned Notices",
            value: `${notices.filter((n) => n.pinned).length}`,
            icon: Pin,
            color: "text-amber-600",
          },
          {
            label: "Published",
            value: `${notices.filter((n) => n.status === "Published").length}`,
            icon: Send,
            color: "text-emerald-600",
          },
          {
            label: "Drafts",
            value: `${notices.filter((n) => n.status === "Draft").length}`,
            icon: Clock,
            color: "text-purple-600",
          },
        ].map((stat, idx) => (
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

      {/* Controls Bar */}
      <div className="bg-stone-100 p-3 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notices..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300 w-52"
            />
          </div>
          <CustomSelect
            value={audienceFilter}
            onChange={setAudienceFilter}
            options={[
              { label: "All Audiences", value: "All" },
              { label: "Students & Parents", value: "Students & Parents" },
              { label: "Staff", value: "Staff" },
              { label: "Class 10", value: "Class 10" },
            ]}
          />
          <CustomSelect
            value={categoryFilter}
            onChange={setCategoryFilter}
            options={[
              { label: "All Categories", value: "All" },
              { label: "Academic", value: "Academic" },
              { label: "Exam", value: "Exam" },
              { label: "Holiday", value: "Holiday" },
              { label: "Fee", value: "Fee" },
              { label: "General", value: "General" },
            ]}
          />
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          Publish Notice
        </button>
      </div>

      {/* Notices List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredNotices.length === 0 ? (
          <div className="col-span-full bg-white rounded-xl border border-stone-200 p-8 text-center text-xs text-stone-400">
            No notices found matching your filters.
          </div>
        ) : (
          filteredNotices.map((notice) => (
            <div
              key={notice.id}
              className={`bg-white rounded-xl border p-4 flex flex-col justify-between gap-3 transition ${
                notice.pinned ? "border-blue-200 bg-blue-50/20" : "border-stone-200"
              }`}
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${CATEGORY_BADGE[notice.category]}`}
                    >
                      {notice.category}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-stone-100 text-stone-600 border border-stone-200">
                      <Users className="w-3 h-3" />
                      {notice.audience}
                    </span>
                    {notice.pinned && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-amber-50 text-amber-700 border border-amber-200">
                        <Pin className="w-3 h-3" />
                        Pinned
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => togglePin(notice.id)}
                      data-tooltip={notice.pinned ? "Unpin" : "Pin"}
                      className={`p-1 rounded border transition ${
                        notice.pinned
                          ? "border-amber-200 bg-amber-50 text-amber-700"
                          : "border-stone-200 text-stone-500 hover:bg-stone-100"
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewNotice(notice)}
                      data-tooltip="View Notice"
                      className="p-1 rounded border border-stone-200 text-stone-500 hover:bg-stone-100 transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteNotice(notice.id)}
                      data-tooltip="Delete Notice"
                      className="p-1 rounded border border-stone-200 text-rose-500 hover:bg-rose-50 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-sm font-semibold text-stone-800">{notice.title}</h3>
                <p className="text-xs text-stone-600 line-clamp-2">{notice.message}</p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-[11px] text-stone-400">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {notice.publishedAt}
                  </span>
                  <span>• {notice.author}</span>
                </div>
                <div className="flex items-center gap-1">
                  {notice.channels.map((ch) => (
                    <span
                      key={ch}
                      className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-600 text-[10px] font-medium"
                    >
                      {ch}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Publish Notice Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl border border-stone-200 shadow-xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200 bg-stone-50">
              <h2 className="text-sm font-semibold text-stone-800">Publish New Notice</h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded hover:bg-stone-200 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handlePublish} className="p-4 flex flex-col gap-3 text-xs">
              <div>
                <label className="block text-stone-600 font-medium mb-1">Notice Title</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Annual Sports Day Schedule"
                  className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Audience</label>
                  <CustomSelect
                    value={form.audience}
                    onChange={(val) => setForm({ ...form, audience: val as NoticeAudience })}
                    options={[
                      { label: "All", value: "All" },
                      { label: "Students & Parents", value: "Students & Parents" },
                      { label: "Staff", value: "Staff" },
                      { label: "Class 10", value: "Class 10" },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Category</label>
                  <CustomSelect
                    value={form.category}
                    onChange={(val) => setForm({ ...form, category: val as NoticeCategory })}
                    options={[
                      { label: "Academic", value: "Academic" },
                      { label: "Exam", value: "Exam" },
                      { label: "Holiday", value: "Holiday" },
                      { label: "Fee", value: "Fee" },
                      { label: "General", value: "General" },
                    ]}
                  />
                </div>
              </div>
              <div>
                <label className="block text-stone-600 font-medium mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Write the notice details..."
                  className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-stone-600 font-medium">Channels:</span>
                  {(["App", "WhatsApp", "Email"] as const).map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => toggleChannel(ch)}
                      className={`px-2 py-1 rounded border text-[11px] font-medium transition ${
                        form.channels.includes(ch)
                          ? "bg-blue-50 border-blue-200 text-blue-700"
                          : "bg-white border-stone-200 text-stone-500"
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-1.5 text-stone-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.pinned}
                    onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
                    className="rounded border-stone-300"
                  />
                  Pin to top
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded border border-stone-200 text-stone-700 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 font-medium"
                >
                  Publish Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Notice Modal */}
      {viewNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl border border-stone-200 shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200 bg-stone-50">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${CATEGORY_BADGE[viewNotice.category]}`}
              >
                {viewNotice.category}
              </span>
              <button
                type="button"
                onClick={() => setViewNotice(null)}
                className="p-1 rounded hover:bg-stone-200 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex flex-col gap-3 text-xs">
              <h2 className="text-base font-semibold text-stone-800">{viewNotice.title}</h2>
              <p className="text-stone-600 leading-relaxed whitespace-pre-line">{viewNotice.message}</p>
              <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-400">
                <span>Audience: {viewNotice.audience}</span>
                <span>{viewNotice.publishedAt} • {viewNotice.author}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
