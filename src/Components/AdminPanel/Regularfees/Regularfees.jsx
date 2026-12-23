 "use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search, FileDown, IndianRupee, Users, Wallet, Clock3,
  CreditCard, Banknote, Smartphone
} from "lucide-react";

import Sidebar from "../Sidebar/Sidebar";
import Navbar from "../Navbar/Navbar";

const STUDENTS_KEY = "scholarpoint_students_v1";
const PAYMENTS_KEY = "scholarpoint_payments_v1";

const demoStudents = [
  { id: 1, name: "Aarav Sharma", cls: "10th", fee: 1500, joined: "2026-06", active: true },
  { id: 2, name: "Priya Patel", cls: "9th", fee: 1200, joined: "2026-06", active: true },
  { id: 3, name: "Rohan Gupta", cls: "10th", fee: 1500, joined: "2026-07", active: true },
  { id: 4, name: "Sneha Joshi", cls: "8th", fee: 1000, joined: "2026-11", active: true },
  { id: 6, name: "Ananya Singh", cls: "8th", fee: 1000, joined: "2026-12", active: true },
];

const demoPayments = {
  "2026-12:1": { mode: "Cash", date: "2026-12-05" },
  "2026-12:3": { mode: "UPI", date: "2026-12-08" },
  "2026-12:4": { mode: "Bank Transfer", date: "2026-12-10" },
};

const field =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#E5A000] focus:ring-2 focus:ring-[#E5A000]/20";

const inr = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const formatDate = (date) => {
  if (!date) return "-";
  const parts = date.split("-");
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : date;
};

const getTodayDate = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const getCurrentMonth = () => getTodayDate().slice(0, 7);

