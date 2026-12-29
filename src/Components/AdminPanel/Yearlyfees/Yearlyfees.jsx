"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FileDown, RefreshCw, Search } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const field =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#E5A000] focus:ring-2 focus:ring-[#E5A000]/20";
const card = "rounded-2xl border border-slate-200 bg-white shadow-sm";

const apiGet = async (endpoint) => {
  const response = await fetch(`${API_URL}${endpoint}`, { cache: "no-store" });

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("Server returned an invalid response.");
  }

  if (!response.ok || data?.success === false) {
    throw new Error(data?.message || `Request failed (${response.status}).`);
  }
  return data;
};

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const sum = (list, pick) =>
  Math.round(list.reduce((t, x) => t + Number(pick(x) || 0), 0) * 100) / 100;

const isActive = (s) =>
  s.active !== false &&
  String(s.status || s.studentStatus || "").toLowerCase() !== "left";

// Student ka fee plan: "monthly", "yearly" ya "unknown"
const getPlan = (s) => {
  const text = String(
    s.feeType || s.feesType || s.feePlan || s.paymentType || "",
  ).toLowerCase();

  if (text.includes("month")) return "monthly";
  if (text.includes("year") || text.includes("annual")) return "yearly";

  const monthly = Number(s.monthlyFee || 0);
  const yearly = Number(s.yearlyFee || s.annualFee || 0);
  if (yearly > 0 && monthly <= 0) return "yearly";
  if (monthly > 0 && yearly <= 0) return "monthly";
  return "unknown";
};

function Stat({ title, value, note, color = "text-[#082B4C]" }) {
  return (
    <div className={`${card} p-5`}>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className={`mt-2 text-2xl font-extrabold ${color}`}>{value}</p>
      <p className="mt-1 text-xs text-slate-400">{note}</p>
    </div>
  );
}

