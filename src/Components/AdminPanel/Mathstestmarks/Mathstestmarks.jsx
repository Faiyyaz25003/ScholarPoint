"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";

import Sidebar from "../Sidebar/Sidebar";
import Navbar from "../Navbar/Navbar";

// Demo data
const students = [
  [1, "Aarav Sharma", "10th"], [3, "Rohan Gupta", "10th"],
  [2, "Priya Patel", "9th"], [5, "Arjun Verma", "9th"],
  [4, "Sneha Joshi", "8th"], [6, "Ananya Singh", "8th"],
].map(([id, name, cls]) => ({ id, name, cls }));

const tests = [
  { id: "t1", name: "Unit test 1", max: 25 },
  { id: "t2", name: "Unit test 2", max: 25 },
  { id: "t3", name: "Half yearly", max: 80 },
];

// key = "testId:studentId"
const initialMarks = { "t1:1": "22", "t1:3": "18", "t1:2": "24", "t1:5": "7", "t1:4": "19" };
const PASS_PERCENT = 33;
const field =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#E5A000] focus:outline-none focus:ring-2 focus:ring-[#E5A000]/30";

export default function MathsTestMarks() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [testId, setTestId] = useState("t1");
  const [cls, setCls] = useState("10th");
  const [marks, setMarks] = useState(initialMarks);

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

  const test = tests.find((t) => t.id === testId);
  const rows = students
    .filter((s) => s.cls === cls)
    .map((s) => ({ ...s, mark: marks[`${testId}:${s.id}`] ?? "" }));

  const scores = rows.filter((r) => r.mark !== "").map((r) => Number(r.mark));
  const passed = (m) => (Number(m) / test.max) * 100 >= PASS_PERCENT;
  const rank = (m) => 1 + scores.filter((x) => x > Number(m)).length;
  const result = (m) => (m === "" ? "Not entered" : passed(m) ? "Pass" : "Fail");

  const summary = [
    ["Class average", scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : "-"],
    ["Highest marks", scores.length ? Math.max(...scores) : "-"],
    ["Passed", `${scores.filter(passed).length} of ${scores.length}`],
  ];

  const setMark = (id, value) => {
    if (value !== "" && (Number(value) < 0 || Number(value) > test.max)) return;
    setMarks((m) => ({ ...m, [`${testId}:${id}`]: value }));
  };

  const downloadCSV = () => {
    const data = [
      ["Student", "Class", "Test", "Marks", "Out of", "Rank", "Result"],
      ...rows.map((r) => [r.name, r.cls, test.name, r.mark, test.max, r.mark === "" ? "" : rank(r.mark), result(r.mark)]),
    ];
    const csv = data.map((r) => r.join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `maths-${cls}-${testId}.csv`;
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
              <h2 className="text-2xl font-extrabold">Maths test marks</h2>
              <p className="mt-1 text-sm text-blue-100">
                Class {cls}, {test.name}, out of {test.max}
              </p>
            </div>
            <button onClick={downloadCSV} className="flex items-center gap-2 rounded-lg bg-[#E5A000] px-4 py-2 text-sm font-bold text-[#082B4C] hover:bg-amber-400">
              <Download size={18} />
              Download CSV
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            <select className={field} value={cls} onChange={(e) => setCls(e.target.value)} aria-label="Class">
              <option>8th</option>
              <option>9th</option>
              <option>10th</option>
            </select>
            <select className={field} value={testId} onChange={(e) => setTestId(e.target.value)} aria-label="Test">
              {tests.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {summary.map(([title, value]) => (
              <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-2xl font-extrabold text-[#082B4C]">{value}</p>
                <p className="mt-1 text-sm text-slate-500">{title}</p>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[520px] text-left text-sm tabular-nums">
              <thead className="border-b bg-slate-50 text-slate-500">
                <tr>
                  {["Student", `Marks (out of ${test.max})`, "Rank", "Result"].map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={`${testId}:${r.id}`} className="border-b border-slate-100 hover:bg-amber-50">
                    <td className="px-4 py-3 font-semibold text-[#082B4C]">{r.name}</td>
                    <td className="px-4 py-3">
                      <input type="number" min="0" max={test.max} step="0.5" className={`${field} w-24`} value={r.mark} onChange={(e) => setMark(r.id, e.target.value)} aria-label={`Marks for ${r.name}`} />
                    </td>
                    <td className="px-4 py-3">{r.mark === "" ? "-" : rank(r.mark)}</td>
                    <td className={`px-4 py-3 font-bold ${r.mark === "" ? "text-slate-400" : passed(r.mark) ? "text-emerald-700" : "text-red-600"}`}>
                      {result(r.mark)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-slate-500">
            Sample data: marks are lost when the page is refreshed.
          </p>
        </section>
      </main>
    </div>
  );
}