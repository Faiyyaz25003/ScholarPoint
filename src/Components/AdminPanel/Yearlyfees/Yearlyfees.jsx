
// "use client";

// import { useEffect, useMemo, useState } from "react";
// import { useRouter } from "next/navigation";
// import {
//   FileDown,
//   IndianRupee,
//   Users,
//   Wallet,
//   Clock3,
//   CreditCard,
//   Banknote,
//   Smartphone,
//   Search,
// } from "lucide-react";
// import {
//   ResponsiveContainer,
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   Tooltip,
// } from "recharts";

// const STUDENTS_KEY = "scholarpoint_students_v1";
// const PAYMENTS_KEY = "scholarpoint_payments_v1";

// const MONTH_NAMES = [
//   "January", "February", "March", "April", "May", "June",
//   "July", "August", "September", "October", "November", "December",
// ];

// const demoStudents = [
//   { id: 1, name: "Aarav Sharma", cls: "10th", fee: 1500, joined: "2026-06", active: true },
//   { id: 2, name: "Priya Patel", cls: "9th", fee: 1200, joined: "2026-06", active: true },
//   { id: 3, name: "Rohan Gupta", cls: "10th", fee: 1500, joined: "2026-07", active: true },
//   { id: 4, name: "Sneha Joshi", cls: "8th", fee: 1000, joined: "2026-11", active: true },
//   { id: 6, name: "Ananya Singh", cls: "8th", fee: 1000, joined: "2026-12", active: true },
// ];

// const demoPayments = {
//   "2026-12:1": { mode: "Cash", date: "2026-12-05" },
//   "2026-12:3": { mode: "UPI", date: "2026-12-08" },
//   "2026-12:4": { mode: "Bank Transfer", date: "2026-12-10" },
// };

// const field =
//   "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#E5A000] focus:ring-2 focus:ring-[#E5A000]/20";

// const inr = (amount) =>
//   `₹${Number(amount || 0).toLocaleString("en-IN")}`;

// const readStorage = (key, fallback) => {
//   try {
//     const value = localStorage.getItem(key);
//     return value ? JSON.parse(value) : fallback;
//   } catch {
//     return fallback;
//   }
// };

// const studentName = (s) =>
//   s.name || s.studentName || "Unnamed Student";

// const studentClass = (s) =>
//   s.cls || s.class || s.standard || "-";

// const studentFee = (s) =>
//   Number(s.fee ?? s.monthlyFee ?? s.fees ?? 0);

// const studentJoined = (s) => {
//   const value =
//     s.joined || s.admissionDate || s.joiningDate || "";

//   if (/^\d{4}-\d{2}/.test(value)) {
//     return value.slice(0, 7);
//   }

//   const parts = String(value).split("/");

//   if (parts.length === 3) {
//     return `${parts[2]}-${parts[1].padStart(2, "0")}`;
//   }

//   return "0000-00";
// };

// const isActive = (s) =>
//   s.active !== false &&
//   s.status !== "Left" &&
//   s.studentStatus !== "Left";

// const getCurrentYear = () =>
//   new Intl.DateTimeFormat("en", {
//     timeZone: "Asia/Kolkata",
//     year: "numeric",
//   }).format(new Date());

// const monthKey = (year, index) =>
//   `${year}-${String(index + 1).padStart(2, "0")}`;

// function SummaryCard({
//   title,
//   value,
//   icon: Icon,
//   color,
//   subtitle,
//   suffix = "",
// }) {
//   return (
//     <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
//       <div className="flex items-center justify-between gap-3">
//         <div>
//           <p className="text-sm font-medium text-slate-500">
//             {title}
//           </p>

//           <h3 className={`mt-2 text-2xl font-extrabold ${color}`}>
//             {suffix
//               ? `${Number(value || 0).toFixed(1)}${suffix}`
//               : inr(value)}
//           </h3>

//           {subtitle && (
//             <p className="mt-1 text-xs text-slate-400">
//               {subtitle}
//             </p>
//           )}
//         </div>

//         <div className="rounded-xl bg-slate-100 p-3">
//           <Icon size={23} className={color} />
//         </div>
//       </div>
//     </div>
//   );
// }

