"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ResponsiveContainer, BarChart, Bar, Cell, XAxis, YAxis, Tooltip } from "recharts";
import { Download } from "lucide-react";

import Sidebar from "../Sidebar/Sidebar";
import Navbar from "../Navbar/Navbar";

// Demo data (same as dashboard)
const data = [
  ["January", 25000, 18000, 5000], ["February", 22000, 20000, 4000],
  ["March", 28000, 15000, 6000], ["April", 20000, 22000, 3500],
  ["May", 24000, 19000, 4500], ["June", 26000, 21000, 5000],
  ["July", 23000, 24000, 4000], ["August", 27000, 18000, 5500],
  ["September", 21000, 23000, 3000], ["October", 25000, 20000, 4500],
  ["November", 22000, 25000, 4000], ["December", 30000, 25000, 5000],
].map(([month, cash, upi, unpaid]) => ({
  month,
  short: month.slice(0, 3),
  cash,
  upi,
  unpaid,
  paid: cash + upi,
  total: cash + upi + unpaid,
}));

const inr = (n) => `₹${n.toLocaleString("en-IN")}`;
const percent = (m) => Math.round((m.paid / m.total) * 100);

export default function MonthlyFees() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [selected, setSelected] = useState(11);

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

  const current = data[selected];
  const sum = (key) => data.reduce((t, m) => t + m[key], 0);

  const downloadCSV = () => {
    const rows = [
      ["Month", "Cash", "UPI", "Total Paid", "Unpaid"],
      ...data.map((m) => [m.month, m.cash, m.upi, m.paid, m.unpaid]),
      ["Total", sum("cash"), sum("upi"), sum("paid"), sum("unpaid")],
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "monthly-fees.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const details = [
    ["Cash", current.cash, "text-[#082B4C]"],
    ["UPI", current.upi, "text-[#9A6500]"],
    ["Total paid", current.paid, "text-emerald-700"],
    ["Unpaid", current.unpaid, "text-red-600"],
  ];

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar onLogout={handleLogout} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <main className="min-h-screen md:ml-64">
        <Navbar onLogout={handleLogout} onMenuClick={() => setMobileOpen(true)} />

        <section className="space-y-6 p-4 sm:p-6 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#082B4C] p-6 text-white">
            <div>
              <h2 className="text-2xl font-extrabold">Monthly fees</h2>
              <p className="mt-1 text-sm text-blue-100">
                {inr(sum("paid"))} collected, {inr(sum("unpaid"))} unpaid this year
              </p>
            </div>
            <button onClick={downloadCSV} className="flex items-center gap-2 rounded-lg bg-[#E5A000] px-4 py-2 text-sm font-bold text-[#082B4C] hover:bg-amber-400">
              <Download size={18} />
              Download CSV
            </button>
          </div>

          {/* Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-lg font-bold text-[#082B4C]">Paid fees by month</h3>
            <p className="mb-4 mt-1 text-sm text-slate-500">Click a bar or a table row to see that month</p>
            <div className="h-64">
              <ResponsiveContainer>
                <BarChart data={data}>
                  <XAxis dataKey="short" tickLine={false} fontSize={12} />
                  <YAxis tickFormatter={(n) => `₹${n / 1000}k`} tickLine={false} axisLine={false} fontSize={12} width={45} />
                  <Tooltip formatter={(v) => [inr(v), "Paid"]} />
                  <Bar dataKey="paid" radius={[6, 6, 0, 0]} cursor="pointer" onClick={(_, i) => setSelected(i)}>
                    {data.map((m, i) => (
                      <Cell key={m.month} fill={i === selected ? "#E5A000" : "#082B4C"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Selected month */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5" aria-live="polite">
            <h3 className="text-lg font-bold text-[#082B4C]">
              {current.month}: {percent(current)}% collected
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {details.map(([title, value, color]) => (
                <div key={title}>
                  <p className={`text-2xl font-extrabold ${color}`}>{inr(value)}</p>
                  <p className="text-sm text-slate-500">{title}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[640px] text-sm tabular-nums">
              <thead className="border-b bg-slate-50 text-slate-500">
                <tr>
                  {["Month", "Cash", "UPI", "Total paid", "Unpaid", "Collected"].map((h) => (
                    <th key={h} className="px-4 py-3 text-right font-semibold first:text-left">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((m, i) => (
                  <tr key={m.month} onClick={() => setSelected(i)} className={`cursor-pointer border-b border-slate-100 ${i === selected ? "bg-amber-50" : "hover:bg-slate-50"}`}>
                    <td className="px-4 py-3">
                      <button className="font-semibold text-[#082B4C]">{m.month}</button>
                    </td>
                    <td className="px-4 py-3 text-right">{inr(m.cash)}</td>
                    <td className="px-4 py-3 text-right">{inr(m.upi)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-emerald-700">{inr(m.paid)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-red-600">{inr(m.unpaid)}</td>
                    <td className="px-4 py-3 text-right">{percent(m)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-slate-500">Note: Currently displaying sample data.</p>
        </section>
      </main>
    </div>
  );
}