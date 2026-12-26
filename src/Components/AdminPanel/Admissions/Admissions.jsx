"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Download, Eye, X } from "lucide-react";
// import Sidebar from "../Sidebar/Sidebar";
// import Navbar from "../Navbar/Navbar";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const classes = [
  "KG",
  "1st",
  "2nd",
  "3rd",
  "4th",
  "5th",
  "6th",
  "7th",
  "8th",
  "9th",
  "10th",
];
const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#E5A000] focus:outline-none focus:ring-2 focus:ring-[#E5A000]/30";
const money = (v) => `₹${Number(v || 0).toLocaleString("en-IN")}`;
const dateText = (v) => {
  if (!v) return "Not provided";
  const d = new Date(`${String(v).slice(0, 10)}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? String(v)
    : d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};
const admissionDate = (s) =>
  s.admissionDate || s.createdAt || s.joiningDate || "";
function Detail({ label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
        {value || "Not provided"}
      </p>
    </div>
  );
}

export default function Admissions() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [cls, setCls] = useState("All");
  const [month, setMonth] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
      router.replace("/adminlogin");
      return;
    }

    setAuthChecked(true);

    let isMounted = true;

    const load = async () => {
      try {
        setLoading(true);
        setLoadError("");

        const token = sessionStorage.getItem("scholarpoint_token");
        const response = await fetch(`${API_URL}/api/students`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to fetch student records.");
        }

        if (isMounted) {
          setStudents(Array.isArray(data.students) ? data.students : []);
        }
      } catch (error) {
        console.error("Admissions API Error:", error);
        if (isMounted) {
          setStudents([]);
          setLoadError(
            error.message ||
              "Unable to connect to the server. Please check your backend."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    load();

    // Refresh the admissions list when a student is added or updated elsewhere.
    const refreshStudents = () => load();

    window.addEventListener("storage", refreshStudents);
    window.addEventListener("scholarpoint-data-change", refreshStudents);

    return () => {
      isMounted = false;
      window.removeEventListener("storage", refreshStudents);
      window.removeEventListener("scholarpoint-data-change", refreshStudents);
    };
  }, [router]);

  const handleLogout = () => {
    sessionStorage.removeItem("scholarpoint_admin");
    router.replace("/adminlogin");
  };
  const rows = useMemo(
    () =>
      students.map((s, i) => ({
        ...s,
        _no:
          s.admissionNo ||
          s.admissionNumber ||
          `SP-${String(i + 1).padStart(3, "0")}`,
        _date: admissionDate(s),
      })),
    [students],
  );
  const q = query.trim().toLowerCase();
  const visible = rows.filter((s) => {
    const vals = [
      s._no,
      s.name,
      s.parentName,
      s.fatherName,
      s.motherName,
      s.phone,
      s.parentPhone,
      s.alternatePhone,
      s.email,
      s.school,
      s.address,
      s.area,
    ];
    return (
      vals.some((v) =>
        String(v || "")
          .toLowerCase()
          .includes(q),
      ) &&
      (cls === "All" || s.cls === cls) &&
      (!month || String(s._date).slice(0, 7) === month)
    );
  });

  const downloadCSV = () => {
    const headers = [
      "Admission No",
      "Admission Date",
      "Student Name",
      "DOB",
      "Gender",
      "Blood Group",
      "Class",
      "School",
      "Board",
      "Medium",
      "Academic Year",
      "Student Mobile",
      "Parent/Guardian",
      "Father Name",
      "Mother Name",
      "Parent Mobile",
      "Alternate Mobile",
      "Email",
      "Address",
      "Area",
      "Pincode",
      "Monthly Fee",
      "Admission Fee",
      "Discount",
      "Admission Payment Mode",
      "Previous School",
      "Remarks",
      "Status",
    ];
    const data = visible.map((s) => [
      s._no,
      s._date,
      s.name,
      s.dob,
      s.gender,
      s.bloodGroup,
      s.cls,
      s.school,
      s.board,
      s.medium,
      s.academicYear,
      s.phone,
      s.parentName,
      s.fatherName,
      s.motherName,
      s.parentPhone,
      s.alternatePhone,
      s.email,
      s.address,
      s.area,
      s.pincode,
      s.fee,
      s.admissionFee,
      s.discount,
      s.paymentMode,
      s.previousSchool,
      s.remarks,
      (s.active === false || ["Left", "Inactive", "Discontinued"].includes(s.status)) ? (s.status || "Left") : "Active",
    ]);
    const csv = [headers, ...data]
      .map((r) =>
        r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","),
      )
      .join("\\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "ScholarPoint_Admissions.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authChecked) return null;
  return (
    <div className="min-h-screen bg-slate-100">
        <section className="space-y-6 p-4 sm:p-6 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#082B4C] p-6 text-white">
            <div>
              <h1 className="text-2xl font-extrabold">Admissions List</h1>
              <p className="mt-1 text-sm text-blue-100">
                Complete admission details · {visible.length} of{" "}
                {students.length} students
              </p>
            </div>
            <button
              onClick={downloadCSV}
              disabled={!visible.length}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E5A000] px-4 py-2.5 text-sm font-bold text-[#082B4C] hover:bg-amber-400 disabled:opacity-50"
            >
              <Download size={18} />
              Download CSV
            </button>
          </div>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="grid gap-3 p-4 sm:grid-cols-[1fr_auto_auto]">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-2.5 text-slate-400"
                />
                <input
                  className={`${field} pl-10`}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search student, parent, mobile or admission no."
                />
              </div>
              <select
                className={field}
                value={cls}
                onChange={(e) => setCls(e.target.value)}
              >
                <option value="All">All classes</option>
                {classes.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <input
                type="month"
                className={field}
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                aria-label="Filter admission month"
              />
            </div>
            <div className="w-full overflow-x-hidden">
              <table className="w-full table-fixed text-left text-xs sm:text-sm">
                <colgroup>
                  <col style={{ width: "12%" }} />
                  <col style={{ width: "15%" }} />
                  <col style={{ width: "17%" }} />
                  <col style={{ width: "8%" }} />
                  <col style={{ width: "14%" }} />
                  <col style={{ width: "12%" }} />
                  <col style={{ width: "10%" }} />
                  <col style={{ width: "12%" }} />
                </colgroup>
                <thead className="border-y bg-slate-50 text-slate-500">
                  <tr>
                    {[
                      "Admission No.",
                      "Admission Date",
                      "Student Name",
                      "Class",
                      "Student Mobile",
                      "Monthly Fee",
                      "Status",
                      "Details",
                    ].map((h) => (
                      <th
                        key={h}
                        className="whitespace-nowrap px-2 py-3 text-[11px] font-semibold sm:px-2.5 sm:text-xs"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((s) => (
                    <tr
                      key={s._id || s.id || s._no}
                      className="border-b border-slate-100 hover:bg-amber-50"
                    >
                      <td className="truncate px-2 py-3 text-[11px] font-bold text-[#9A6500] sm:px-2.5 sm:text-xs">
                        {s._no}
                      </td>
                      <td className="truncate px-2 py-3 text-[11px] sm:px-2.5 sm:text-xs">
                        {dateText(s._date)}
                      </td>
                      <td
                        className="truncate px-2 py-3 text-[11px] font-semibold text-[#082B4C] sm:px-2.5 sm:text-xs"
                        title={s.name || ""}
                      >
                        {s.name || "—"}
                      </td>
                      <td className="truncate px-2 py-3 text-[11px] sm:px-2.5 sm:text-xs">
                        {s.cls || "—"}
                      </td>
                      <td className="truncate px-2 py-3 text-[11px] sm:px-2.5 sm:text-xs">
                        {s.phone || "—"}
                      </td>
                      <td className="truncate px-2 py-3 text-[11px] sm:px-2.5 sm:text-xs">
                        {money(s.fee)}
                      </td>
                      <td className="px-2 py-3 sm:px-2.5">
                        <span
                          className={`rounded-full px-2 py-1 text-[10px] font-bold ${s.active === false ? "bg-slate-200 text-slate-600" : "bg-emerald-100 text-emerald-700"}`}
                        >
                          {(s.active === false || ["Left", "Inactive", "Discontinued"].includes(s.status)) ? (s.status || "Left") : "Active"}
                        </span>
                      </td>
                      <td className="px-2 py-3 sm:px-2.5">
                        <button
                          onClick={() => setSelected(s)}
                          className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-semibold text-[#082B4C] hover:text-[#E5A000] sm:text-xs"
                        >
                          <Eye size={14} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {loading && (
              <p className="p-10 text-center text-sm text-slate-500">
                Loading admission records...
              </p>
            )}
            {!loading && loadError && (
              <div className="p-6 text-center">
                <p className="text-sm font-medium text-red-600">{loadError}</p>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event("scholarpoint-data-change"))}
                  className="mt-3 rounded-lg bg-[#082B4C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#10436E]"
                >
                  Retry
                </button>
              </div>
            )}
            {!loading && !loadError && !visible.length && (
              <p className="p-10 text-center text-sm text-slate-500">
                {students.length
                  ? "No admissions match your filters."
                  : "No student records found. Add students from Student Details first."}
              </p>
            )}
          </div>
        </section>
      {selected && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#082B4C] px-5 py-4 text-white">
              <div>
                <h2 className="text-lg font-bold">
                  Complete Admission Details
                </h2>
                <p className="text-xs text-blue-100">
                  {selected.name || "Student"}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 hover:bg-white/10"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-5 p-5">
              <div>
                <h3 className="mb-3 font-bold text-[#082B4C]">
                  Personal Details
                </h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Detail label="Student Name" value={selected.name} />
                  <Detail
                    label="Date of Birth"
                    value={dateText(selected.dob)}
                  />
                  <Detail label="Gender" value={selected.gender} />
                  <Detail label="Blood Group" value={selected.bloodGroup} />
                </div>
              </div>
              <div>
                <h3 className="mb-3 font-bold text-[#082B4C]">
                  Academic Details
                </h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Detail label="Class" value={selected.cls} />
                  <Detail label="School" value={selected.school} />
                  <Detail label="Board" value={selected.board} />
                  <Detail label="Medium" value={selected.medium} />
                  <Detail label="Academic Year" value={selected.academicYear} />
                  <Detail
                    label="Previous School"
                    value={selected.previousSchool}
                  />
                </div>
              </div>
              <div>
                <h3 className="mb-3 font-bold text-[#082B4C]">
                  Parent & Contact Details
                </h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Detail
                    label="Parent / Guardian"
                    value={selected.parentName}
                  />
                  <Detail label="Father's Name" value={selected.fatherName} />
                  <Detail label="Mother's Name" value={selected.motherName} />
                  <Detail label="Student Mobile" value={selected.phone} />
                  <Detail label="Parent Mobile" value={selected.parentPhone} />
                  <Detail
                    label="Alternate Mobile"
                    value={selected.alternatePhone}
                  />
                  <Detail label="Email" value={selected.email} />
                </div>
              </div>
              <div>
                <h3 className="mb-3 font-bold text-[#082B4C]">
                  Address Details
                </h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Detail label="Address" value={selected.address} />
                  <Detail label="Area" value={selected.area} />
                  <Detail label="Pincode" value={selected.pincode} />
                </div>
              </div>
              <div>
                <h3 className="mb-3 font-bold text-[#082B4C]">
                  Fee & Admission Details
                </h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Detail label="Monthly Fee" value={money(selected.fee)} />
                  <Detail
                    label="Admission Fee"
                    value={money(selected.admissionFee)}
                  />
                  <Detail label="Discount" value={money(selected.discount)} />
                  <Detail
                    label="Admission Date"
                    value={dateText(admissionDate(selected))}
                  />
                  <Detail
                    label="Admission Payment Mode"
                    value={selected.paymentMode}
                  />
                  <Detail
                    label="Student Status"
                    value={selected.active === false ? "Left" : "Active"}
                  />
                </div>
              </div>
              <Detail label="Remarks" value={selected.remarks} />
              <div className="flex justify-end border-t pt-4">
                <button
                  onClick={() => setSelected(null)}
                  className="rounded-lg bg-[#082B4C] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


// "use client";
// import { useEffect, useMemo, useState } from "react";
// import { useRouter } from "next/navigation";
// import { Search, Download, Eye, X } from "lucide-react";
// // import Sidebar from "../Sidebar/Sidebar";
// // import Navbar from "../Navbar/Navbar";

// const KEY = "scholarpoint_students_v1";
// const classes = [
//   "KG",
//   "1st",
//   "2nd",
//   "3rd",
//   "4th",
//   "5th",
//   "6th",
//   "7th",
//   "8th",
//   "9th",
//   "10th",
// ];
// const field =
//   "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#E5A000] focus:outline-none focus:ring-2 focus:ring-[#E5A000]/30";
// const money = (v) => `₹${Number(v || 0).toLocaleString("en-IN")}`;
// const dateText = (v) => {
//   if (!v) return "Not provided";
//   const d = new Date(`${String(v).slice(0, 10)}T00:00:00`);
//   return Number.isNaN(d.getTime())
//     ? String(v)
//     : d.toLocaleDateString("en-IN", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//       });
// };
// const admissionDate = (s) =>
//   s.admissionDate || s.createdAt || s.joiningDate || "";
// function Detail({ label, value }) {
//   return (
//     <div className="rounded-xl bg-slate-50 p-3">
//       <p className="text-xs text-slate-500">{label}</p>
//       <p className="mt-1 break-words text-sm font-semibold text-slate-800">
//         {value || "Not provided"}
//       </p>
//     </div>
//   );
// }

// export default function Admissions() {
//   const router = useRouter();
//   const [mobileOpen, setMobileOpen] = useState(false);
//   const [authChecked, setAuthChecked] = useState(false);
//   const [students, setStudents] = useState([]);
//   const [query, setQuery] = useState("");
//   const [cls, setCls] = useState("All");
//   const [month, setMonth] = useState("");
//   const [selected, setSelected] = useState(null);

//   useEffect(() => {
//     if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
//       router.replace("/adminlogin");
//       return;
//     }
//     const load = () => {
//       try {
//         const v = JSON.parse(localStorage.getItem(KEY) || "[]");
//         setStudents(Array.isArray(v) ? v : []);
//       } catch {
//         setStudents([]);
//       }
//     };
//     load();
//     setAuthChecked(true);
//     window.addEventListener("storage", load);
//     window.addEventListener("scholarpoint-data-change", load);
//     return () => {
//       window.removeEventListener("storage", load);
//       window.removeEventListener("scholarpoint-data-change", load);
//     };
//   }, [router]);

//   const handleLogout = () => {
//     sessionStorage.removeItem("scholarpoint_admin");
//     router.replace("/adminlogin");
//   };
//   const rows = useMemo(
//     () =>
//       students.map((s, i) => ({
//         ...s,
//         _no:
//           s.admissionNo ||
//           s.admissionNumber ||
//           `SP-${String(i + 1).padStart(3, "0")}`,
//         _date: admissionDate(s),
//       })),
//     [students],
//   );
//   const q = query.trim().toLowerCase();
//   const visible = rows.filter((s) => {
//     const vals = [
//       s._no,
//       s.name,
//       s.parentName,
//       s.fatherName,
//       s.motherName,
//       s.phone,
//       s.parentPhone,
//       s.alternatePhone,
//       s.email,
//       s.school,
//       s.address,
//       s.area,
//     ];
//     return (
//       vals.some((v) =>
//         String(v || "")
//           .toLowerCase()
//           .includes(q),
//       ) &&
//       (cls === "All" || s.cls === cls) &&
//       (!month || String(s._date).slice(0, 7) === month)
//     );
//   });

//   const downloadCSV = () => {
//     const headers = [
//       "Admission No",
//       "Admission Date",
//       "Student Name",
//       "DOB",
//       "Gender",
//       "Blood Group",
//       "Class",
//       "School",
//       "Board",
//       "Medium",
//       "Academic Year",
//       "Student Mobile",
//       "Parent/Guardian",
//       "Father Name",
//       "Mother Name",
//       "Parent Mobile",
//       "Alternate Mobile",
//       "Email",
//       "Address",
//       "Area",
//       "Pincode",
//       "Monthly Fee",
//       "Admission Fee",
//       "Discount",
//       "Admission Payment Mode",
//       "Previous School",
//       "Remarks",
//       "Status",
//     ];
//     const data = visible.map((s) => [
//       s._no,
//       s._date,
//       s.name,
//       s.dob,
//       s.gender,
//       s.bloodGroup,
//       s.cls,
//       s.school,
//       s.board,
//       s.medium,
//       s.academicYear,
//       s.phone,
//       s.parentName,
//       s.fatherName,
//       s.motherName,
//       s.parentPhone,
//       s.alternatePhone,
//       s.email,
//       s.address,
//       s.area,
//       s.pincode,
//       s.fee,
//       s.admissionFee,
//       s.discount,
//       s.paymentMode,
//       s.previousSchool,
//       s.remarks,
//       s.active === false ? "Left" : "Active",
//     ]);
//     const csv = [headers, ...data]
//       .map((r) =>
//         r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","),
//       )
//       .join("\\n");
//     const url = URL.createObjectURL(
//       new Blob([csv], { type: "text/csv;charset=utf-8" }),
//     );
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = "ScholarPoint_Admissions.csv";
//     a.click();
//     URL.revokeObjectURL(url);
//   };

//   if (!authChecked) return null;
//   return (
//     <div className="min-h-screen bg-slate-100">
//         <section className="space-y-6 p-4 sm:p-6 lg:p-8">
//           <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#082B4C] p-6 text-white">
//             <div>
//               <h1 className="text-2xl font-extrabold">Admissions List</h1>
//               <p className="mt-1 text-sm text-blue-100">
//                 Complete admission details · {visible.length} of{" "}
//                 {students.length} students
//               </p>
//             </div>
//             <button
//               onClick={downloadCSV}
//               disabled={!visible.length}
//               className="inline-flex items-center gap-2 rounded-lg bg-[#E5A000] px-4 py-2.5 text-sm font-bold text-[#082B4C] hover:bg-amber-400 disabled:opacity-50"
//             >
//               <Download size={18} />
//               Download CSV
//             </button>
//           </div>
//           <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
//             <div className="grid gap-3 p-4 sm:grid-cols-[1fr_auto_auto]">
//               <div className="relative">
//                 <Search
//                   size={18}
//                   className="absolute left-3 top-2.5 text-slate-400"
//                 />
//                 <input
//                   className={`${field} pl-10`}
//                   value={query}
//                   onChange={(e) => setQuery(e.target.value)}
//                   placeholder="Search student, parent, mobile or admission no."
//                 />
//               </div>
//               <select
//                 className={field}
//                 value={cls}
//                 onChange={(e) => setCls(e.target.value)}
//               >
//                 <option value="All">All classes</option>
//                 {classes.map((c) => (
//                   <option key={c}>{c}</option>
//                 ))}
//               </select>
//               <input
//                 type="month"
//                 className={field}
//                 value={month}
//                 onChange={(e) => setMonth(e.target.value)}
//                 aria-label="Filter admission month"
//               />
//             </div>
//             <div className="w-full overflow-x-hidden">
//               <table className="w-full table-fixed text-left text-xs sm:text-sm">
//                 <colgroup>
//                   <col style={{ width: "12%" }} />
//                   <col style={{ width: "15%" }} />
//                   <col style={{ width: "17%" }} />
//                   <col style={{ width: "8%" }} />
//                   <col style={{ width: "14%" }} />
//                   <col style={{ width: "12%" }} />
//                   <col style={{ width: "10%" }} />
//                   <col style={{ width: "12%" }} />
//                 </colgroup>
//                 <thead className="border-y bg-slate-50 text-slate-500">
//                   <tr>
//                     {[
//                       "Admission No.",
//                       "Admission Date",
//                       "Student Name",
//                       "Class",
//                       "Student Mobile",
//                       "Monthly Fee",
//                       "Status",
//                       "Details",
//                     ].map((h) => (
//                       <th
//                         key={h}
//                         className="whitespace-nowrap px-2 py-3 text-[11px] font-semibold sm:px-2.5 sm:text-xs"
//                       >
//                         {h}
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {visible.map((s) => (
//                     <tr
//                       key={s.id}
//                       className="border-b border-slate-100 hover:bg-amber-50"
//                     >
//                       <td className="truncate px-2 py-3 text-[11px] font-bold text-[#9A6500] sm:px-2.5 sm:text-xs">
//                         {s._no}
//                       </td>
//                       <td className="truncate px-2 py-3 text-[11px] sm:px-2.5 sm:text-xs">
//                         {dateText(s._date)}
//                       </td>
//                       <td
//                         className="truncate px-2 py-3 text-[11px] font-semibold text-[#082B4C] sm:px-2.5 sm:text-xs"
//                         title={s.name || ""}
//                       >
//                         {s.name || "—"}
//                       </td>
//                       <td className="truncate px-2 py-3 text-[11px] sm:px-2.5 sm:text-xs">
//                         {s.cls || "—"}
//                       </td>
//                       <td className="truncate px-2 py-3 text-[11px] sm:px-2.5 sm:text-xs">
//                         {s.phone || "—"}
//                       </td>
//                       <td className="truncate px-2 py-3 text-[11px] sm:px-2.5 sm:text-xs">
//                         {money(s.fee)}
//                       </td>
//                       <td className="px-2 py-3 sm:px-2.5">
//                         <span
//                           className={`rounded-full px-2 py-1 text-[10px] font-bold ${s.active === false ? "bg-slate-200 text-slate-600" : "bg-emerald-100 text-emerald-700"}`}
//                         >
//                           {s.active === false ? "Left" : "Active"}
//                         </span>
//                       </td>
//                       <td className="px-2 py-3 sm:px-2.5">
//                         <button
//                           onClick={() => setSelected(s)}
//                           className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-semibold text-[#082B4C] hover:text-[#E5A000] sm:text-xs"
//                         >
//                           <Eye size={14} />
//                           View
//                         </button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//             {!visible.length && (
//               <p className="p-10 text-center text-sm text-slate-500">
//                 {students.length
//                   ? "No admissions match your filters."
//                   : "No student records found. Add students from Student Details first."}
//               </p>
//             )}
//           </div>
//         </section>
//       {selected && (
//         <div
//           className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4"
//           onClick={() => setSelected(null)}
//         >
//           <div
//             className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="flex items-center justify-between bg-[#082B4C] px-5 py-4 text-white">
//               <div>
//                 <h2 className="text-lg font-bold">
//                   Complete Admission Details
//                 </h2>
//                 <p className="text-xs text-blue-100">
//                   {selected.name || "Student"}
//                 </p>
//               </div>
//               <button
//                 onClick={() => setSelected(null)}
//                 className="rounded-lg p-2 hover:bg-white/10"
//               >
//                 <X size={20} />
//               </button>
//             </div>
//             <div className="space-y-5 p-5">
//               <div>
//                 <h3 className="mb-3 font-bold text-[#082B4C]">
//                   Personal Details
//                 </h3>
//                 <div className="grid gap-3 sm:grid-cols-3">
//                   <Detail label="Student Name" value={selected.name} />
//                   <Detail
//                     label="Date of Birth"
//                     value={dateText(selected.dob)}
//                   />
//                   <Detail label="Gender" value={selected.gender} />
//                   <Detail label="Blood Group" value={selected.bloodGroup} />
//                 </div>
//               </div>
//               <div>
//                 <h3 className="mb-3 font-bold text-[#082B4C]">
//                   Academic Details
//                 </h3>
//                 <div className="grid gap-3 sm:grid-cols-3">
//                   <Detail label="Class" value={selected.cls} />
//                   <Detail label="School" value={selected.school} />
//                   <Detail label="Board" value={selected.board} />
//                   <Detail label="Medium" value={selected.medium} />
//                   <Detail label="Academic Year" value={selected.academicYear} />
//                   <Detail
//                     label="Previous School"
//                     value={selected.previousSchool}
//                   />
//                 </div>
//               </div>
//               <div>
//                 <h3 className="mb-3 font-bold text-[#082B4C]">
//                   Parent & Contact Details
//                 </h3>
//                 <div className="grid gap-3 sm:grid-cols-3">
//                   <Detail
//                     label="Parent / Guardian"
//                     value={selected.parentName}
//                   />
//                   <Detail label="Father's Name" value={selected.fatherName} />
//                   <Detail label="Mother's Name" value={selected.motherName} />
//                   <Detail label="Student Mobile" value={selected.phone} />
//                   <Detail label="Parent Mobile" value={selected.parentPhone} />
//                   <Detail
//                     label="Alternate Mobile"
//                     value={selected.alternatePhone}
//                   />
//                   <Detail label="Email" value={selected.email} />
//                 </div>
//               </div>
//               <div>
//                 <h3 className="mb-3 font-bold text-[#082B4C]">
//                   Address Details
//                 </h3>
//                 <div className="grid gap-3 sm:grid-cols-3">
//                   <Detail label="Address" value={selected.address} />
//                   <Detail label="Area" value={selected.area} />
//                   <Detail label="Pincode" value={selected.pincode} />
//                 </div>
//               </div>
//               <div>
//                 <h3 className="mb-3 font-bold text-[#082B4C]">
//                   Fee & Admission Details
//                 </h3>
//                 <div className="grid gap-3 sm:grid-cols-3">
//                   <Detail label="Monthly Fee" value={money(selected.fee)} />
//                   <Detail
//                     label="Admission Fee"
//                     value={money(selected.admissionFee)}
//                   />
//                   <Detail label="Discount" value={money(selected.discount)} />
//                   <Detail
//                     label="Admission Date"
//                     value={dateText(admissionDate(selected))}
//                   />
//                   <Detail
//                     label="Admission Payment Mode"
//                     value={selected.paymentMode}
//                   />
//                   <Detail
//                     label="Student Status"
//                     value={selected.active === false ? "Left" : "Active"}
//                   />
//                 </div>
//               </div>
//               <Detail label="Remarks" value={selected.remarks} />
//               <div className="flex justify-end border-t pt-4">
//                 <button
//                   onClick={() => setSelected(null)}
//                   className="rounded-lg bg-[#082B4C] px-5 py-2.5 text-sm font-semibold text-white"
//                 >
//                   Close
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }
