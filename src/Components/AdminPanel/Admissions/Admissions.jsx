"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Download } from "lucide-react";

import Sidebar from "../Sidebar/Sidebar";
import Navbar from "../Navbar/Navbar";

// Demo data
const admissions = [
  ["SP-006", "2026-12-10", "Ananya Singh", "Vikram Singh", "8th", "9800000006", 1000],
  ["SP-005", "2026-12-02", "Arjun Verma", "Sanjay Verma", "9th", "9800000005", 1200],
  ["SP-004", "2026-11-18", "Sneha Joshi", "Mahesh Joshi", "8th", "9800000004", 1000],
  ["SP-003", "2026-07-05", "Rohan Gupta", "Anil Gupta", "10th", "9800000003", 1500],
  ["SP-002", "2026-06-15", "Priya Patel", "Nilesh Patel", "9th", "9800000002", 1200],
  ["SP-001", "2026-06-12", "Aarav Sharma", "Rajesh Sharma", "10th", "9800000001", 1500],
].map(([no, date, name, father, cls, phone, fee]) => ({ no, date, name, father, cls, phone, fee }));

const inr = (n) => `₹${n.toLocaleString("en-IN")}`;
const showDate = (d) =>
  new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#E5A000] focus:outline-none focus:ring-2 focus:ring-[#E5A000]/30";

export default function Admissions() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [query, setQuery] = useState("");
  const [cls, setCls] = useState("All");
  const [month, setMonth] = useState("");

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
  const visible = admissions.filter(
    (a) =>
      [a.no, a.name, a.father, a.phone].some((v) => v.toLowerCase().includes(q)) &&
      (cls === "All" || a.cls === cls) &&
      a.date.startsWith(month)
  );

  const downloadCSV = () => {
    const rows = [
      ["Admission No", "Date", "Student", "Father", "Class", "Mobile", "Monthly Fee"],
      ...visible.map((a) => [a.no, a.date, a.name, a.father, a.cls, a.phone, a.fee]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "admissions.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar onLogout={handleLogout} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <main className="min-h-screen md:ml-64">
        <Navbar onLogout={handleLogout} onMenuClick={() => setMobileOpen(true)} />

        <section className="space-y-6 p-4 sm:p-6 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#082B4C] p-6 text-white">
            <div>
              <h2 className="text-2xl font-extrabold">Admissions list</h2>
              <p className="mt-1 text-sm text-blue-100">
                Showing {visible.length} of {admissions.length} admissions
              </p>
            </div>
            <button
              onClick={downloadCSV}
              disabled={visible.length === 0}
              className="flex items-center gap-2 rounded-lg bg-[#E5A000] px-4 py-2 text-sm font-bold text-[#082B4C] hover:bg-amber-400 disabled:opacity-50"
            >
              <Download size={18} />
              Download CSV
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white">
            <div className="grid gap-3 p-4 sm:grid-cols-[1fr_auto_auto]">
              <div className="relative">
                <Search size={18} className="absolute left-3 top-2.5 text-slate-400" />
                <input className={`${field} pl-10`} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, father, mobile or admission no." aria-label="Search admissions" />
              </div>
              <select className={field} value={cls} onChange={(e) => setCls(e.target.value)} aria-label="Filter by class">
                <option value="All">All classes</option>
                <option>8th</option>
                <option>9th</option>
                <option>10th</option>
              </select>
              <input type="month" className={field} value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Filter by admission month" />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-y bg-slate-50 text-slate-500">
                  <tr>
                    {["Admission no.", "Date", "Student", "Father’s name", "Class", "Mobile", "Monthly fee"].map((h) => (
                      <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {visible.map((a) => (
                    <tr key={a.no} className="border-b border-slate-100 hover:bg-amber-50">
                      <td className="px-4 py-3 font-bold text-[#9A6500]">{a.no}</td>
                      <td className="whitespace-nowrap px-4 py-3">{showDate(a.date)}</td>
                      <td className="px-4 py-3 font-semibold text-[#082B4C]">{a.name}</td>
                      <td className="px-4 py-3">{a.father}</td>
                      <td className="px-4 py-3">{a.cls}</td>
                      <td className="px-4 py-3">{a.phone}</td>
                      <td className="px-4 py-3">{inr(a.fee)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {visible.length === 0 && (
              <p className="p-8 text-center text-sm text-slate-500">
                No admissions found. Change the search or filters.
              </p>
            )}
          </div>

          <p className="text-xs text-slate-500">Note: Currently displaying sample data.</p>
        </section>
      </main>
    </div>
  );
}