"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Plus, X } from "lucide-react";

import Sidebar from "../Sidebar/Sidebar";
import Navbar from "../Navbar/Navbar";

// Demo data
const initialStudents = [
  [1, "Aarav Sharma", "10th", "9800000001", 1500, true, true],
  [2, "Priya Patel", "9th", "9800000002", 1200, false, true],
  [3, "Rohan Gupta", "10th", "9800000003", 1500, true, true],
  [4, "Sneha Joshi", "8th", "9800000004", 1000, true, true],
  [5, "Arjun Verma", "9th", "9800000005", 1200, false, false],
  [6, "Ananya Singh", "8th", "9800000006", 1000, false, true],
].map(([id, name, cls, phone, fee, paid, active]) => ({ id, name, cls, phone, fee, paid, active }));

const classes = ["8th", "9th", "10th"];
const emptyForm = { name: "", cls: "8th", phone: "", fee: "" };
const inr = (n) => `₹${n.toLocaleString("en-IN")}`;
const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#E5A000] focus:outline-none focus:ring-2 focus:ring-[#E5A000]/30";

export default function Students() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [students, setStudents] = useState(initialStudents);
  const [query, setQuery] = useState("");
  const [cls, setCls] = useState("All");
  const [status, setStatus] = useState("Active");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
      router.replace("/adminlogin");
    } else {
      setAuthChecked(true);
    }
  }, [router]);

  const handleLogout = () => {
    sessionStorage.removeItem("scholarpoint_admin");
    router.replace("/adminlogin");
  };

  if (!authChecked) return null;

  const q = query.trim().toLowerCase();
  const visible = students.filter(
    (s) =>
      (s.name.toLowerCase().includes(q) || s.phone.includes(q)) &&
      (cls === "All" || s.cls === cls) &&
      (status === "All" || s.active === (status === "Active"))
  );

  const activeCount = students.filter((s) => s.active).length;
  const unpaid = students.filter((s) => s.active && !s.paid);
  const unpaidTotal = unpaid.reduce((t, s) => t + s.fee, 0);

  const toggle = (id, key) =>
    setStudents((list) => list.map((s) => (s.id === id ? { ...s, [key]: !s[key] } : s)));

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addStudent = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setStudents((list) => [
      { ...form, id: Date.now(), name: form.name.trim(), fee: Number(form.fee), paid: false, active: true },
      ...list,
    ]);
    setForm(emptyForm);
    setShowForm(false);
    setQuery("");
    setCls("All");
    setStatus("Active");
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar onLogout={handleLogout} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <main className="min-h-screen md:ml-64">
        <Navbar onLogout={handleLogout} onMenuClick={() => setMobileOpen(true)} />

        <section className="space-y-6 p-4 sm:p-6 lg:p-8">
          {/* Banner */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#082B4C] p-6 text-white">
            <div>
              <h2 className="text-2xl font-extrabold">Students</h2>
              <p className="mt-1 text-sm text-blue-100">
                {activeCount} active, {students.length - activeCount} left. {unpaid.length} fees pending ({inr(unpaidTotal)}).
              </p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 rounded-lg bg-[#E5A000] px-4 py-2 text-sm font-bold text-[#082B4C] hover:bg-amber-400"
            >
              {showForm ? <X size={18} /> : <Plus size={18} />}
              {showForm ? "Close form" : "Add student"}
            </button>
          </div>

          {/* Add form */}
          {showForm && (
            <form onSubmit={addStudent} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 xl:grid-cols-5">
              <input className={field} name="name" value={form.name} onChange={update} placeholder="Student name" aria-label="Student name" required />
              <select className={field} name="cls" value={form.cls} onChange={update} aria-label="Class">
                {classes.map((c) => <option key={c}>{c}</option>)}
              </select>
              <input className={field} name="phone" type="tel" value={form.phone} onChange={update} placeholder="10-digit mobile number" aria-label="Mobile number" pattern="[0-9]{10}" required />
              <input className={field} name="fee" type="number" min="1" value={form.fee} onChange={update} placeholder="Monthly fee (₹)" aria-label="Monthly fee" required />
              <button className="rounded-lg bg-[#082B4C] px-4 py-2 text-sm font-bold text-white">Save student</button>
            </form>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white">
            {/* Filters */}
            <div className="grid gap-3 p-4 sm:grid-cols-[1fr_auto_auto]">
              <div className="relative">
                <Search size={18} className="absolute left-3 top-2.5 text-slate-400" />
                <input className={`${field} pl-10`} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or mobile number" aria-label="Search students" />
              </div>
              <select className={field} value={cls} onChange={(e) => setCls(e.target.value)} aria-label="Filter by class">
                <option value="All">All classes</option>
                {classes.map((c) => <option key={c}>{c}</option>)}
              </select>
              <select className={field} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
                <option value="Active">Active</option>
                <option value="Left">Left</option>
                <option value="All">All students</option>
              </select>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-y bg-slate-50 text-slate-500">
                  <tr>
                    {["Student", "Class", "Mobile", "Monthly fee", "Fee status", "Action"].map((h) => (
                      <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((s) => (
                    <tr key={s.id} className="border-b border-slate-100 hover:bg-amber-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFF4D6] font-bold text-[#9A6500]">
                            {s.name[0].toUpperCase()}
                          </span>
                          <span className="font-semibold text-[#082B4C]">{s.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">{s.cls}</td>
                      <td className="px-4 py-3 tabular-nums">{s.phone}</td>
                      <td className="px-4 py-3 tabular-nums">{inr(s.fee)}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggle(s.id, "paid")}
                          title="Click to change fee status"
                          className={`rounded-full px-3 py-1 text-xs font-bold ${s.paid ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}
                        >
                          {s.paid ? "Paid" : "Unpaid"}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => toggle(s.id, "active")} className="text-sm font-semibold text-slate-600 underline hover:text-[#082B4C]">
                          {s.active ? "Mark as left" : "Rejoin"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {visible.length === 0 && (
              <p className="p-8 text-center text-sm text-slate-500">
                No students found. Change the search or filters.
              </p>
            )}
          </div>

          <p className="text-xs text-slate-500">
            Sample data: changes are lost when the page is refreshed.
          </p>
        </section>
      </main>
    </div>
  );
}