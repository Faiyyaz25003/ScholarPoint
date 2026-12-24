 "use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search, Save, IndianRupee, Users, CheckCircle2, Wallet,
  CalendarDays, CreditCard, Banknote, Smartphone, History,
} from "lucide-react";
import Sidebar from "../Sidebar/Sidebar";
import Navbar from "../Navbar/Navbar";

const STUDENTS_KEY = "scholarpoint_students_v1";
const PAYMENTS_KEY = "scholarpoint_payments_v1";
const classOptions = ["KG", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"];
const months = [
  ["01", "January"], ["02", "February"], ["03", "March"], ["04", "April"],
  ["05", "May"], ["06", "June"], ["07", "July"], ["08", "August"],
  ["09", "September"], ["10", "October"], ["11", "November"], ["12", "December"],
];
const paymentModes = ["Cash", "UPI", "Google Pay", "Bank Transfer"];
const field = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#E5A000] focus:ring-2 focus:ring-[#E5A000]/20";
const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
const getMonthlyFee = (student) => student?.monthlyFee ?? student?.fee ?? student?.monthlyFees ?? 0;
const getYearlyFee = (student) => student?.yearlyFee ?? student?.annualFee ?? student?.yearlyFees ?? 0;
const getStudentFeeType = (student) => {
  const raw = String(
    student?.feeType ?? student?.feesType ?? student?.feeFrequency ?? student?.feePlan ?? ""
  ).toLowerCase();
  if (raw.includes("year")) return "Yearly";
  if (raw.includes("month")) return "Monthly";

  // Fallback for older student records that do not store a fee type.
  const monthly = Number(getMonthlyFee(student)) || 0;
  const yearly = Number(getYearlyFee(student)) || 0;
  return yearly > 0 && monthly <= 0 ? "Yearly" : "Monthly";
};
const todayISO = () => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};
const makePaymentKey = (month, studentId) => `${month}:${studentId}`;