const formatMonth = (value) => {
  if (!value) return "";
  const [year, month] = value.split("-");
  return new Date(Number(year), Number(month) - 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
};

const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const studentName = (s) => s.name || s.studentName || "Unnamed Student";
const studentClass = (s) => s.cls || s.class || s.standard || "-";
const studentFee = (s) => Number(s.fee ?? s.monthlyFee ?? s.fees ?? 0);

const studentJoined = (s) => {
  const value = s.joined || s.admissionDate || s.joiningDate || "";
  if (/^\d{4}-\d{2}/.test(value)) return value.slice(0, 7);
  const parts = String(value).split("/");
  if (parts.length === 3) return `${parts[2]}-${parts[1].padStart(2, "0")}`;
  return "0000-00";
};

const isActive = (s) =>
  s.active !== false && s.status !== "Left" && s.studentStatus !== "Left";

function SummaryCard({ title, value, icon: Icon, color, subtitle, suffix = "" }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className={`mt-2 text-2xl font-extrabold ${color}`}>
            {suffix ? `${Number(value || 0).toFixed(1)}${suffix}` : inr(value)}
          </h3>
          {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
        </div>
        <div className="rounded-xl bg-slate-100 p-3">
          <Icon size={23} className={color} />
        </div>
      </div>
    </div>
  );
}

function PaymentBar({ label, amount, total, color, icon: Icon }) {
  const percentage = total > 0 ? (amount / total) * 100 : 0;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Icon size={17} /> {label}
        </div>
        <div className="text-right">
          <span className="text-sm font-bold text-slate-800">{inr(amount)}</span>
          <span className="ml-2 text-xs text-slate-400">{percentage.toFixed(1)}%</span>
        </div>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(percentage, 100)}%` }} />
      </div>
    </div>
  );
}

export default function RegularFees() {
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [month, setMonth] = useState("");
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState({});
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [classFilter, setClassFilter] = useState("All");

  useEffect(() => {
    if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
      router.replace("/adminlogin");
      return;
    }

    const savedStudents = readStorage(STUDENTS_KEY, demoStudents);
    const savedPayments = readStorage(PAYMENTS_KEY, demoPayments);

    setStudents(Array.isArray(savedStudents) ? savedStudents : demoStudents);
    setPayments(savedPayments && typeof savedPayments === "object" ? savedPayments : demoPayments);

    if (!localStorage.getItem(STUDENTS_KEY)) {
      localStorage.setItem(STUDENTS_KEY, JSON.stringify(demoStudents));
    }
    if (!localStorage.getItem(PAYMENTS_KEY)) {
      localStorage.setItem(PAYMENTS_KEY, JSON.stringify(demoPayments));
    }

    setMonth(getCurrentMonth());
    setAuthChecked(true);
  }, [router]);

  useEffect(() => {
    if (!authChecked) return;

    const refreshData = () => {
      const latestStudents = readStorage(STUDENTS_KEY, []);
      const latestPayments = readStorage(PAYMENTS_KEY, {});
      setStudents(Array.isArray(latestStudents) ? latestStudents : []);
      setPayments(latestPayments && typeof latestPayments === "object" ? latestPayments : {});
    };

    window.addEventListener("storage", refreshData);
    window.addEventListener("scholarpoint-data-change", refreshData);
    return () => {
      window.removeEventListener("storage", refreshData);
      window.removeEventListener("scholarpoint-data-change", refreshData);
    };
  }, [authChecked]);

  const handleLogout = () => {
    sessionStorage.removeItem("scholarpoint_admin");
    router.replace("/adminlogin");
  };

  const due = useMemo(() => {
    if (!month) return [];
    return students
      .filter((s) => isActive(s) && studentJoined(s) <= month)
      .map((s) => ({
        ...s,
        name: studentName(s),
        cls: studentClass(s),
        fee: studentFee(s),
        payment: payments[`${month}:${s.id}`] || null,
      }));
  }, [students, payments, month]);

  const paid = due.filter((s) => Boolean(s.payment));
  const unpaid = due.filter((s) => !s.payment);
  const totalDue = due.reduce((sum, s) => sum + s.fee, 0);
  const totalPaid = paid.reduce((sum, s) => sum + s.fee, 0);
  const cashReceived = paid.filter((s) => s.payment.mode === "Cash").reduce((sum, s) => sum + s.fee, 0);
  const upiReceived = paid.filter((s) => s.payment.mode === "UPI").reduce((sum, s) => sum + s.fee, 0);
  const bankReceived = paid.filter((s) => s.payment.mode === "Bank Transfer").reduce((sum, s) => sum + s.fee, 0);
  const pending = Math.max(totalDue - totalPaid, 0);
  const collectionPercentage = totalDue > 0 ? (totalPaid / totalDue) * 100 : 0;

  const classOptions = [...new Set(due.map((s) => s.cls).filter(Boolean))].sort();

  const visible = due.filter((s) => {
    const matchesName = s.name.toLowerCase().includes(query.trim().toLowerCase());
    const matchesStatus =
      status === "All" ||
      (status === "Paid" && Boolean(s.payment)) ||
      (status === "Unpaid" && !s.payment);
    const matchesClass = classFilter === "All" || s.cls === classFilter;
    return matchesName && matchesStatus && matchesClass;
  });

  const generatePDF = async () => {
    try {
      const { default: jsPDF } = await import("jspdf");
      await import("jspdf-autotable");
      const doc = new jsPDF("p", "mm", "a4");
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 14;

      doc.setFillColor(8, 43, 76);
      doc.rect(0, 0, pageWidth, 38, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.text("SCHOLAR POINT", margin, 16);
      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");
      doc.text("REGULAR FEES - MONTHLY REPORT", margin, 25);
      doc.setFontSize(10);
      doc.text(`Month: ${formatMonth(month)}`, margin, 32);

      doc.setTextColor(80, 80, 80);
      doc.setFontSize(9);
      doc.text(`Generated on: ${formatDate(getTodayDate())}`, pageWidth - margin, 46, { align: "right" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(8, 43, 76);
      doc.text("Monthly Collection Summary", margin, 55);

      doc.autoTable({
        startY: 61,
        head: [["Description", "Amount / Count"]],
        body: [
          ["Total Students", String(due.length)],
          ["Paid Students", String(paid.length)],
          ["Unpaid Students", String(unpaid.length)],
          ["Total Fee Due", inr(totalDue)],
          ["Total Received", inr(totalPaid)],
          ["Cash Received", inr(cashReceived)],
          ["UPI Received", inr(upiReceived)],
          ["Bank Transfer Received", inr(bankReceived)],
          ["Pending Amount", inr(pending)],
          ["Collection Percentage", `${collectionPercentage.toFixed(1)}%`],
        ],
        theme: "grid",
        styles: { fontSize: 9, cellPadding: 2.5 },
        headStyles: { fillColor: [8, 43, 76], textColor: 255 },
        columnStyles: { 1: { halign: "right" } },
        margin: { left: margin, right: margin },
      });

      let y = doc.lastAutoTable.finalY + 13;
      if (y > 245) {
        doc.addPage();
        y = 20;
      }

      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(8, 43, 76);
      doc.text("Payment Mode Distribution", margin, y);

      const chartItems = [
        { name: "Cash", amount: cashReceived, color: [8, 43, 76] },
        { name: "UPI", amount: upiReceived, color: [229, 160, 0] },
        { name: "Bank Transfer", amount: bankReceived, color: [16, 130, 90] },
      ];
      const maxAmount = Math.max(totalPaid, 1);

      chartItems.forEach((item, index) => {
        const rowY = y + 9 + index * 13;
        const barWidth = (item.amount / maxAmount) * 105;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(60, 60, 60);
        doc.text(item.name, margin, rowY + 4);
        doc.setFillColor(235, 238, 242);
        doc.roundedRect(margin + 35, rowY, 105, 6, 2, 2, "F");
        doc.setFillColor(...item.color);
        if (barWidth > 0) doc.roundedRect(margin + 35, rowY, Math.max(barWidth, 1), 6, 2, 2, "F");
        doc.setTextColor(50, 50, 50);
        doc.text(inr(item.amount), pageWidth - margin, rowY + 4, { align: "right" });
      });

      const recordsStartY = y + 48;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(8, 43, 76);
      doc.text("Complete Student Fee Records", margin, recordsStartY);

      const recordRows = due.map((s, index) => [
        String(index + 1),
        s.name,
        s.cls,
        inr(s.fee),
        s.payment ? "Paid" : "Unpaid",
        s.payment?.mode || "-",
        s.payment ? formatDate(s.payment.date) : "-",
      ]);

      doc.autoTable({
        startY: recordsStartY + 5,
        head: [["No.", "Student Name", "Class", "Fee", "Status", "Payment Mode", "Payment Date"]],
        body: recordRows.length ? recordRows : [["-", "No records found", "-", "-", "-", "-", "-"]],
        theme: "striped",
        styles: { fontSize: 7.5, cellPadding: 2, overflow: "linebreak" },
        headStyles: { fillColor: [8, 43, 76], textColor: 255, fontSize: 7.5 },
        alternateRowStyles: { fillColor: [245, 247, 250] },
        columnStyles: {
          0: { cellWidth: 9 },
          1: { cellWidth: 36 },
          2: { cellWidth: 17 },
          3: { cellWidth: 23 },
          4: { cellWidth: 18 },
          5: { cellWidth: 30 },
          6: { cellWidth: 25 },
        },
        margin: { left: margin, right: margin },
      });

      const pageCount = doc.internal.getNumberOfPages();
      for (let page = 1; page <= pageCount; page++) {
        doc.setPage(page);
        const pageHeight = doc.internal.pageSize.getHeight();
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(120, 120, 120);
        doc.text(`ScholarPoint | ${formatMonth(month)} Fee Report`, margin, pageHeight - 8);
        doc.text(`Page ${page} of ${pageCount}`, pageWidth - margin, pageHeight - 8, { align: "right" });
      }

      doc.save(`ScholarPoint_Regular_Fees_${month}.pdf`);
    } catch (error) {
      console.error("PDF generation error:", error);
      alert("PDF generate nahi ho paya. Please check jspdf and jspdf-autotable installation.");
    }
  };

  if (!authChecked || !month) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-[#E5A000]" />
          <p className="mt-4 text-sm font-medium text-slate-500">Loading Regular Fees...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar onLogout={handleLogout} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <main className="min-h-screen md:ml-64">
        <Navbar onLogout={handleLogout} onMenuClick={() => setMobileOpen(true)} />

        <section className="space-y-6 p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <div className="flex flex-col gap-4 rounded-2xl bg-[#082B4C] p-6 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-extrabold">Regular Fees</h1>
              <p className="mt-1 text-sm text-blue-100">Monthly fee collection and payment records</p>
              <p className="mt-2 text-xs text-blue-200">{paid.length} of {due.length} students have paid</p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <label className="text-sm text-blue-100">
                Select Fee Month
                <input
                  type="month"
                  className={`${field} mt-1 min-w-[175px] text-slate-700`}
                  value={month}
                  onChange={(e) => e.target.value && setMonth(e.target.value)}
                />
              </label>

              <button
                onClick={generatePDF}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#E5A000] px-4 py-2.5 text-sm font-bold text-[#082B4C] shadow-sm transition hover:bg-yellow-400"
              >
                <FileDown size={18} /> Generate PDF Report
              </button>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard title="Total Fee Due" value={totalDue} icon={IndianRupee} color="text-[#082B4C]" subtitle={`${due.length} students`} />
            <SummaryCard title="Total Received" value={totalPaid} icon={Wallet} color="text-emerald-700" subtitle={`${paid.length} students paid`} />
            <SummaryCard title="Pending Amount" value={pending} icon={Clock3} color="text-red-600" subtitle={`${unpaid.length} students unpaid`} />
            <SummaryCard title="Collection" value={collectionPercentage} icon={Users} color="text-amber-600" subtitle="Collection percentage" suffix="%" />
          </div>

          {/* Payment Mode Summary */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <SummaryCard title="Cash Received" value={cashReceived} icon={Banknote} color="text-[#082B4C]" subtitle="Cash payments" />
            <SummaryCard title="UPI Received" value={upiReceived} icon={Smartphone} color="text-emerald-700" subtitle="UPI payments" />
            <SummaryCard title="Bank Transfer" value={bankReceived} icon={CreditCard} color="text-blue-700" subtitle="Bank transfer payments" />
          </div>

          {/* Student Payment Records */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5">
              <h2 className="text-lg font-bold text-[#082B4C]">Student Payment Records</h2>
              <p className="mt-1 text-xs text-slate-500">{formatMonth(month)} - Payment details</p>
            </div>

            <div className="grid gap-3 p-4 md:grid-cols-3">
              <div className="relative">
                <Search size={18} className="absolute left-3 top-3 text-slate-400" />
                <input
                  className={`${field} pl-10`}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search student name"
                />
              </div>

              <select className={field} value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
                <option value="All">All Classes</option>
                {classOptions.map((cls) => <option key={cls} value={cls}>{cls}</option>)}
              </select>

              <select className={field} value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="All">All Students</option>
                <option value="Paid">Paid Students</option>
                <option value="Unpaid">Unpaid Students</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-y bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-4 font-bold">Student</th>
                    <th className="px-4 py-4 font-bold">Class</th>
                    <th className="px-4 py-4 font-bold">Monthly Fee</th>
                    <th className="px-4 py-4 font-bold">Fee Status</th>
                    <th className="px-4 py-4 font-bold">Payment Mode</th>
                    <th className="px-4 py-4 font-bold">Payment Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {visible.map((student) => (
                    <tr key={student.id} className="transition hover:bg-amber-50/50">
                      <td className="px-4 py-4 font-semibold text-[#082B4C]">{student.name}</td>
                      <td className="px-4 py-4 text-slate-600">{student.cls}</td>
                      <td className="px-4 py-4 font-semibold text-slate-700">{inr(student.fee)}</td>
                      <td className="px-4 py-4">
                        {student.payment ? (
                          <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-700">Paid</span>
                        ) : (
                          <span className="rounded-full bg-red-100 px-3 py-1.5 text-xs font-bold text-red-700">Unpaid</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        {student.payment ? (
                          <span className={`inline-flex rounded-lg px-3 py-1.5 text-xs font-bold ${
                            student.payment.mode === "Cash"
                              ? "bg-blue-50 text-blue-700"
                              : student.payment.mode === "UPI"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-emerald-50 text-emerald-700"
                          }`}>
                            {student.payment.mode}
                          </span>
                        ) : <span className="text-slate-400">-</span>}
                      </td>
                      <td className="px-4 py-4 text-slate-600">
                        {student.payment ? formatDate(student.payment.date) : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {visible.length === 0 && (
              <div className="p-10 text-center">
                <Users size={32} className="mx-auto text-slate-300" />
                <p className="mt-3 text-sm font-semibold text-slate-500">No student records found.</p>
                <p className="mt-1 text-xs text-slate-400">Try changing the month or filters.</p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 border-t bg-slate-50 p-5 sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">Total Students</p>
                <p className="mt-1 text-xl font-extrabold text-[#082B4C]">{due.length}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Paid Students</p>
                <p className="mt-1 text-xl font-extrabold text-emerald-700">{paid.length}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Unpaid Students</p>
                <p className="mt-1 text-xl font-extrabold text-red-600">{unpaid.length}</p>
              </div>
            </div>
          </div>

          {/* CHARTS ARE NOW BELOW STUDENT PAYMENT RECORDS */}

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Fee Collection Overview */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5">
                <h2 className="text-lg font-bold text-[#082B4C]">Fee Collection Overview</h2>
                <p className="mt-1 text-xs text-slate-500">Received amount compared with pending amount</p>
              </div>

              <div className="space-y-5">
                <div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="font-semibold text-slate-600">Received</span>
                    <span className="font-bold text-emerald-700">{inr(totalPaid)}</span>
                  </div>
                  <div className="h-5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${Math.min(collectionPercentage, 100)}%` }} />
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="font-semibold text-slate-600">Pending</span>
                    <span className="font-bold text-red-600">{inr(pending)}</span>
                  </div>
                  <div className="h-5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-red-400 transition-all"
                      style={{ width: `${totalDue > 0 ? Math.min((pending / totalDue) * 100, 100) : 0}%` }}
                    />
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">Collection progress</span>
                    <span className="text-2xl font-extrabold text-[#082B4C]">{collectionPercentage.toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Mode Distribution */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5">
                <h2 className="text-lg font-bold text-[#082B4C]">Payment Mode Distribution</h2>
                <p className="mt-1 text-xs text-slate-500">Collection breakup by payment method</p>
              </div>

              <div className="space-y-5">
                <PaymentBar label="Cash" amount={cashReceived} total={totalPaid} color="bg-[#082B4C]" icon={Banknote} />
                <PaymentBar label="UPI" amount={upiReceived} total={totalPaid} color="bg-[#E5A000]" icon={Smartphone} />
                <PaymentBar label="Bank Transfer" amount={bankReceived} total={totalPaid} color="bg-emerald-600" icon={CreditCard} />
              </div>

              <div className="mt-6 rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">Total Collection</p>
                <p className="mt-1 text-2xl font-extrabold text-[#082B4C]">{inr(totalPaid)}</p>
              </div>
            </div>
          </div>

          {/* PDF Report Section */}
          <div className="flex flex-col gap-4 rounded-2xl border border-[#E5A000]/30 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold text-[#082B4C]">Download Monthly Fee Report</h2>
              <p className="mt-1 text-sm text-slate-500">
                Generate a PDF containing collection summary, payment mode chart and all paid and unpaid student records for {formatMonth(month)}.
              </p>
            </div>
            <button
              onClick={generatePDF}
              className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#082B4C] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#10436E]"
            >
              <FileDown size={18} /> Generate PDF
            </button>
          </div>

          <p className="text-xs text-slate-400">
            This page displays payment records only. Payment updates should be made from the designated payment-entry page.
          </p>
        </section>
      </main>
    </div>
  );
}