// function PaymentBar({
//   label,
//   amount,
//   total,
//   color,
//   icon: Icon,
// }) {
//   const percentage =
//     total > 0 ? (amount / total) * 100 : 0;

//   return (
//     <div className="space-y-2">
//       <div className="flex items-center justify-between gap-3">
//         <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
//           <Icon size={17} />
//           {label}
//         </div>

//         <div className="text-right">
//           <span className="text-sm font-bold text-slate-800">
//             {inr(amount)}
//           </span>

//           <span className="ml-2 text-xs text-slate-400">
//             {percentage.toFixed(1)}%
//           </span>
//         </div>
//       </div>

//       <div className="h-3 overflow-hidden rounded-full bg-slate-100">
//         <div
//           className={`h-full rounded-full ${color}`}
//           style={{
//             width: `${Math.min(percentage, 100)}%`,
//           }}
//         />
//       </div>
//     </div>
//   );
// }

// export default function YearlyFees() {
//   const router = useRouter();

//   const [authChecked, setAuthChecked] = useState(false);
//   const [students, setStudents] = useState([]);
//   const [payments, setPayments] = useState({});
//   const [year, setYear] = useState("");
//   const [query, setQuery] = useState("");
//   const [cls, setCls] = useState("All");

//   // Authentication and initial data
//   useEffect(() => {
//     if (
//       sessionStorage.getItem("scholarpoint_admin") !== "true"
//     ) {
//       router.replace("/adminlogin");
//       return;
//     }

//     const savedStudents = readStorage(
//       STUDENTS_KEY,
//       demoStudents
//     );

//     const savedPayments = readStorage(
//       PAYMENTS_KEY,
//       demoPayments
//     );

//     setStudents(
//       Array.isArray(savedStudents)
//         ? savedStudents
//         : demoStudents
//     );

//     setPayments(
//       savedPayments &&
//       typeof savedPayments === "object"
//         ? savedPayments
//         : demoPayments
//     );

//     if (!localStorage.getItem(STUDENTS_KEY)) {
//       localStorage.setItem(
//         STUDENTS_KEY,
//         JSON.stringify(demoStudents)
//       );
//     }

//     if (!localStorage.getItem(PAYMENTS_KEY)) {
//       localStorage.setItem(
//         PAYMENTS_KEY,
//         JSON.stringify(demoPayments)
//       );
//     }

//     setYear(getCurrentYear());
//     setAuthChecked(true);
//   }, [router]);

//   // Refresh shared data
//   useEffect(() => {
//     if (!authChecked) return;

//     const refreshData = () => {
//       const latestStudents = readStorage(
//         STUDENTS_KEY,
//         []
//       );

//       const latestPayments = readStorage(
//         PAYMENTS_KEY,
//         {}
//       );

//       setStudents(
//         Array.isArray(latestStudents)
//           ? latestStudents
//           : []
//       );

//       setPayments(
//         latestPayments &&
//         typeof latestPayments === "object"
//           ? latestPayments
//           : {}
//       );
//     };

//     window.addEventListener("storage", refreshData);

//     window.addEventListener(
//       "scholarpoint-data-change",
//       refreshData
//     );

//     return () => {
//       window.removeEventListener(
//         "storage",
//         refreshData
//       );

//       window.removeEventListener(
//         "scholarpoint-data-change",
//         refreshData
//       );
//     };
//   }, [authChecked]);

//   // Student-wise yearly records
//   const records = useMemo(() => {
//     if (!year) return [];

//     return students
//       .filter(isActive)
//       .map((student) => {
//         const joined = studentJoined(student);

//         const eligibleMonths = MONTH_NAMES
//           .map((month, index) => ({
//             month,
//             key: monthKey(year, index),
//           }))
//           .filter((item) => item.key >= joined);

//         let cash = 0;
//         let upi = 0;
//         let bank = 0;
//         let paidMonths = 0;

//         eligibleMonths.forEach(({ key }) => {
//           const payment =
//             payments[`${key}:${student.id}`];

//           if (!payment) return;

//           if (payment.mode === "Cash") {
//             cash += studentFee(student);
//           } else if (payment.mode === "UPI") {
//             upi += studentFee(student);
//           } else if (
//             payment.mode === "Bank Transfer"
//           ) {
//             bank += studentFee(student);
//           } else {
//             return;
//           }