export default function Students() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState({});
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [selectedId, setSelectedId] = useState("");
  const [feeType, setFeeType] = useState("Monthly");
  const [paidAmount, setPaidAmount] = useState("");
  const [paidMonth, setPaidMonth] = useState("");
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [paymentDate, setPaymentDate] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
      router.replace("/adminlogin");
      return;
    }

    const loadData = () => {
      try {
        const savedStudents = JSON.parse(localStorage.getItem(STUDENTS_KEY) || "[]");
        const savedPayments = JSON.parse(localStorage.getItem(PAYMENTS_KEY) || "{}");
        setStudents(Array.isArray(savedStudents) ? savedStudents : []);
        setPayments(savedPayments && typeof savedPayments === "object" ? savedPayments : {});
      } catch {
        setStudents([]);
        setPayments({});
      }
    };

    loadData();
    // Read the current date only after the component mounts to avoid
    // Next.js prerendering a time-dependent value.
    const currentDate = todayISO();
    setPaidMonth(currentDate.slice(0, 7));
    setPaymentDate(currentDate);
    setAuthChecked(true);
    window.addEventListener("storage", loadData);
    window.addEventListener("scholarpoint-data-change", loadData);
    return () => {
      window.removeEventListener("storage", loadData);
      window.removeEventListener("scholarpoint-data-change", loadData);
    };
  }, [router]);

  const handleLogout = () => {
    sessionStorage.removeItem("scholarpoint_admin");
    router.replace("/adminlogin");
  };

  const visibleStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((student) => {
      const values = [student.name, student.phone, student.parentPhone, student.id, student.admissionNo];
      const matchesSearch = !q || values.some((value) => String(value ?? "").toLowerCase().includes(q));
      return matchesSearch && (classFilter === "All" || student.cls === classFilter);
    });
  }, [students, search, classFilter]);

  const selectedStudent = students.find((student) => String(student.id) === selectedId);
  const selectedFeeType = selectedStudent ? getStudentFeeType(selectedStudent) : feeType;
  const selectedFee = selectedStudent
    ? Number(selectedFeeType === "Monthly" ? getMonthlyFee(selectedStudent) : getYearlyFee(selectedStudent)) || 0
    : 0;

  // Total paid by this student across every recorded month/payment entry.
  // Supports both the current { entries: [...] } format and older single-payment records.
  const totalPaidByStudent = selectedStudent
    ? Object.entries(payments).reduce((total, [key, record]) => {
        if (!key.endsWith(`:${selectedStudent.id}`) || !record) return total;
        if (Array.isArray(record.entries)) {
          return total + record.entries.reduce((sum, entry) => sum + (Number(entry.amount) || 0), 0);
        }
        return total + (Number(record.amount) || 0);
      }, 0)
    : 0;

  const selectedMonthPayments = selectedStudent
    ? payments[makePaymentKey(paidMonth, selectedStudent.id)]
    : null;
  const paymentHistory = selectedMonthPayments
    ? (Array.isArray(selectedMonthPayments.entries)
        ? selectedMonthPayments.entries
        : (selectedMonthPayments.mode || selectedMonthPayments.amount
            ? [{ ...selectedMonthPayments }]
            : []))
    : [];
  const paidForSelectedMonth = paymentHistory.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const balanceForSelectedMonth = Math.max(0, selectedFee - paidForSelectedMonth);

  const selectStudent = (id) => {
    const student = students.find((item) => String(item.id) === String(id));
    setSelectedId(String(id));
    setFeeType(getStudentFeeType(student));
    setPaidAmount("");
    setMessage("");
    setError("");
  };


  const savePayment = () => {
    setMessage("");
    setError("");
    if (!selectedStudent) return setError("Please select a student first.");
    const amount = Number(paidAmount);
    if (!paidAmount.trim() || !Number.isFinite(amount) || amount <= 0) {
      return setError("Enter a valid payment amount greater than zero.");
    }
    if (!paidMonth) return setError("Please select the fee month.");
    if (!paymentDate) return setError("Please select the payment date.");

    const key = makePaymentKey(paidMonth, selectedStudent.id);
    const existing = payments[key] || {};
    const previousEntries = Array.isArray(existing.entries)
      ? existing.entries
      : (existing.mode || existing.amount
          ? [{ amount: Number(existing.amount) || Number(selectedFee) || 0, mode: existing.mode || "Cash", date: existing.date || "" }]
          : []);
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      amount,
      mode: paymentMode,
      date: paymentDate,
      feeType: selectedFeeType,
      month: paidMonth,
    };
    const entries = [...previousEntries, entry];
    const updatedRecord = {
      ...existing,
      amount: entries.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
      mode: entries[entries.length - 1].mode,
      date: entries[entries.length - 1].date,
      feeType: selectedFeeType,
      entries,
    };
    const updatedPayments = { ...payments, [key]: updatedRecord };

    try {
      localStorage.setItem(PAYMENTS_KEY, JSON.stringify(updatedPayments));
      setPayments(updatedPayments);
      setPaidAmount("");
      window.dispatchEvent(new Event("scholarpoint-data-change"));
      setMessage("Payment saved successfully.");
    } catch {
      setError("Unable to save payment in this browser.");
    }
  };

  if (!authChecked) return null;

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar onLogout={handleLogout} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main className="min-h-screen md:ml-64">
        <Navbar onLogout={handleLogout} onMenuClick={() => setMobileOpen(true)} />
        <section className="space-y-6 p-4 sm:p-6 lg:p-8">
          <div className="rounded-2xl bg-[#082B4C] p-6 text-white">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold">Fees Update & Payment Entry</h1>
                <p className="mt-1 text-sm text-blue-100">Update student fees and record monthly or yearly fee payments.</p>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3">
                <Users size={20} className="text-[#E5A000}" />
                <div><p className="text-xl font-bold">{students.length}</p><p className="text-xs text-blue-100">Total students</p></div>
              </div>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.05fr_1fr]">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-5">
                <h2 className="font-bold text-[#082B4C]">Select Student</h2>
                <p className="mt-1 text-xs text-slate-500">Search by student name, mobile number or admission number.</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_150px]">
                  <div className="relative">
                    <Search size={17} className="absolute left-3 top-3 text-slate-400" />
                    <input className={`${field} pl-9`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student..." />
                  </div>
                  <select className={field} value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
                    <option value="All">All classes</option>
                    {classOptions.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </div>
              </div>
              <div className="max-h-[620px] overflow-y-auto">
                {visibleStudents.length ? visibleStudents.map((student) => {
                  const active = String(student.id) === selectedId;
                  return (
                    <button key={student.id} type="button" onClick={() => selectStudent(student.id)}
                      className={`flex w-full items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 text-left transition hover:bg-amber-50 ${active ? "bg-amber-50 ring-1 ring-inset ring-[#E5A000]" : ""}`}>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#082B4C]">{student.name || "Unnamed Student"}</p>
                        <p className="mt-1 text-xs text-slate-500">{student.cls || "Class not set"} · {student.phone || "Mobile not set"}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-xs text-slate-500">{getStudentFeeType(student)} Fee</p>
                        <p className="text-sm font-bold text-slate-700">{money(getStudentFeeType(student) === "Monthly" ? getMonthlyFee(student) : getYearlyFee(student))}</p>
                      </div>
                    </button>
                  );
                }) : <p className="p-8 text-center text-sm text-slate-500">{students.length ? "No students match your search." : "No student records found. Add students from Student Details first."}</p>}
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4">
                  <h2 className="font-bold text-[#082B4C]">Update Fee Details</h2>
                  <p className="mt-1 text-xs text-slate-500">Selected student’s current fee structure.</p>
                </div>
                {selectedStudent ? (
                  <>
                    <div className="mb-4 rounded-xl bg-slate-50 p-4">
                      <p className="text-xs text-slate-500">Name of Student</p>
                      <p className="mt-1 text-lg font-extrabold text-[#082B4C]">{selectedStudent.name || "Unnamed Student"}</p>
                      <p className="mt-1 text-xs text-slate-500">{selectedStudent.cls || "Class not set"} · {selectedStudent.phone || "Mobile not set"}</p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Student Fee Type</p>
                        <p className="mt-1 text-sm font-bold text-[#082B4C]">{selectedFeeType} Fee</p>
                        <p className="mt-2 text-2xl font-extrabold text-[#082B4C]">{money(selectedFee)}</p>
                        <p className="mt-1 text-xs text-slate-500">Fee from student profile; cannot be edited here.</p>
                      </div>
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Total Fees Paid</p>
                        <p className="mt-1 text-sm font-bold text-emerald-800">All recorded payments</p>
                        <p className="mt-2 text-2xl font-extrabold text-emerald-800">{money(totalPaidByStudent)}</p>
                        <p className="mt-1 text-xs text-emerald-700">Total received from this student.</p>
                      </div>
                    </div>
                  </>
                ) : <div className="rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center"><IndianRupee size={28} className="mx-auto text-slate-300"/><p className="mt-3 text-sm font-semibold text-slate-600">Select a student first</p></div>}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center gap-2"><Wallet size={19} className="text-[#E5A000]"/><div><h2 className="font-bold text-[#082B4C]">Receive Fee Payment</h2><p className="text-xs text-slate-500">Enter the amount received from the selected student.</p></div></div>
                {selectedStudent ? (
                  <>
                    <div className="mb-4 rounded-xl bg-blue-50 p-3">
                      <p className="text-xs text-slate-500">{selectedFeeType} Fee</p>
                      <p className="mt-1 text-lg font-extrabold text-[#082B4C]">{money(selectedFee)}</p>
                    </div>
                    <div className="space-y-4">
                      <label className="block"><span className="mb-1.5 block text-sm font-semibold text-slate-700">Amount Paid (₹)</span>
                        <div className="relative"><IndianRupee size={16} className="absolute left-3 top-3 text-slate-400"/><input className={`${field} pl-9`} type="number" min="1" step="0.01" value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} placeholder="Enter amount received"/></div></label>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block"><span className="mb-1.5 block text-sm font-semibold text-slate-700">Which Month?</span>
                          <select className={field} value={paidMonth.slice(5,7)} onChange={(e) => setPaidMonth(`${paidMonth.slice(0,4)}-${e.target.value}`)}>{months.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
                        <label className="block"><span className="mb-1.5 block text-sm font-semibold text-slate-700">Year</span>
                          <input className={field} type="number" min="2020" max="2100" value={paidMonth.slice(0,4)} onChange={(e) => setPaidMonth(`${e.target.value}-${paidMonth.slice(5,7)}`)}/></label>
                      </div>
                      <label className="block"><span className="mb-1.5 block text-sm font-semibold text-slate-700">Payment Mode</span>
                        <select className={field} value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
                          {paymentModes.map((mode)=><option key={mode}>{mode}</option>)}
                        </select></label>
                      <label className="block"><span className="mb-1.5 block text-sm font-semibold text-slate-700">Payment Date</span>
                        <div className="relative"><CalendarDays size={16} className="absolute left-3 top-3 text-slate-400"/><input className={`${field} pl-9`} type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)}/></div></label>
                    </div>

                    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-center justify-between text-sm"><span className="text-slate-500">Selected {feeType.toLowerCase()} fee</span><strong className="text-[#082B4C]">{money(selectedFee)}</strong></div>
                      <div className="mt-2 flex items-center justify-between text-sm"><span className="text-slate-500">Already paid for selected month</span><strong className="text-emerald-700">{money(paidForSelectedMonth)}</strong></div>
                      <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 text-sm"><span className="font-semibold text-slate-700">Balance (before this payment)</span><strong className="text-[#082B4C]">{money(balanceForSelectedMonth)}</strong></div>
                    </div>

                    <button onClick={savePayment} className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#E5A000] px-4 py-3 text-sm font-bold text-[#082B4C] hover:bg-amber-400"><Save size={17}/> Save Payment</button>

                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <div className="mb-3 flex items-center gap-2"><History size={17} className="text-slate-500"/><h3 className="text-sm font-bold text-[#082B4C]">Payment History — {months.find(([m])=>m===paidMonth.slice(5,7))?.[1]} {paidMonth.slice(0,4)}</h3></div>
                      {paymentHistory.length ? <div className="space-y-2">{paymentHistory.map((entry,index)=><div key={entry.id||index} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2.5 text-sm"><div><p className="font-semibold text-slate-700">{entry.mode || "Payment"} <span className="font-normal text-slate-400">· {entry.date || "Date not set"}</span></p><p className="text-xs text-slate-500">{entry.feeType || "Fee"} payment</p></div><strong className="text-emerald-700">{money(entry.amount)}</strong></div>)}</div> : <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">No payment recorded for this month yet.</p>}
                    </div>
                  </>
                ) : <div className="rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center"><Wallet size={28} className="mx-auto text-slate-300"/><p className="mt-3 text-sm font-semibold text-slate-600">Select a student to receive payment</p></div>}
              </div>

              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
              {message && <p className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700"><CheckCircle2 size={17}/>{message}</p>}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
