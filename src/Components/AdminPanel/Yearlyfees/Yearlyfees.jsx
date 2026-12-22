"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Download } from "lucide-react";

import Sidebar from "../Sidebar/Sidebar";
import Navbar from "../Navbar/Navbar";

// Demo data for 2026. months = fee months from admission to December
const students = [
  [1, "Aarav Sharma", "10th", 1500, 7, 10500],
  [2, "Priya Patel", "9th", 1200, 7, 6000],
  [3, "Rohan Gupta", "10th", 1500, 6, 9000],
  [4, "Sneha Joshi", "8th", 1000, 2, 2000],
  [6, "Ananya Singh", "8th", 1000, 1, 0],
].map(([id, name, cls, fee, months, paid]) => {
  const total = fee * months;
  return { id, name, cls, fee, months, total, paid, balance: total - paid };
});

const inr = (n) => `₹${n.toLocaleString("en-IN")}`;
const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#E5A000] focus:outline-none focus:ring-2 focus:ring-[#E5A000]/30";

export default function YearlyFees() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [query, setQuery] = useState("");
  const [cls, setCls] = useState("All");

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

  const visible = students.filter(
    (s) =>
      s.name.toLowerCase().includes(query.trim().toLowerCase()) &&
      (cls === "All" || s.cls === cls)
  );

  const sum = (key) => visible.reduce((t, s) => t + s[key], 0);
  const collected = sum("total") ? Math.round((sum("paid") / sum("total")) * 100) : 0;

  const downloadCSV = () => {
    const rows = [
      ["Student", "Class", "Monthly Fee", "Months", "Total", "Paid", "Balance"],
      ...visible.map((s) => [s.name, s.cls, s.fee, s.months, s.total, s.paid, s.balance]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "yearly-fees-2026.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar onLogout={handleLogout} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <main className="min-h-screen md:ml-64">
        <Navbar onLogout={handleLogout} onMenuClick={() => setMobileOpen(true)} />

        <section className="space-y-6 p-4 sm:p-6 lg:p-8">
          <div className="rounded-2xl bg-[#082B4C] p-6 text-white">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold">Yearly fees 2026</h2>
                <p className="mt-1 text-sm text-blue-100">
                  {inr(sum("paid"))} paid of {inr(sum("total"))} ({collected}%)
                </p>
              </div>
              <button onClick={downloadCSV} disabled={visible.length === 0} className="flex items-center gap-2 rounded-lg bg-[#E5A000] px-4 py-2 text-sm font-bold text-[#082B4C] hover:bg-amber-400 disabled:opacity-50">
                <Download size={18} />
                Download CSV
              </button>
            </div>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-[#E5A000]" style={{ width: `${collected}%` }} />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white">
            <div className="grid gap-3 p-4 sm:grid-cols-[1fr_auto]">
              <div className="relative">
                <Search size={18} className="absolute left-3 top-2.5 text-slate-400" />
                <input className={`${field} pl-10`} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search student name" aria-label="Search student" />
              </div>
              <select className={field} value={cls} onChange={(e) => setCls(e.target.value)} aria-label="Filter by class">
                <option value="All">All classes</option>
                <option>8th</option>
                <option>9th</option>
                <option>10th</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-y bg-slate-50 text-slate-500">
                  <tr>
                    {["Student", "Class", "Monthly fee × months", "Total", "Paid", "Balance"].map((h) => (
                      <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {visible.map((s) => (
                    <tr key={s.id} className="border-b border-slate-100 hover:bg-amber-50">
                      <td className="px-4 py-3 font-semibold text-[#082B4C]">{s.name}</td>
                      <td className="px-4 py-3">{s.cls}</td>
                      <td className="px-4 py-3">{inr(s.fee)} × {s.months}</td>
                      <td className="px-4 py-3">{inr(s.total)}</td>
                      <td className="px-4 py-3 font-semibold text-emerald-700">{inr(s.paid)}</td>
                      <td className={`px-4 py-3 font-semibold ${s.balance ? "text-red-600" : "text-slate-500"}`}>
                        {s.balance ? inr(s.balance) : "Cleared"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {visible.length === 0 && (
              <p className="p-8 text-center text-sm text-slate-500">
                No students found. Change the search or class.
              </p>
            )}
          </div>

          <p className="text-xs text-slate-500">Note: Currently displaying sample data.</p>
        </section>
      </main>
    </div>
  );
}