//           paidMonths += 1;
//         });

//         const total =
//           studentFee(student) * eligibleMonths.length;

//         const paid = cash + upi + bank;

//         return {
//           id: student.id,
//           name: studentName(student),
//           cls: studentClass(student),
//           fee: studentFee(student),
//           months: eligibleMonths.length,
//           cash,
//           upi,
//           bank,
//           total,
//           paid,
//           balance: Math.max(total - paid, 0),
//           paidMonths,
//         };
//       });
//   }, [students, payments, year]);

//   // Search and class filter
//   const visible = useMemo(
//     () =>
//       records.filter(
//         (student) =>
//           student.name
//             .toLowerCase()
//             .includes(query.trim().toLowerCase()) &&
//           (cls === "All" || student.cls === cls)
//       ),
//     [records, query, cls]
//   );

//   // Totals
//   const totals = useMemo(
//     () =>
//       visible.reduce(
//         (sum, student) => ({
//           students: sum.students + 1,
//           months: sum.months + student.months,
//           cash: sum.cash + student.cash,
//           upi: sum.upi + student.upi,
//           bank: sum.bank + student.bank,
//           paid: sum.paid + student.paid,
//           unpaid: sum.unpaid + student.balance,
//           total: sum.total + student.total,
//         }),
//         {
//           students: 0,
//           months: 0,
//           cash: 0,
//           upi: 0,
//           bank: 0,
//           paid: 0,
//           unpaid: 0,
//           total: 0,
//         }
//       ),
//     [visible]
//   );

//   const collectionPercentage =
//     totals.total > 0
//       ? (totals.paid / totals.total) * 100
//       : 0;

//   const chartData = [...visible]
//     .sort((a, b) => b.total - a.total)
//     .slice(0, 8);

//   // Generate PDF
//   const generatePDF = async () => {
//     try {
//       const { default: jsPDF } = await import("jspdf");

//       const autoTableModule = await import(
//         "jspdf-autotable"
//       );

//       const autoTable = autoTableModule.default;

//       const doc = new jsPDF("l", "mm", "a4");

//       const pageWidth =
//         doc.internal.pageSize.getWidth();

//       const margin = 14;

//       doc.setFillColor(8, 43, 76);
//       doc.rect(0, 0, pageWidth, 38, "F");

//       doc.setTextColor(255, 255, 255);
//       doc.setFont("helvetica", "bold");
//       doc.setFontSize(20);

//       doc.text("SCHOLAR POINT", margin, 16);

//       doc.setFontSize(11);
//       doc.setFont("helvetica", "normal");

//       doc.text("YEARLY FEES REPORT", margin, 25);

//       doc.setFontSize(10);
//       doc.text(`Year: ${year}`, margin, 32);

//       doc.setTextColor(8, 43, 76);
//       doc.setFont("helvetica", "bold");
//       doc.setFontSize(13);

//       doc.text(
//         "Annual Collection Summary",
//         margin,
//         49
//       );

//       autoTable(doc, {
//         startY: 55,

//         head: [["Description", "Amount / Count"]],

//         body: [
//           ["Total Students", String(totals.students)],
//           ["Total Student-Months", String(totals.months)],
//           ["Cash Received", inr(totals.cash)],
//           ["UPI Received", inr(totals.upi)],
//           [
//             "Bank Transfer Received",
//             inr(totals.bank),
//           ],
//           ["Total Received", inr(totals.paid)],
//           ["Total Unpaid", inr(totals.unpaid)],
//           ["Total Fee Due", inr(totals.total)],
//           [
//             "Collection Percentage",
//             `${collectionPercentage.toFixed(1)}%`,
//           ],
//         ],

//         theme: "grid",

//         styles: {
//           fontSize: 9,
//           cellPadding: 2.5,
//         },

//         headStyles: {
//           fillColor: [8, 43, 76],
//           textColor: 255,
//         },

//         columnStyles: {
//           1: { halign: "right" },
//         },

//         margin: {
//           left: margin,
//           right: margin,
//         },
//       });

//       autoTable(doc, {
//         startY: doc.lastAutoTable.finalY + 8,

