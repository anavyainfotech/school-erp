"use client";

import { useState, useRef, useEffect } from "react";
import {
  Bus,
  MapPin,
  Users,
  Navigation,
  Plus,
  Search,
  Phone,
  Clock,
  CheckCircle2,
  AlertTriangle,
  X,
  ChevronDown,
  Check,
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

type Vehicle = {
  id: string;
  busNo: string;
  regNo: string;
  capacity: number;
  occupied: number;
  driverName: string;
  driverPhone: string;
  route: string;
  status: "On Route" | "Parked" | "Maintenance";
};

type RouteItem = {
  id: string;
  name: string;
  busNo: string;
  ratePerKm?: number;
  stops: { name: string; distanceKm: number; pickup: string; drop: string; fee: number }[];
};

type Allocation = {
  id: string;
  studentName: string;
  classSec: string;
  route: string;
  stop: string;
  monthlyFee: number;
  status: "Active" | "Pending";
};

const INITIAL_VEHICLES: Vehicle[] = [
  {
    id: "1",
    busNo: "BUS-01",
    regNo: "DL-1PC-4821",
    capacity: 40,
    occupied: 34,
    driverName: "Ramesh Yadav",
    driverPhone: "+91 98111 22334",
    route: "Route 1 - Sector 14",
    status: "On Route",
  },
  {
    id: "2",
    busNo: "BUS-02",
    regNo: "DL-1PC-9012",
    capacity: 40,
    occupied: 38,
    driverName: "Suresh Kumar",
    driverPhone: "+91 98222 33445",
    route: "Route 2 - Model Town",
    status: "On Route",
  },
  {
    id: "3",
    busNo: "VAN-03",
    regNo: "DL-1VC-3310",
    capacity: 18,
    occupied: 12,
    driverName: "Mahesh Singh",
    driverPhone: "+91 98333 44556",
    route: "Route 3 - Civil Lines",
    status: "Parked",
  },
];

const INITIAL_ROUTES: RouteItem[] = [
  {
    id: "r1",
    name: "Route 1 - Sector 14",
    busNo: "BUS-01",
    ratePerKm: 150,
    stops: [
      { name: "Sector 14 Market", distanceKm: 12, pickup: "07:20 AM", drop: "02:30 PM", fee: 1800 },
      { name: "Metro Station Gate 2", distanceKm: 10, pickup: "07:35 AM", drop: "02:15 PM", fee: 1500 },
      { name: "Green Park Chowk", distanceKm: 8, pickup: "07:50 AM", drop: "02:00 PM", fee: 1200 },
    ],
  },
  {
    id: "r2",
    name: "Route 2 - Model Town",
    busNo: "BUS-02",
    ratePerKm: 150,
    stops: [
      { name: "Model Town Phase 1", distanceKm: 13.5, pickup: "07:15 AM", drop: "02:35 PM", fee: 2025 },
      { name: "Azadpur Crossing", distanceKm: 10.5, pickup: "07:30 AM", drop: "02:20 PM", fee: 1575 },
    ],
  },
];

const INITIAL_ALLOCATIONS: Allocation[] = [
  { id: "a1", studentName: "Aarav Sharma", classSec: "Class 10-A", route: "Route 1 - Sector 14", stop: "Sector 14 Market", monthlyFee: 1800, status: "Active" },
  { id: "a2", studentName: "Ananya Gupta", classSec: "Class 8-B", route: "Route 2 - Model Town", stop: "Model Town Phase 1", monthlyFee: 2000, status: "Active" },
  { id: "a3", studentName: "Kabir Verma", classSec: "Class 6-A", route: "Route 1 - Sector 14", stop: "Green Park Chowk", monthlyFee: 1200, status: "Pending" },
];

export default function TransportPage() {
  const [activeTab, setActiveTab] = useState<"vehicles" | "routes" | "allocation" | "tracking">("vehicles");
  const [vehicles, setVehicles] = useState<Vehicle[]>(INITIAL_VEHICLES);
  const [routes, setRoutes] = useState<RouteItem[]>(INITIAL_ROUTES);
  const [allocations] = useState<Allocation[]>(INITIAL_ALLOCATIONS);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddVehicleOpen, setIsAddVehicleOpen] = useState(false);
  const [isAddRouteOpen, setIsAddRouteOpen] = useState(false);

  const [newRoute, setNewRoute] = useState({
    name: "",
    busNo: "BUS-01",
    ratePerKm: 150,
    stops: [{ name: "", distanceKm: 5, pickup: "07:30 AM", drop: "02:15 PM" }],
  });

  const [newVehicle, setNewVehicle] = useState({
    busNo: "",
    regNo: "",
    capacity: "40",
    driverName: "",
    driverPhone: "",
    route: "Route 1 - Sector 14",
  });

  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVehicle.busNo.trim() || !newVehicle.driverName.trim()) return;
    setVehicles((prev) => [
      {
        id: Date.now().toString(),
        busNo: newVehicle.busNo.trim(),
        regNo: newVehicle.regNo.trim() || "DL-1PC-0000",
        capacity: Number(newVehicle.capacity) || 40,
        occupied: 0,
        driverName: newVehicle.driverName.trim(),
        driverPhone: newVehicle.driverPhone.trim() || "+91 98000 00000",
        route: newVehicle.route,
        status: "Parked",
      },
      ...prev,
    ]);
    setIsAddVehicleOpen(false);
    setNewVehicle({ busNo: "", regNo: "", capacity: "40", driverName: "", driverPhone: "", route: "Route 1 - Sector 14" });
  };

  return (
    <div className="flex flex-col gap-3">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
        {[
          { label: "Total Vehicles", value: `${vehicles.length}`, icon: Bus, color: "text-blue-600" },
          { label: "Active Routes", value: `${routes.length}`, icon: MapPin, color: "text-emerald-600" },
          {
            label: "Students Enrolled",
            value: `${vehicles.reduce((s, v) => s + v.occupied, 0)}`,
            icon: Users,
            color: "text-purple-600",
          },
          {
            label: "Buses On Route",
            value: `${vehicles.filter((v) => v.status === "On Route").length}`,
            icon: Navigation,
            color: "text-amber-600",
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

      {/* Controls & Tabs Bar */}
      <div className="bg-stone-100 p-3 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "vehicles", label: "Vehicles & Drivers", icon: Bus },
              { id: "routes", label: "Routes & Stops", icon: MapPin },
              { id: "allocation", label: "Student Allocation", icon: Users },
              { id: "tracking", label: "Live Tracking", icon: Navigation },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border transition ${
                  activeTab === tab.id
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-stone-700 border-stone-200 hover:bg-stone-50"
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search bus, route, student..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300 w-48"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsAddRouteOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-stone-200 text-stone-700 rounded hover:bg-stone-50 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Route
          </button>
          <button
            type="button"
            onClick={() => setIsAddVehicleOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Vehicle
          </button>
        </div>
      </div>

      {/* Tab 1: Vehicles & Drivers */}
      {activeTab === "vehicles" && (
        <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                  <th className="py-2.5 px-3">Bus / Reg No</th>
                  <th className="py-2.5 px-3">Driver</th>
                  <th className="py-2.5 px-3">Assigned Route</th>
                  <th className="py-2.5 px-3">Occupancy</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {vehicles
                  .filter(
                    (v) =>
                      v.busNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      v.driverName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      v.route.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((v) => (
                    <tr key={v.id} className="hover:bg-stone-50/70 transition">
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-stone-800">{v.busNo}</div>
                        <div className="text-[11px] text-stone-400">{v.regNo}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-stone-700">{v.driverName}</div>
                        <div className="text-[11px] text-stone-400 inline-flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {v.driverPhone}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-stone-700">{v.route}</td>
                      <td className="py-2.5 px-3">
                        <span className="font-medium text-stone-800">
                          {v.occupied}/{v.capacity}
                        </span>{" "}
                        <span className="text-stone-400">seats</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                            v.status === "On Route"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : v.status === "Parked"
                              ? "bg-stone-100 text-stone-700 border-stone-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          {v.status}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Routes & Stops */}
      {activeTab === "routes" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {routes.map((r) => (
            <div key={r.id} className="bg-white rounded-xl border border-stone-200 p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                <div>
                  <h3 className="text-sm font-semibold text-stone-800">{r.name}</h3>
                  <p className="text-[11px] text-stone-500">Assigned: {r.busNo}</p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[11px] bg-blue-50 text-blue-700 border border-blue-200 font-medium">
                  {r.stops.length} Stops
                </span>
              </div>
              <div className="flex flex-col gap-2 text-xs">
                {r.stops.map((s, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-stone-50 p-2 rounded-lg border border-stone-100">
                    <div>
                      <div className="font-medium text-stone-800">{s.name}</div>
                      <div className="text-[11px] text-stone-400 inline-flex items-center gap-2">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {s.pickup} / {s.drop}
                        </span>
                        <span>• {s.distanceKm} km</span>
                      </div>
                    </div>
                    <span className="font-semibold text-stone-800">₹{s.fee}/mo</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Student Allocation */}
      {activeTab === "allocation" && (
        <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                  <th className="py-2.5 px-3">Student</th>
                  <th className="py-2.5 px-3">Route</th>
                  <th className="py-2.5 px-3">Stop</th>
                  <th className="py-2.5 px-3">Monthly Fee</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {allocations.map((a) => (
                  <tr key={a.id} className="hover:bg-stone-50/70 transition">
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-stone-800">{a.studentName}</div>
                      <div className="text-[11px] text-stone-400">{a.classSec}</div>
                    </td>
                    <td className="py-2.5 px-3 text-stone-700">{a.route}</td>
                    <td className="py-2.5 px-3 text-stone-700">{a.stop}</td>
                    <td className="py-2.5 px-3 font-semibold text-stone-800">₹{a.monthlyFee}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                          a.status === "Active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Live Tracking */}
      {activeTab === "tracking" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <div className="lg:col-span-2 bg-stone-100 rounded-xl border border-stone-200 p-6 flex flex-col items-center justify-center min-h-[280px] text-center gap-2">
            <Navigation className="w-8 h-8 text-blue-600" />
            <h3 className="text-sm font-semibold text-stone-800">Live GPS Map View</h3>
            <p className="text-xs text-stone-500 max-w-md">
              Connect your GPS hardware (Traccar / Fleetx) or Driver App webhook to display real-time bus coordinates on Google Maps / Leaflet.
            </p>
          </div>
          <div className="bg-white rounded-xl border border-stone-200 p-4 flex flex-col gap-2.5">
            <h3 className="text-xs font-semibold text-stone-700 uppercase tracking-wider">
              Active Fleet Feed
            </h3>
            {vehicles.map((v) => (
              <div key={v.id} className="p-2.5 rounded-lg bg-stone-50 border border-stone-100 text-xs flex items-center justify-between">
                <div>
                  <div className="font-medium text-stone-800">{v.busNo} • {v.route}</div>
                  <div className="text-[11px] text-stone-400">Driver: {v.driverName}</div>
                </div>
                {v.status === "On Route" ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Route Modal (Distance-based Auto Fee) */}
      {isAddRouteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl border border-stone-200 shadow-xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200 bg-stone-50">
              <div>
                <h2 className="text-sm font-semibold text-stone-800">Create Transport Route</h2>
                <p className="text-[11px] text-stone-500">
                  Monthly fee auto-calculates from distance (km × ₹/km)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddRouteOpen(false)}
                className="p-1 rounded hover:bg-stone-200 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newRoute.name.trim()) return;
                const validStops = newRoute.stops
                  .filter((s) => s.name.trim())
                  .map((s) => ({
                    name: s.name.trim(),
                    distanceKm: s.distanceKm,
                    pickup: s.pickup,
                    drop: s.drop,
                    fee: Math.round(s.distanceKm * newRoute.ratePerKm),
                  }));
                if (validStops.length === 0) return;
                setRoutes((prev) => [
                  {
                    id: `r-${Date.now()}`,
                    name: newRoute.name.trim(),
                    busNo: newRoute.busNo,
                    ratePerKm: newRoute.ratePerKm,
                    stops: validStops,
                  },
                  ...prev,
                ]);
                setIsAddRouteOpen(false);
                setNewRoute({
                  name: "",
                  busNo: "BUS-01",
                  ratePerKm: 150,
                  stops: [{ name: "", distanceKm: 5, pickup: "07:30 AM", drop: "02:15 PM" }],
                });
                setActiveTab("routes");
              }}
              className="p-4 flex flex-col gap-3 text-xs max-h-[80vh] overflow-y-auto"
            >
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-1">
                  <label className="block text-stone-600 font-medium mb-1">Route Name</label>
                  <input
                    type="text"
                    required
                    value={newRoute.name}
                    onChange={(e) => setNewRoute({ ...newRoute, name: e.target.value })}
                    placeholder="Route 4 - Rohini"
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Assign Bus</label>
                  <CustomSelect
                    value={newRoute.busNo}
                    onChange={(val) => setNewRoute({ ...newRoute, busNo: val })}
                    options={vehicles.map((v) => ({ label: v.busNo, value: v.busNo }))}
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Rate (₹ / km)</label>
                  <input
                    type="number"
                    min={10}
                    value={newRoute.ratePerKm}
                    onChange={(e) =>
                      setNewRoute({ ...newRoute, ratePerKm: Number(e.target.value) || 0 })
                    }
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-stone-700">Stops & Distance</span>
                  <button
                    type="button"
                    onClick={() =>
                      setNewRoute({
                        ...newRoute,
                        stops: [
                          ...newRoute.stops,
                          { name: "", distanceKm: 5, pickup: "07:45 AM", drop: "02:00 PM" },
                        ],
                      })
                    }
                    className="text-blue-600 hover:underline font-medium"
                  >
                    + Add Stop
                  </button>
                </div>
                {newRoute.stops.map((st, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 gap-2 items-center bg-stone-50 p-2 rounded-lg border border-stone-200"
                  >
                    <input
                      type="text"
                      required
                      placeholder="Stop name"
                      value={st.name}
                      onChange={(e) => {
                        const updated = [...newRoute.stops];
                        updated[idx] = { ...updated[idx], name: e.target.value };
                        setNewRoute({ ...newRoute, stops: updated });
                      }}
                      className="col-span-5 px-2 py-1 border border-stone-200 rounded bg-white"
                    />
                    <input
                      type="number"
                      min={1}
                      step="0.5"
                      placeholder="km"
                      value={st.distanceKm}
                      onChange={(e) => {
                        const updated = [...newRoute.stops];
                        updated[idx] = { ...updated[idx], distanceKm: Number(e.target.value) || 0 };
                        setNewRoute({ ...newRoute, stops: updated });
                      }}
                      className="col-span-2 px-2 py-1 border border-stone-200 rounded bg-white"
                    />
                    <input
                      type="text"
                      value={st.pickup}
                      onChange={(e) => {
                        const updated = [...newRoute.stops];
                        updated[idx] = { ...updated[idx], pickup: e.target.value };
                        setNewRoute({ ...newRoute, stops: updated });
                      }}
                      className="col-span-2 px-2 py-1 border border-stone-200 rounded bg-white"
                    />
                    <div className="col-span-3 text-right font-semibold text-emerald-700">
                      ₹{Math.round(st.distanceKm * newRoute.ratePerKm)}/mo
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsAddRouteOpen(false)}
                  className="px-3 py-1.5 rounded border border-stone-200 text-stone-700 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 font-medium"
                >
                  Save Route
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Vehicle Modal */}
      {isAddVehicleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl border border-stone-200 shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200 bg-stone-50">
              <h2 className="text-sm font-semibold text-stone-800">Add Vehicle</h2>
              <button
                type="button"
                onClick={() => setIsAddVehicleOpen(false)}
                className="p-1 rounded hover:bg-stone-200 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddVehicle} className="p-4 flex flex-col gap-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Bus No.</label>
                  <input
                    type="text"
                    required
                    value={newVehicle.busNo}
                    onChange={(e) => setNewVehicle({ ...newVehicle, busNo: e.target.value })}
                    placeholder="BUS-04"
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Registration No.</label>
                  <input
                    type="text"
                    value={newVehicle.regNo}
                    onChange={(e) => setNewVehicle({ ...newVehicle, regNo: e.target.value })}
                    placeholder="DL-1PC-1234"
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Driver Name</label>
                  <input
                    type="text"
                    required
                    value={newVehicle.driverName}
                    onChange={(e) => setNewVehicle({ ...newVehicle, driverName: e.target.value })}
                    placeholder="Driver name"
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-medium mb-1">Driver Phone</label>
                  <input
                    type="text"
                    value={newVehicle.driverPhone}
                    onChange={(e) => setNewVehicle({ ...newVehicle, driverPhone: e.target.value })}
                    placeholder="+91 98..."
                    className="w-full px-2.5 py-1.5 border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-stone-300"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsAddVehicleOpen(false)}
                  className="px-3 py-1.5 rounded border border-stone-200 text-stone-700 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 font-medium"
                >
                  Save Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
