"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

import Sidebar from "../Sidebar/Sidebar";
import Navbar from "../Navbar/Navbar";

// Demo data (joined = admission month)
const students = [
  [1, "Aarav Sharma", "10th", 1500, "2026-06"],
  [2, "Priya Patel", "9th", 1200, "2026-06"],
  [3, "Rohan Gupta", "10th", 1500, "2026-07"],
  [4, "Sneha Joshi", "8th", 1000, "2026-11"],
  [6, "Ananya Singh", "8th", 1000, "2026-12"],
].map(([id, name, cls, fee, joined]) => ({ id, name, cls, fee, joined }));

// Payment records, key = "month:studentId"
const initialPayments = {
  "2026-12:1": { mode: "Cash", date: "2026-12-05" },
  "2026-12:3": { mode: "UPI", date: "2026-12-08" },
  "2026-12:4": { mode: "UPI", date: "2026-12-10" },
};

const today = () => new Date().toISOString().slice(0, 10);
const inr = (n) => `₹${n.toLocaleString("en-IN")}`;
const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#E5A000] focus:outline-none focus:ring-2 focus:ring-[#E5A000]/30";

export default function RegularFees() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [month, setMonth] = useState(() => today().slice(0, 7));
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [payments, setPayments] = useState(initialPayments);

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

  const due = students
    .filter((s) => s.joined <= month)
    .map((s) => ({ ...s, payment: payments[`${month}:${s.id}`] }));

  const total = (list) => list.reduce((t, s) => t + s.fee, 0);
  const paid = due.filter((s) => s.payment);
  const summary = [
    ["Total due", total(due), "text-[#082B4C]"],
    ["Received in cash", total(paid.filter((s) => s.payment.mode === "Cash")), "text-emerald-700"],
    ["Received by UPI", total(paid.filter((s) => s.payment.mode === "UPI")), "text-emerald-700"],
    ["Pending", total(due) - total(paid), "text-red-600"],
  ];

  const visible = due.filter(
    (s) =>
      s.name.toLowerCase().includes(query.trim().toLowerCase()) &&
      (status === "All" || Boolean(s.payment) === (status === "Paid"))
  );

  const markPaid = (id, mode) =>
    setPayments((p) => ({ ...p, [`${month}:${id}`]: { mode, date: today() } }));

  const undo = (id) =>
    setPayments((p) => {
      const next = { ...p };
      delete next[`${month}:${id}`];
      return next;
    });

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar onLogout={handleLogout} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <main className="min-h-screen md:ml-64">
        <Navbar onLogout={handleLogout} onMenuClick={() => setMobileOpen(true)} />

        <section className="space-y-6 p-4 sm:p-6 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#082B4C] p-6 text-white">
            <div>
              <h2 className="text-2xl font-extrabold">Regular fees</h2>
              <p className="mt-1 text-sm text-blue-100">
                {paid.length} of {due.length} students have paid
              </p>
            </div>
            <label className="text-sm text-blue-100">
              Fee month
              <input type="month" className={`${field} mt-1`} value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {summary.map(([title, value, color]) => (
              <div key={title} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <p className={`text-2xl font-extrabold ${color}`}>{inr(value)}</p>
                <p className="mt-1 text-sm text-slate-500">{title}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white">
            <div className="grid gap-3 p-4 sm:grid-cols-[1fr_auto]">
              <div className="relative">
                <Search size={18} className="absolute left-3 top-2.5 text-slate-400" />
                <input className={`${field} pl-10`} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search student name" aria-label="Search student" />
              </div>
              <select className={field} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by fee status">
                <option value="All">All students</option>
                <option>Paid</option>
                <option>Unpaid</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="border-y bg-slate-50 text-slate-500">
                  <tr>
                    {["Student", "Class", "Fee", "Status", "Payment"].map((h) => (
                      <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {visible.map((s) => (
                    <tr key={s.id} className="border-b border-slate-100 hover:bg-amber-50">
                      <td className="px-4 py-3 font-semibold text-[#082B4C]">{s.name}</td>
                      <td className="px-4 py-3">{s.cls}</td>
                      <td className="px-4 py-3">{inr(s.fee)}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${s.payment ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                          {s.payment ? "Paid" : "Unpaid"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {s.payment ? (
                          <div className="flex items-center gap-3">
                            <span className="text-slate-600">
                              {s.payment.mode}, {s.payment.date.split("-").reverse().join("/")}
                            </span>
                            <button onClick={() => undo(s.id)} className="font-semibold text-slate-500 underline">
                              Undo
                            </button>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <button onClick={() => markPaid(s.id, "Cash")} className="rounded-lg bg-[#082B4C] px-3 py-1.5 text-xs font-bold text-white">
                              Paid in cash
                            </button>
                            <button onClick={() => markPaid(s.id, "UPI")} className="rounded-lg bg-[#E5A000] px-3 py-1.5 text-xs font-bold text-[#082B4C]">
                              Paid by UPI
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {visible.length === 0 && (
              <p className="p-8 text-center text-sm text-slate-500">
                No students found for this month and filter.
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