//         head: [[
//           "Student",
//           "Class",
//           "Monthly Fee",
//           "Months",
//           "Cash",
//           "UPI",
//           "Bank Transfer",
//           "Total Paid",
//           "Balance",
//           "Total Due",
//         ]],

//         body: visible.map((s) => [
//           s.name,
//           s.cls,
//           inr(s.fee),
//           String(s.months),
//           inr(s.cash),
//           inr(s.upi),
//           inr(s.bank),
//           inr(s.paid),
//           inr(s.balance),
//           inr(s.total),
//         ]),

//         theme: "striped",

//         styles: {
//           fontSize: 7.5,
//           cellPadding: 2,
//         },

//         headStyles: {
//           fillColor: [8, 43, 76],
//           textColor: 255,
//         },

//         margin: {
//           left: margin,
//           right: margin,
//         },
//       });

//       const pageCount =
//         doc.internal.getNumberOfPages();

//       for (
//         let page = 1;
//         page <= pageCount;
//         page++
//       ) {
//         doc.setPage(page);

//         const pageHeight =
//           doc.internal.pageSize.getHeight();

//         doc.setFont("helvetica", "normal");
//         doc.setFontSize(8);
//         doc.setTextColor(120, 120, 120);

//         doc.text(
//           `ScholarPoint | Yearly Fees ${year}`,
//           margin,
//           pageHeight - 8
//         );

//         doc.text(
//           `Page ${page} of ${pageCount}`,
//           pageWidth - margin,
//           pageHeight - 8,
//           { align: "right" }
//         );
//       }

//       doc.save(
//         `ScholarPoint_Yearly_Fees_${year}.pdf`
//       );
//     } catch (error) {
//       console.error("PDF generation error:", error);

//       alert(
//         "PDF generate nahi ho paya. Please check jspdf and jspdf-autotable installation."
//       );
//     }
//   };

//   if (!authChecked || !year) {
//     return (
//       <div className="flex min-h-screen items-center justify-center bg-slate-100">
//         <div className="text-center">
//           <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-[#E5A000]" />

//           <p className="mt-4 text-sm font-medium text-slate-500">
//             Loading Yearly Fees...
//           </p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-slate-100">
//       <section className="space-y-6 p-4 sm:p-6 lg:p-8">

//         {/* Header */}
//         <div className="flex flex-col gap-4 rounded-2xl bg-[#082B4C] p-6 text-white sm:flex-row sm:items-center sm:justify-between">
//           <div>
//             <h1 className="text-2xl font-extrabold">
//               Yearly Fees
//             </h1>

//             <p className="mt-1 text-sm text-blue-100">
//               Annual student fee collection overview
//             </p>

//             <p className="mt-2 text-xs text-blue-200">
//               {inr(totals.paid)} collected,{" "}
//               {inr(totals.unpaid)} pending in {year}
//             </p>
//           </div>

//           <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
//             <label className="text-sm text-blue-100">
//               Select Year

//               <select
//                 value={year}
//                 onChange={(e) => setYear(e.target.value)}
//                 className={`${field} mt-1 min-w-[130px]`}
//               >
//                 {[
//                   String(Number(getCurrentYear()) - 2),
//                   String(Number(getCurrentYear()) - 1),
//                   getCurrentYear(),
//                 ].map((item) => (
//                   <option key={item} value={item}>
//                     {item}
//                   </option>
//                 ))}
//               </select>
//             </label>

//             <button
//               onClick={generatePDF}
//               className="flex items-center justify-center gap-2 rounded-xl bg-[#E5A000] px-4 py-2.5 text-sm font-bold text-[#082B4C] shadow-sm transition hover:bg-yellow-400"
//             >
//               <FileDown size={18} />
//               Generate PDF Report
//             </button>
//           </div>
//         </div>

//         {/* Summary Cards */}
//         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
//           <SummaryCard
//             title="Total Fee Due"
//             value={totals.total}
//             icon={IndianRupee}
//             color="text-[#082B4C]"
//             subtitle={`${totals.students} students`}
//           />

//           <SummaryCard
//             title="Total Received"
//             value={totals.paid}
//             icon={Wallet}
//             color="text-emerald-700"
//             subtitle="Across selected year"
//           />