export default function YearlyFees() {
  const router = useRouter();

  const [authChecked, setAuthChecked] = useState(false);
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [year, setYear] = useState(0);
  const [selectedMonth, setSelectedMonth] = useState(0);
  const [today, setToday] = useState({ year: 0, month: 0 });
  const [query, setQuery] = useState("");
  const [cls, setCls] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
      router.replace("/adminlogin");
      return;
    }
    // Date sirf browser mein padho (prerender error se bachne ke liye)
    const [y, m] = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
    })
      .format(new Date())
      .split("-")
      .map(Number);
    setToday({ year: y, month: m });
    setYear(y);
    setSelectedMonth(m - 1);
    setAuthChecked(true);
  }, [router]);

  const fetchData = useCallback(async () => {
    try {
      setError("");
      const [s, p] = await Promise.all([
        apiGet("/students"),
        apiGet("/payments"),
      ]);
      setStudents(Array.isArray(s.students) ? s.students : []);
      setPayments(Array.isArray(p.payments) ? p.payments : []);
    } catch (e) {
      setError(e.message || "Unable to load data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authChecked) return;
    fetchData();
    window.addEventListener("scholarpoint-data-change", fetchData);
    return () =>
      window.removeEventListener("scholarpoint-data-change", fetchData);
  }, [authChecked, fetchData]);

  // Sirf yearly plan wale students
  const records = useMemo(() => {
    return (
      students
        .filter(isActive)
        .filter((s) => getPlan(s) === "yearly")
        .map((s) => {
          const id = String(s._id || s.id || s.studentId || "");
          const list = payments.filter(
            (p) =>
              String(p.student?._id || p.student || p.studentId || "") === id &&
              p.feeType === "Yearly" &&
              String(p.month || "").startsWith(String(year)),
          );
          const byMode = (...modes) =>
            sum(
              list.filter((p) => modes.includes(p.mode)),
              (p) => p.amount,
            );
          const total = Number(s.yearlyFee || s.annualFee || 0);
          const paid = sum(list, (p) => p.amount);
          const joined = String(
            s.joinDate || s.admissionDate || s.createdAt || "",
          ).slice(0, 4);

          return {
            id,
            name: s.name || s.studentName || s.fullName || "Unnamed Student",
            cls: s.cls || s.class || s.standard || "-",
            joined: Number(joined) || 0,
            total,
            paid,
            list,
            cash: byMode("Cash"),
            upi: byMode("UPI", "Google Pay"),
            bank: byMode("Bank Transfer"),
            balance: Math.max(total - paid, 0),
            status:
              total <= 0
                ? "Fee not set"
                : paid >= total
                  ? "Paid"
                  : paid > 0
                    ? "Partial"
                    : "Unpaid",
          };
        })
        // Jo us saal ke baad join hue, unhe purane saal mein mat dikhao
        .filter((r) => r.joined <= year || r.paid > 0)
    );
  }, [students, payments, year]);

  const visible = records.filter(
    (r) =>
      r.name.toLowerCase().includes(query.trim().toLowerCase()) &&
      (cls === "All" || r.cls === cls),
  );

  const monthKey = (p) => {
    const fromDate = String(p.paymentDate || "").slice(0, 7);
    const fromField = String(p.month || "").slice(0, 7);
    return /^\\d{4}-\\d{2}$/.test(fromDate) ? fromDate : fromField;
  };

  // KPI cards: selected month ka collection, aur us month tak ka outstanding.
  const selectedMonthKey = `${year}-${String(selectedMonth + 1).padStart(2, "0")}`;
  const selectedMonthPayments = visible.flatMap((r) =>
    r.list.filter((p) => monthKey(p) === selectedMonthKey),
  );
  const cumulativePaid = sum(visible, (r) =>
    sum(r.list.filter((p) => monthKey(p) <= selectedMonthKey), (p) => p.amount),
  );
  const totalDue = sum(visible, (r) => r.total);
  const pending = sum(visible, (r) =>
    Math.max(0, r.total - sum(r.list.filter((p) => monthKey(p) <= selectedMonthKey), (p) => p.amount)),
  );
  const prepaid = sum(visible, (r) =>
    Math.max(0, sum(r.list.filter((p) => monthKey(p) <= selectedMonthKey), (p) => p.amount) - r.total),
  );
  const byMode = (list, ...modes) =>
    sum(list.filter((p) => modes.includes(p.mode)), (p) => p.amount);
  const totals = {
    total: totalDue,
    paid: sum(selectedMonthPayments, (p) => p.amount),
    pending,
    prepaid,
    cash: byMode(selectedMonthPayments, "Cash"),
    upi: byMode(selectedMonthPayments, "UPI", "Google Pay"),
    bank: byMode(selectedMonthPayments, "Bank Transfer"),
  };
  const percent = totalDue ? (cumulativePaid / totalDue) * 100 : 0;

  const previousDate = new Date(year, selectedMonth - 1, 1);
  const previousMonthKey = `${previousDate.getFullYear()}-${String(previousDate.getMonth() + 1).padStart(2, "0")}`;
  const previousPayments = payments.filter((p) =>
    p.feeType === "Yearly" && monthKey(p) === previousMonthKey
  );
  const previousSummary = {
    month: previousDate.toLocaleString("en-IN", { month: "long", year: "numeric" }),
    received: sum(previousPayments, (p) => p.amount),
    cash: byMode(previousPayments, "Cash"),
    upi: byMode(previousPayments, "UPI", "Google Pay"),
    bank: byMode(previousPayments, "Bank Transfer"),
  };

  const changeMonth = (next) => {
    if (next < 0) {
      setSelectedMonth(11);
      setYear((v) => v - 1);
    } else if (next > 11) {
      setSelectedMonth(0);
      setYear((v) => v + 1);
    } else {
      setSelectedMonth(next);
    }
  };

  // Month-wise table: payment kis date ko aaya, uske hisaab se
  const monthOf = (p) => {
    const date = String(p.paymentDate || "").slice(0, 7);
    if (!date || date < `${year}-01`) return 0;
    if (date > `${year}-12`) return 11;
    return Number(date.slice(5, 7)) - 1;
  };
  // Aane wale months blank rahenge
  const lastIndex = Math.max(
    year === today.year ? today.month - 1 : 11,
    ...visible.flatMap((r) => r.list.map(monthOf)),
  );
  const monthRows = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ].map((month, i) => {
    const list = visible.flatMap((r) => r.list.filter((p) => monthOf(p) === i));
    const byMode = (...modes) =>
      sum(
        list.filter((p) => modes.includes(p.mode)),
        (p) => p.amount,
      );
    const future = i > lastIndex;
    // Pending = yearly fee minus us month tak jama hui rakam
    const pending = future
      ? 0
      : sum(visible, (r) =>
          Math.max(
            0,
            r.total -
              sum(
                r.list.filter((p) => monthOf(p) <= i),
                (p) => p.amount,
              ),
          ),
        );
    return {
      month,
      cash: byMode("Cash"),
      upi: byMode("UPI", "Google Pay"),
      bank: byMode("Bank Transfer"),
      paid: sum(list, (p) => p.amount),
      pending,
      percent:
        future || !totals.total
          ? 0
          : ((totals.total - pending) / totals.total) * 100,
    };
  });

  const generatePDF = async () => {
    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");
      const doc = new jsPDF("l");
      // jsPDF ke default font mein ₹ nahi hota
      const rs = (n) => `Rs. ${Number(n || 0).toLocaleString("en-IN")}`;

      doc.setFontSize(16);
      doc.text(`Scholar Point - Yearly Fees ${year} - ${selectedMonthKey}`, 14, 16);
      doc.setFontSize(10);
      doc.text(
        `Month Received: ${rs(totals.paid)}   Pending: ${rs(totals.pending)}   Prepaid: ${rs(totals.prepaid)}`,
        14,
        24,
      );
      autoTable(doc, {
        startY: 30,
        headStyles: { fillColor: [8, 43, 76] },
        head: [
          [
            "Student",
            "Class",
            "Yearly Fee",
            "Cash",
            "UPI",
            "Bank",
            "Paid",
            "Balance",
            "Status",
          ],
        ],
        body: visible.map((r) => [
          r.name,
          r.cls,
          ...[r.total, r.cash, r.upi, r.bank, r.paid, r.balance].map(rs),
          r.status,
        ]),
      });
      doc.save(`ScholarPoint_Yearly_Fees_${selectedMonthKey}.pdf`);
    } catch (e) {
      console.error(e);
      setError("PDF nahi bana. jspdf aur jspdf-autotable check karein.");
    }
  };

  if (!authChecked || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">
        Loading Yearly Fees...
      </div>
    );
  }

  const button =
    "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold";

  return (
    <div className="min-h-screen bg-slate-100">
      <section className="space-y-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-4 rounded-2xl bg-[#082B4C] p-6 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold">Yearly Fees</h1>
            <p className="mt-1 text-sm text-blue-100">
              {records.length} yearly plan students
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Year"
              className={`${field} !w-28`}
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            >
              {[0, 1, 2].map((n) => (
                <option key={n}>{today.year - n}</option>
              ))}
            </select>
            <button onClick={() => changeMonth(selectedMonth - 1)} className={`${button} border border-white/30`}>Previous Month</button>
            <select aria-label="Month" className={`${field} !w-36`} value={selectedMonth} onChange={(e) => setSelectedMonth(Number(e.target.value))}>
              {["January","February","March","April","May","June","July","August","September","October","November","December"].map((m, i) => <option key={m} value={i}>{m}</option>)}
            </select>
            <button onClick={() => { setYear(today.year); setSelectedMonth(today.month - 1); }} className={`${button} border border-white/30`}>Current Month</button>
            <button
              onClick={generatePDF}
              className={`${button} bg-[#E5A000] text-[#082B4C]`}
            >
              <FileDown size={17} /> PDF
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat
            title="Total Fee Due"
            value={inr(totals.total)}
            note={`${visible.length} students`}
          />
          <Stat
            title="Total Received"
            value={inr(totals.paid)}
            note={`${["January","February","March","April","May","June","July","August","September","October","November","December"][selectedMonth]} ${year}`}
            color="text-emerald-700"
          />
          <Stat
            title="Pending Amount"
            value={inr(totals.pending)}
            note="Annual fee balance till selected month"
            color="text-red-600"
          />
          <Stat title="Prepaid Amount" value={inr(totals.prepaid)} note="Annual fee se extra received" color="text-indigo-700" />
          <Stat
            title="Collection"
            value={`${percent.toFixed(1)}%`}
            note="Cumulative received / total due"
            color="text-amber-600"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Stat title="Cash" value={inr(totals.cash)} note="Selected month collection" />
          <Stat title="UPI" value={inr(totals.upi)} note="Selected month (Google Pay included)" />
          <Stat
            title="Bank Transfer"
            value={inr(totals.bank)}
            note="Selected month collection"
          />
        </div>

        <div className={`${card} p-5`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#082B4C]">Previous Month Summary</h2>
            <span className="text-sm text-slate-500">{previousSummary.month}</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Stat title="Previous Month Received" value={inr(previousSummary.received)} note="Previous month only" color="text-emerald-700" />
            <Stat title="Cash" value={inr(previousSummary.cash)} note="Previous month" />
            <Stat title="UPI" value={inr(previousSummary.upi)} note="Google Pay included" />
            <Stat title="Bank Transfer" value={inr(previousSummary.bank)} note="Previous month" />
          </div>
        </div>

        <div className={`${card} overflow-hidden`}>
          <div className="grid gap-3 p-5 md:grid-cols-3 md:items-center">
            <h2 className="text-lg font-bold text-[#082B4C]">
              Yearly students {year}
            </h2>
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-3 text-slate-400"
              />
              <input
                className={`${field} pl-10`}
                placeholder="Search student name"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              aria-label="Class"
              className={field}
              value={cls}
              onChange={(e) => setCls(e.target.value)}
            >
              <option value="All">All Classes</option>
              {[...new Set(records.map((r) => r.cls))].sort().map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="border-y bg-slate-50 text-slate-500">
                <tr>
                  {[
                    "Student",
                    "Class",
                    "Yearly Fee",
                    "Cash",
                    "UPI",
                    "Bank",
                    "Paid",
                    "Balance",
                    "Status",
                  ].map((h) => (
                    <th key={h} className="px-4 py-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((r) => (
                  <tr key={r.id} className="hover:bg-amber-50/50">
                    <td className="px-4 py-3 font-semibold text-[#082B4C]">
                      {r.name}
                    </td>
                    <td className="px-4 py-3">{r.cls}</td>
                    <td className="px-4 py-3">{inr(r.total)}</td>
                    <td className="px-4 py-3">{inr(r.cash)}</td>
                    <td className="px-4 py-3">{inr(r.upi)}</td>
                    <td className="px-4 py-3">{inr(r.bank)}</td>
                    <td className="px-4 py-3 text-emerald-700">
                      {inr(r.paid)}
                    </td>
                    <td className="px-4 py-3 text-red-600">{inr(r.balance)}</td>
                    <td className="px-4 py-3 font-semibold">{r.status}</td>
                  </tr>
                ))}
                {!visible.length && (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-10 text-center text-slate-500"
                    >
                      No yearly fee students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className={`${card} overflow-x-auto`}>
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b bg-slate-50 text-slate-500">
              <tr>
                {[
                  "Month",
                  "Cash",
                  "UPI",
                  "Bank",
                  "Received",
                  "Pending",
                  "Collected",
                ].map((h) => (
                  <th key={h} className="px-4 py-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {monthRows.map((m) => (
                <tr key={m.month} className="hover:bg-amber-50/50">
                  <td className="px-4 py-3 font-semibold text-[#082B4C]">
                    {m.month}
                  </td>
                  <td className="px-4 py-3">{inr(m.cash)}</td>
                  <td className="px-4 py-3">{inr(m.upi)}</td>
                  <td className="px-4 py-3">{inr(m.bank)}</td>
                  <td className="px-4 py-3 text-emerald-700">{inr(m.paid)}</td>
                  <td className="px-4 py-3 text-red-600">{inr(m.pending)}</td>
                  <td className="px-4 py-3">{m.percent.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={`${card} p-5`}>
          <h2 className="mb-4 text-lg font-bold text-[#082B4C]">
            Paid vs pending (top 8 by fee)
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[...visible]
                  .sort((a, b) => b.total - a.total)
                  .slice(0, 8)}
              >
                <XAxis dataKey="name" fontSize={11} />
                <YAxis fontSize={12} width={70} tickFormatter={inr} />
                <Tooltip formatter={inr} />
                <Legend />
                <Bar dataKey="paid" name="Paid" fill="#082B4C" />
                <Bar dataKey="balance" name="Pending" fill="#E5A000" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}


// "use client";

// import { useCallback, useEffect, useMemo, useState } from "react";
// import { useRouter } from "next/navigation";
// import { FileDown, RefreshCw, Search } from "lucide-react";
// import {
//   ResponsiveContainer,
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   Tooltip,
//   Legend,
// } from "recharts";

// const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// const field =
//   "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#E5A000] focus:ring-2 focus:ring-[#E5A000]/20";
// const card = "rounded-2xl border border-slate-200 bg-white shadow-sm";

// const apiGet = async (endpoint) => {
//   const response = await fetch(`${API_URL}${endpoint}`, { cache: "no-store" });

//   let data;
//   try {
//     data = await response.json();
//   } catch {
//     throw new Error("Server returned an invalid response.");
//   }

//   if (!response.ok || data?.success === false) {
//     throw new Error(data?.message || `Request failed (${response.status}).`);
//   }
//   return data;
// };

// const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
// const sum = (list, pick) =>
//   Math.round(list.reduce((t, x) => t + Number(pick(x) || 0), 0) * 100) / 100;

// const isActive = (s) =>
//   s.active !== false &&
//   String(s.status || s.studentStatus || "").toLowerCase() !== "left";

// // Student ka fee plan: "monthly", "yearly" ya "unknown"
// const getPlan = (s) => {
//   const text = String(
//     s.feeType || s.feesType || s.feePlan || s.paymentType || "",
//   ).toLowerCase();

//   if (text.includes("month")) return "monthly";
//   if (text.includes("year") || text.includes("annual")) return "yearly";

//   const monthly = Number(s.monthlyFee || 0);
//   const yearly = Number(s.yearlyFee || s.annualFee || 0);
//   if (yearly > 0 && monthly <= 0) return "yearly";
//   if (monthly > 0 && yearly <= 0) return "monthly";
//   return "unknown";
// };

// function Stat({ title, value, note, color = "text-[#082B4C]" }) {
//   return (
//     <div className={`${card} p-5`}>
//       <p className="text-sm font-medium text-slate-500">{title}</p>
//       <p className={`mt-2 text-2xl font-extrabold ${color}`}>{value}</p>
//       <p className="mt-1 text-xs text-slate-400">{note}</p>
//     </div>
//   );
// }

// export default function YearlyFees() {
//   const router = useRouter();

//   const [authChecked, setAuthChecked] = useState(false);
//   const [students, setStudents] = useState([]);
//   const [payments, setPayments] = useState([]);
//   const [year, setYear] = useState(0);
//   const [today, setToday] = useState({ year: 0, month: 0 });
//   const [query, setQuery] = useState("");
//   const [cls, setCls] = useState("All");
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
//       router.replace("/adminlogin");
//       return;
//     }
//     // Date sirf browser mein padho (prerender error se bachne ke liye)
//     const [y, m] = new Intl.DateTimeFormat("en-CA", {
//       timeZone: "Asia/Kolkata",
//       year: "numeric",
//       month: "2-digit",
//     })
//       .format(new Date())
//       .split("-")
//       .map(Number);
//     setToday({ year: y, month: m });
//     setYear(y);
//     setAuthChecked(true);
//   }, [router]);

//   const fetchData = useCallback(async () => {
//     try {
//       setError("");
//       const [s, p] = await Promise.all([
//         apiGet("/students"),
//         apiGet("/payments"),
//       ]);
//       setStudents(Array.isArray(s.students) ? s.students : []);
//       setPayments(Array.isArray(p.payments) ? p.payments : []);
//     } catch (e) {
//       setError(e.message || "Unable to load data.");
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     if (!authChecked) return;
//     fetchData();
//     window.addEventListener("scholarpoint-data-change", fetchData);
//     return () =>
//       window.removeEventListener("scholarpoint-data-change", fetchData);
//   }, [authChecked, fetchData]);

//   // Sirf yearly plan wale students
//   const records = useMemo(() => {
//     return (
//       students
//         .filter(isActive)
//         .filter((s) => getPlan(s) === "yearly")
//         .map((s) => {
//           const id = String(s._id || s.id || s.studentId || "");
//           const list = payments.filter(
//             (p) =>
//               String(p.student?._id || p.student || p.studentId || "") === id &&
//               p.feeType === "Yearly" &&
//               String(p.month || "").startsWith(String(year)),
//           );
//           const byMode = (...modes) =>
//             sum(
//               list.filter((p) => modes.includes(p.mode)),
//               (p) => p.amount,
//             );
//           const total = Number(s.yearlyFee || s.annualFee || 0);
//           const paid = sum(list, (p) => p.amount);
//           const joined = String(
//             s.joinDate || s.admissionDate || s.createdAt || "",
//           ).slice(0, 4);

//           return {
//             id,
//             name: s.name || s.studentName || s.fullName || "Unnamed Student",
//             cls: s.cls || s.class || s.standard || "-",
//             joined: Number(joined) || 0,
//             total,
//             paid,
//             list,
//             cash: byMode("Cash"),
//             upi: byMode("UPI", "Google Pay"),
//             bank: byMode("Bank Transfer"),
//             balance: Math.max(total - paid, 0),
//             status:
//               total <= 0
//                 ? "Fee not set"
//                 : paid >= total
//                   ? "Paid"
//                   : paid > 0
//                     ? "Partial"
//                     : "Unpaid",
//           };
//         })
//         // Jo us saal ke baad join hue, unhe purane saal mein mat dikhao
//         .filter((r) => r.joined <= year || r.paid > 0)
//     );
//   }, [students, payments, year]);

//   const visible = records.filter(
//     (r) =>
//       r.name.toLowerCase().includes(query.trim().toLowerCase()) &&
//       (cls === "All" || r.cls === cls),
//   );

//   const totals = {
//     total: sum(visible, (r) => r.total),
//     paid: sum(visible, (r) => r.paid),
//     balance: sum(visible, (r) => r.balance),
//     cash: sum(visible, (r) => r.cash),
//     upi: sum(visible, (r) => r.upi),
//     bank: sum(visible, (r) => r.bank),
//   };
//   const percent = totals.total
//     ? ((totals.total - totals.balance) / totals.total) * 100
//     : 0;

//   // Month-wise table: payment kis date ko aaya, uske hisaab se
//   const monthOf = (p) => {
//     const date = String(p.paymentDate || "").slice(0, 7);
//     if (!date || date < `${year}-01`) return 0;
//     if (date > `${year}-12`) return 11;
//     return Number(date.slice(5, 7)) - 1;
//   };
//   // Aane wale months blank rahenge
//   const lastIndex = Math.max(
//     year === today.year ? today.month - 1 : 11,
//     ...visible.flatMap((r) => r.list.map(monthOf)),
//   );
//   const monthRows = [
//     "January",
//     "February",
//     "March",
//     "April",
//     "May",
//     "June",
//     "July",
//     "August",
//     "September",
//     "October",
//     "November",
//     "December",
//   ].map((month, i) => {
//     const list = visible.flatMap((r) => r.list.filter((p) => monthOf(p) === i));
//     const byMode = (...modes) =>
//       sum(
//         list.filter((p) => modes.includes(p.mode)),
//         (p) => p.amount,
//       );
//     const future = i > lastIndex;
//     // Pending = yearly fee minus us month tak jama hui rakam
//     const pending = future
//       ? 0
//       : sum(visible, (r) =>
//           Math.max(
//             0,
//             r.total -
//               sum(
//                 r.list.filter((p) => monthOf(p) <= i),
//                 (p) => p.amount,
//               ),
//           ),
//         );
//     return {
//       month,
//       cash: byMode("Cash"),
//       upi: byMode("UPI", "Google Pay"),
//       bank: byMode("Bank Transfer"),
//       paid: sum(list, (p) => p.amount),
//       pending,
//       percent:
//         future || !totals.total
//           ? 0
//           : ((totals.total - pending) / totals.total) * 100,
//     };
//   });

//   const generatePDF = async () => {
//     try {
//       const { default: jsPDF } = await import("jspdf");
//       const { default: autoTable } = await import("jspdf-autotable");
//       const doc = new jsPDF("l");
//       // jsPDF ke default font mein ₹ nahi hota
//       const rs = (n) => `Rs. ${Number(n || 0).toLocaleString("en-IN")}`;

//       doc.setFontSize(16);
//       doc.text(`Scholar Point - Yearly Fees ${year}`, 14, 16);
//       doc.setFontSize(10);
//       doc.text(
//         `Due: ${rs(totals.total)}   Received: ${rs(totals.paid)}   Pending: ${rs(totals.balance)}`,
//         14,
//         24,
//       );
//       autoTable(doc, {
//         startY: 30,
//         headStyles: { fillColor: [8, 43, 76] },
//         head: [
//           [
//             "Student",
//             "Class",
//             "Yearly Fee",
//             "Cash",
//             "UPI",
//             "Bank",
//             "Paid",
//             "Balance",
//             "Status",
//           ],
//         ],
//         body: visible.map((r) => [
//           r.name,
//           r.cls,
//           ...[r.total, r.cash, r.upi, r.bank, r.paid, r.balance].map(rs),
//           r.status,
//         ]),
//       });
//       doc.save(`ScholarPoint_Yearly_Fees_${year}.pdf`);
//     } catch (e) {
//       console.error(e);
//       setError("PDF nahi bana. jspdf aur jspdf-autotable check karein.");
//     }
//   };

//   if (!authChecked || loading) {
//     return (
//       <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">
//         Loading Yearly Fees...
//       </div>
//     );
//   }

//   const button =
//     "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold";

//   return (
//     <div className="min-h-screen bg-slate-100">
//       <section className="space-y-6 p-4 sm:p-6 lg:p-8">
//         <div className="flex flex-col gap-4 rounded-2xl bg-[#082B4C] p-6 text-white sm:flex-row sm:items-center sm:justify-between">
//           <div>
//             <h1 className="text-2xl font-extrabold">Yearly Fees</h1>
//             <p className="mt-1 text-sm text-blue-100">
//               {records.length} yearly plan students
//             </p>
//           </div>
//           <div className="flex flex-wrap items-center gap-3">
//             <select
//               aria-label="Year"
//               className={`${field} !w-28`}
//               value={year}
//               onChange={(e) => setYear(Number(e.target.value))}
//             >
//               {[0, 1, 2].map((n) => (
//                 <option key={n}>{today.year - n}</option>
//               ))}
//             </select>
//             <button
//               onClick={fetchData}
//               className={`${button} border border-white/30`}
//             >
//               <RefreshCw size={17} /> Refresh
//             </button>
//             <button
//               onClick={generatePDF}
//               className={`${button} bg-[#E5A000] text-[#082B4C]`}
//             >
//               <FileDown size={17} /> PDF
//             </button>
//           </div>
//         </div>

//         {error && (
//           <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
//             {error}
//           </div>
//         )}

//         <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//           <Stat
//             title="Total Fee Due"
//             value={inr(totals.total)}
//             note={`${visible.length} students`}
//           />
//           <Stat
//             title="Total Received"
//             value={inr(totals.paid)}
//             note={`Year ${year}`}
//             color="text-emerald-700"
//           />
//           <Stat
//             title="Pending Amount"
//             value={inr(totals.balance)}
//             note="Unpaid fee"
//             color="text-red-600"
//           />
//           <Stat
//             title="Collection"
//             value={`${percent.toFixed(1)}%`}
//             note="Of total due"
//             color="text-amber-600"
//           />
//         </div>

//         <div className="grid gap-4 md:grid-cols-3">
//           <Stat title="Cash" value={inr(totals.cash)} note="Cash payments" />
//           <Stat title="UPI" value={inr(totals.upi)} note="Google Pay shamil" />
//           <Stat
//             title="Bank Transfer"
//             value={inr(totals.bank)}
//             note="Bank payments"
//           />
//         </div>

//         <div className={`${card} overflow-hidden`}>
//           <div className="grid gap-3 p-5 md:grid-cols-3 md:items-center">
//             <h2 className="text-lg font-bold text-[#082B4C]">
//               Yearly students {year}
//             </h2>
//             <div className="relative">
//               <Search
//                 size={17}
//                 className="absolute left-3 top-3 text-slate-400"
//               />
//               <input
//                 className={`${field} pl-10`}
//                 placeholder="Search student name"
//                 value={query}
//                 onChange={(e) => setQuery(e.target.value)}
//               />
//             </div>
//             <select
//               aria-label="Class"
//               className={field}
//               value={cls}
//               onChange={(e) => setCls(e.target.value)}
//             >
//               <option value="All">All Classes</option>
//               {[...new Set(records.map((r) => r.cls))].sort().map((c) => (
//                 <option key={c}>{c}</option>
//               ))}
//             </select>
//           </div>
//           <div className="overflow-x-auto">
//             <table className="w-full min-w-[950px] text-left text-sm">
//               <thead className="border-y bg-slate-50 text-slate-500">
//                 <tr>
//                   {[
//                     "Student",
//                     "Class",
//                     "Yearly Fee",
//                     "Cash",
//                     "UPI",
//                     "Bank",
//                     "Paid",
//                     "Balance",
//                     "Status",
//                   ].map((h) => (
//                     <th key={h} className="px-4 py-3">
//                       {h}
//                     </th>
//                   ))}
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-slate-100">
//                 {visible.map((r) => (
//                   <tr key={r.id} className="hover:bg-amber-50/50">
//                     <td className="px-4 py-3 font-semibold text-[#082B4C]">
//                       {r.name}
//                     </td>
//                     <td className="px-4 py-3">{r.cls}</td>
//                     <td className="px-4 py-3">{inr(r.total)}</td>
//                     <td className="px-4 py-3">{inr(r.cash)}</td>
//                     <td className="px-4 py-3">{inr(r.upi)}</td>
//                     <td className="px-4 py-3">{inr(r.bank)}</td>
//                     <td className="px-4 py-3 text-emerald-700">
//                       {inr(r.paid)}
//                     </td>
//                     <td className="px-4 py-3 text-red-600">{inr(r.balance)}</td>
//                     <td className="px-4 py-3 font-semibold">{r.status}</td>
//                   </tr>
//                 ))}
//                 {!visible.length && (
//                   <tr>
//                     <td
//                       colSpan={9}
//                       className="px-4 py-10 text-center text-slate-500"
//                     >
//                       No yearly fee students found.
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         <div className={`${card} overflow-x-auto`}>
//           <table className="w-full min-w-[800px] text-left text-sm">
//             <thead className="border-b bg-slate-50 text-slate-500">
//               <tr>
//                 {[
//                   "Month",
//                   "Cash",
//                   "UPI",
//                   "Bank",
//                   "Received",
//                   "Pending",
//                   "Collected",
//                 ].map((h) => (
//                   <th key={h} className="px-4 py-3">
//                     {h}
//                   </th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-slate-100">
//               {monthRows.map((m) => (
//                 <tr key={m.month} className="hover:bg-amber-50/50">
//                   <td className="px-4 py-3 font-semibold text-[#082B4C]">
//                     {m.month}
//                   </td>
//                   <td className="px-4 py-3">{inr(m.cash)}</td>
//                   <td className="px-4 py-3">{inr(m.upi)}</td>
//                   <td className="px-4 py-3">{inr(m.bank)}</td>
//                   <td className="px-4 py-3 text-emerald-700">{inr(m.paid)}</td>
//                   <td className="px-4 py-3 text-red-600">{inr(m.pending)}</td>
//                   <td className="px-4 py-3">{m.percent.toFixed(1)}%</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>

//         <div className={`${card} p-5`}>
//           <h2 className="mb-4 text-lg font-bold text-[#082B4C]">
//             Paid vs pending (top 8 by fee)
//           </h2>
//           <div className="h-72">
//             <ResponsiveContainer width="100%" height="100%">
//               <BarChart
//                 data={[...visible]
//                   .sort((a, b) => b.total - a.total)
//                   .slice(0, 8)}
//               >
//                 <XAxis dataKey="name" fontSize={11} />
//                 <YAxis fontSize={12} width={70} tickFormatter={inr} />
//                 <Tooltip formatter={inr} />
//                 <Legend />
//                 <Bar dataKey="paid" name="Paid" fill="#082B4C" />
//                 <Bar dataKey="balance" name="Pending" fill="#E5A000" />
//               </BarChart>
//             </ResponsiveContainer>
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// }