//           <SummaryCard
//             title="Pending Amount"
//             value={totals.unpaid}
//             icon={Clock3}
//             color="text-red-600"
//             subtitle="Unpaid fee amount"
//           />

//           <SummaryCard
//             title="Collection"
//             value={collectionPercentage}
//             icon={Users}
//             color="text-amber-600"
//             subtitle="Annual collection percentage"
//             suffix="%"
//           />
//         </div>

//         {/* Payment Mode Summary */}
//         <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
//           <SummaryCard
//             title="Cash Received"
//             value={totals.cash}
//             icon={Banknote}
//             color="text-[#082B4C]"
//             subtitle="Cash payments"
//           />

//           <SummaryCard
//             title="UPI Received"
//             value={totals.upi}
//             icon={Smartphone}
//             color="text-emerald-700"
//             subtitle="UPI payments"
//           />

//           <SummaryCard
//             title="Bank Transfer"
//             value={totals.bank}
//             icon={CreditCard}
//             color="text-blue-700"
//             subtitle="Bank transfer payments"
//           />
//         </div>

//         {/* Yearly Student Fee Records */}
//         <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
//           <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
//             <div>
//               <h2 className="text-lg font-bold text-[#082B4C]">
//                 Yearly Student Fee Records
//               </h2>

//               <p className="mt-1 text-xs text-slate-500">
//                 Student-wise fee, payment and pending details for {year}
//               </p>
//             </div>

//             <div className="flex flex-col gap-3 sm:flex-row">
//               <div className="relative">
//                 <Search
//                   size={18}
//                   className="absolute left-3 top-2.5 text-slate-400"
//                 />

//                 <input
//                   className={`${field} min-w-[210px] pl-10`}
//                   value={query}
//                   onChange={(e) => setQuery(e.target.value)}
//                   placeholder="Search student name"
//                   aria-label="Search student"
//                 />
//               </div>

//               <select
//                 className={`${field} sm:min-w-[130px]`}
//                 value={cls}
//                 onChange={(e) => setCls(e.target.value)}
//                 aria-label="Filter by class"
//               >
//                 <option value="All">All classes</option>

//                 {[
//                   ...new Set(
//                     records
//                       .map((s) => s.cls)
//                       .filter((v) => v && v !== "-")
//                   ),
//                 ]
//                   .sort()
//                   .map((item) => (
//                     <option key={item} value={item}>
//                       {item}
//                     </option>
//                   ))}
//               </select>
//             </div>
//           </div>

//           {/* Table */}
//           <div className="overflow-x-auto">
//             <table className="w-full min-w-[1050px] text-left text-sm tabular-nums">
//               <thead className="border-y bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
//                 <tr>
//                   {[
//                     "Student",
//                     "Class",
//                     "Monthly Fee",
//                     "Months",
//                     "Total Due",
//                     "Cash",
//                     "UPI",
//                     "Bank Transfer",
//                     "Total Paid",
//                     "Balance",
//                   ].map((heading) => (
//                     <th
//                       key={heading}
//                       className="px-4 py-4 font-bold"
//                     >
//                       {heading}
//                     </th>
//                   ))}
//                 </tr>
//               </thead>

//               <tbody className="divide-y divide-slate-100">
//                 {visible.map((s) => (
//                   <tr
//                     key={s.id}
//                     className="transition hover:bg-amber-50/50"
//                   >
//                     <td className="px-4 py-4 font-semibold text-[#082B4C]">
//                       {s.name}
//                     </td>

//                     <td className="px-4 py-4 text-slate-600">
//                       {s.cls}
//                     </td>

//                     <td className="px-4 py-4 text-slate-600">
//                       {inr(s.fee)}
//                     </td>

//                     <td className="px-4 py-4 text-slate-600">
//                       {s.months}
//                     </td>

//                     <td className="px-4 py-4 font-semibold text-[#082B4C]">
//                       {inr(s.total)}
//                     </td>

//                     <td className="px-4 py-4 text-slate-600">
//                       {inr(s.cash)}
//                     </td>

//                     <td className="px-4 py-4 text-slate-600">
//                       {inr(s.upi)}
//                     </td>

//                     <td className="px-4 py-4 text-slate-600">
//                       {inr(s.bank)}
//                     </td>

//                     <td className="px-4 py-4 font-semibold text-emerald-700">
//                       {inr(s.paid)}
//                     </td>

//                     <td
//                       className={`px-4 py-4 font-semibold ${
//                         s.balance
//                           ? "text-red-600"
//                           : "text-slate-500"
//                       }`}
//                     >
//                       {s.balance
//                         ? inr(s.balance)
//                         : "Cleared"}
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>

//           {visible.length === 0 && (
//             <p className="p-8 text-center text-sm text-slate-500">
//               No students found. Change the search or class.
//             </p>
//           )}

//           <div className="border-t bg-slate-50 px-5 py-4 text-xs text-slate-500">
//             Showing {visible.length} of {records.length} students
//           </div>
//         </div>

//         {/* Charts */}
//         <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

//           {/* Student Fee Overview */}
//           <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
//             <div className="mb-5">
//               <h2 className="text-lg font-bold text-[#082B4C]">
//                 Yearly Student Fee Overview
//               </h2>

//               <p className="mt-1 text-xs text-slate-500">
//                 Total paid and pending fees for students in {year}
//               </p>
//             </div>

//             <div className="h-64">
//               <ResponsiveContainer width="100%" height="100%">
//                 <BarChart data={chartData}>
//                   <XAxis
//                     dataKey="name"
//                     tickLine={false}
//                     fontSize={10}
//                     interval={0}
//                     angle={-15}
//                     textAnchor="end"
//                     height={55}
//                   />

//                   <YAxis
//                     tickFormatter={(value) =>
//                       `₹${value / 1000}k`
//                     }
//                     tickLine={false}
//                     axisLine={false}
//                     fontSize={12}
//                     width={55}
//                   />

//                   <Tooltip
//                     formatter={(value) => inr(value)}
//                   />

//                   <Bar
//                     dataKey="paid"
//                     name="Paid"
//                     fill="#082B4C"
//                     radius={[5, 5, 0, 0]}
//                   />

//                   <Bar
//                     dataKey="balance"
//                     name="Unpaid"
//                     fill="#E5A000"
//                     radius={[5, 5, 0, 0]}
//                   />
//                 </BarChart>
//               </ResponsiveContainer>
//             </div>
//           </div>

//           {/* Payment Mode Distribution */}
//           <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
//             <div className="mb-5">
//               <h2 className="text-lg font-bold text-[#082B4C]">
//                 Payment Mode Distribution
//               </h2>

//               <p className="mt-1 text-xs text-slate-500">
//                 Annual collection breakup by payment method
//               </p>
//             </div>

//             <div className="space-y-5">
//               <PaymentBar
//                 label="Cash"
//                 amount={totals.cash}
//                 total={totals.paid}
//                 color="bg-[#082B4C]"
//                 icon={Banknote}
//               />

//               <PaymentBar
//                 label="UPI"
//                 amount={totals.upi}
//                 total={totals.paid}
//                 color="bg-[#E5A000]"
//                 icon={Smartphone}
//               />

//               <PaymentBar
//                 label="Bank Transfer"
//                 amount={totals.bank}
//                 total={totals.paid}
//                 color="bg-emerald-600"
//                 icon={CreditCard}
//               />
//             </div>

//             <div className="mt-6 rounded-xl bg-slate-50 p-4">
//               <p className="text-xs font-medium text-slate-500">
//                 Total Annual Collection
//               </p>

//               <p className="mt-1 text-2xl font-extrabold text-[#082B4C]">
//                 {inr(totals.paid)}
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* PDF Report */}
//         <div className="flex flex-col gap-4 rounded-2xl border border-[#E5A000]/30 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
//           <div>
//             <h2 className="font-bold text-[#082B4C]">
//               Download Yearly Fees Report
//             </h2>

//             <p className="mt-1 text-sm text-slate-500">
//               Generate a PDF with annual summary and
//               student-wise cash, UPI, bank transfer,
//               paid and pending details for {year}.
//             </p>
//           </div>

//           <button
//             onClick={generatePDF}
//             className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#082B4C] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#10436E]"
//           >
//             <FileDown size={18} />
//             Generate PDF
//           </button>
//         </div>

//       </section>
//     </div>
//   );
// }
