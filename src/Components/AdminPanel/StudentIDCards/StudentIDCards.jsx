"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search, RefreshCw, Printer, IdCard, Users, UserRound,
  CheckCircle2, X, Download, Filter
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const classes = ["KG", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"];
const field =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#E5A000] focus:ring-2 focus:ring-[#E5A000]/20";

const studentName = (s) => s?.name || s?.studentName || s?.fullName || "Student";
const studentClass = (s) => s?.cls || s?.class || s?.standard || "—";
const studentId = (s) => String(s?._id || s?.id || "");
const admissionNumber = (_student, index) => `SP-${String(index + 1).padStart(3, "0")}`;
const dateText = (value) => {
  if (!value) return "—";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

export default function StudentIDCards() {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("Active");
  const [selectedIds, setSelectedIds] = useState([]);
  const [previewStudent, setPreviewStudent] = useState(null);
  const [showBack, setShowBack] = useState(false);

  const loadStudents = async () => {
    setLoading(true);
    setError("");
    try {
      const token = sessionStorage.getItem("scholarpoint_token");
      const response = await fetch(`${API_URL}/api/students`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to fetch student records.");
      }
      setStudents(Array.isArray(data.students) ? data.students : []);
    } catch (err) {
      setStudents([]);
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
      router.replace("/adminlogin");
      return;
    }
    setAuthChecked(true);
    loadStudents();
    const refresh = () => loadStudents();
    window.addEventListener("storage", refresh);
    window.addEventListener("scholarpoint-data-change", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("scholarpoint-data-change", refresh);
    };
  }, [router]);

  const rows = useMemo(
    () => students.map((student, index) => ({
      ...student,
      _idForCard: studentId(student),
      _admissionNo: admissionNumber(student, index),
      _class: studentClass(student),
      _name: studentName(student),
      _status: (student.active === false ||
        ["left", "inactive", "discontinued"].includes(
          String(student.status || "").toLowerCase()
        )) ? (student.status || "Inactive") : "Active",
    })),
    [students]
  );

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return rows.filter((s) => {
      const matchesSearch = !term || [
        s._name, s._admissionNo, s.phone, s.parentPhone, s.parentName,
        s.fatherName, s.motherName, s._class,
      ].some((value) => String(value || "").toLowerCase().includes(term));
      const matchesClass = classFilter === "All" || s._class === classFilter;
      const matchesStatus = statusFilter === "All" || s._status.toLowerCase() === statusFilter.toLowerCase();
      return matchesSearch && matchesClass && matchesStatus;
    });
  }, [rows, query, classFilter, statusFilter]);

  const selectedStudents = useMemo(
    () => rows.filter((s) => selectedIds.includes(s._idForCard)),
    [rows, selectedIds]
  );

  const toggleStudent = (id) => {
    setSelectedIds((prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]);
  };

  const toggleVisible = () => {
    const visibleIds = visible.map((s) => s._idForCard).filter(Boolean);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    setSelectedIds((prev) => allSelected
      ? prev.filter((id) => !visibleIds.includes(id))
      : [...new Set([...prev, ...visibleIds])]);
  };

  const printCards = () => {
    if (!selectedStudents.length) {
      alert("Please select at least one student.");
      return;
    }
    window.print();
  };

  if (!authChecked) return null;

  return (
    <div className="min-h-screen bg-slate-100">
      <main className="space-y-6 p-4 sm:p-6 lg:p-8">
        <section className="flex flex-col gap-4 rounded-2xl bg-[#082B4C] p-6 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#E5A000]">
              <IdCard size={18} /> SCHOLARPOINT • ADMIN PANEL
            </div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">Student ID Cards</h1>
            <p className="mt-1 text-sm text-blue-100">Select students and generate printable institute identity cards.</p>
            <p className="mt-3 text-xs text-blue-200">{students.length} student records loaded from backend</p>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <button onClick={loadStudents} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-2.5 text-sm font-semibold hover:bg-white/10 disabled:opacity-50">
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
            <button onClick={printCards} disabled={!selectedStudents.length} className="inline-flex items-center gap-2 rounded-xl bg-[#E5A000] px-4 py-2.5 text-sm font-bold text-[#082B4C] hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50">
              <Printer size={17} /> Generate / Print ({selectedStudents.length})
            </button>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-3 print:hidden">
          <Stat icon={<Users size={19}/>} label="Total Students" value={students.length}/>
          <Stat icon={<CheckCircle2 size={19}/>} label="Selected for ID Card" value={selectedIds.length}/>
          <Stat icon={<IdCard size={19}/>} label="Matching Students" value={visible.length}/>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm print:hidden">
          <div className="border-b border-slate-100 p-4">
            <div className="mb-3 flex items-center gap-2 font-bold text-[#082B4C]">
              <Filter size={17}/> Select Students
            </div>
            <div className="grid gap-3 md:grid-cols-[1fr_180px_180px]">
              <div className="relative">
                <Search size={17} className="absolute left-3 top-3 text-slate-400"/>
                <input className={`${field} pl-10`} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, admission no., mobile or parent"/>
              </div>
              <select className={field} value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
                <option value="All">All Classes</option>
                {classes.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
              <select className={field} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="Active">Active Students</option>
                <option value="Inactive">Inactive / Left</option>
                <option value="All">All Statuses</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
              <input type="checkbox" checked={visible.length > 0 && visible.every((s) => selectedIds.includes(s._idForCard))} onChange={toggleVisible} className="h-4 w-4 accent-[#082B4C]"/>
              Select all visible ({visible.length})
            </label>
            <div className="flex items-center gap-3">
              <button onClick={() => setSelectedIds([])} className="text-xs font-semibold text-slate-500 hover:text-red-600">Clear selection</button>
              <span className="rounded-full bg-[#082B4C] px-3 py-1 text-xs font-bold text-white">{selectedIds.length} selected</span>
            </div>
          </div>

          {error && <div className="m-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">Loading students from API...</div>
          ) : !error && visible.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">No student records found for these filters.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-white text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="w-12 px-4 py-3"></th>
                    <th className="px-4 py-3">Admission No.</th>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Class</th>
                    <th className="px-4 py-3">Academic Year</th>
                    <th className="px-4 py-3">Parent Mobile</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Preview</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visible.map((s) => (
                    <tr key={s._idForCard || s._admissionNo} className="hover:bg-amber-50/60">
                      <td className="px-4 py-3">
                        <input type="checkbox" checked={selectedIds.includes(s._idForCard)} disabled={!s._idForCard} onChange={() => toggleStudent(s._idForCard)} className="h-4 w-4 accent-[#082B4C]"/>
                      </td>
                      <td className="px-4 py-3 font-bold text-[#9A6500]">{s._admissionNo}</td>
                      <td className="px-4 py-3 font-semibold text-[#082B4C]">{s._name}</td>
                      <td className="px-4 py-3">{s._class}</td>
                      <td className="px-4 py-3">{s.academicYear || "—"}</td>
                      <td className="px-4 py-3">{s.parentPhone || s.phone || "—"}</td>
                      <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${s._status === "Active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{s._status}</span></td>
                      <td className="px-4 py-3">
                        <button onClick={() => { setPreviewStudent(s); setShowBack(false); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#082B4C] hover:border-[#E5A000]">Preview</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selectedStudents.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm print:!block print:border-0 print:p-0 print:shadow-none">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 print:hidden">
              <div>
                <h2 className="font-bold text-[#082B4C]">ID Card Print Preview</h2>
                <p className="text-xs text-slate-500">Cards selected: {selectedStudents.length}. Use Generate / Print to print or save as PDF.</p>
              </div>
              <button onClick={printCards} className="inline-flex items-center gap-2 rounded-lg bg-[#082B4C] px-4 py-2 text-sm font-semibold text-white"><Printer size={15}/> Print Selected Cards</button>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 print:grid-cols-2 print:gap-4">
              {selectedStudents.map((student) => <StudentCard key={student._idForCard} student={student} admissionNo={student._admissionNo}/>)}
            </div>
          </section>
        )}

        <p className="text-xs text-slate-500 print:hidden">Student records are fetched live from <b>/api/students</b>. ID cards are generated in the browser and are not saved as separate database records.</p>
      </main>

      {previewStudent && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/60 p-4 print:hidden" onClick={() => setPreviewStudent(null)}>
          <div className="w-full max-w-xl rounded-2xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <div><h2 className="font-bold text-[#082B4C]">Student ID Card Preview</h2><p className="text-xs text-slate-500">{studentName(previewStudent)}</p></div>
              <button onClick={() => setPreviewStudent(null)} className="rounded-lg p-2 hover:bg-slate-100"><X size={19}/></button>
            </div>
            <StudentCard student={previewStudent} admissionNo={previewStudent._admissionNo || admissionNumber(previewStudent, rows.findIndex((s) => s._idForCard === studentId(previewStudent)))}/>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button onClick={() => { setSelectedIds((prev) => prev.includes(studentId(previewStudent)) ? prev : [...prev, studentId(previewStudent)]); setPreviewStudent(null); }} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Add to Selection</button>
              <button onClick={() => { setSelectedIds((prev) => prev.includes(studentId(previewStudent)) ? prev : [...prev, studentId(previewStudent)]); setPreviewStudent(null); setTimeout(() => window.print(), 100); }} className="inline-flex items-center gap-2 rounded-lg bg-[#E5A000] px-4 py-2 text-sm font-bold text-[#082B4C]"><Printer size={15}/> Print This Card</button>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        @page { size: A4; margin: 12mm; }
        @media print {
          body { background: white !important; }
          aside, nav, header, button, input, select, .print\\:hidden { display: none !important; }
          main { min-height: 0 !important; padding: 0 !important; }
          main > section:not(:last-of-type) { display: none !important; }
          main > section:last-of-type { display: block !important; }
          .id-card { break-inside: avoid; page-break-inside: avoid; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>
    </div>
  );
}

function Stat({ icon, label, value }) {
  return <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><span className="rounded-xl bg-amber-50 p-3 text-[#A66D00]">{icon}</span><div><p className="text-xs text-slate-500">{label}</p><p className="text-xl font-extrabold text-[#082B4C]">{value}</p></div></div>;
}

function StudentCard({ student, admissionNo: admissionNoProp }) {
  const name = studentName(student);
  const admissionNo = admissionNoProp || "—";
  const photo = student.photo || student.profileImage || student.image || student.avatar || "";
  const contact = student.parentPhone || student.phone || "—";
  const address = [student.address, student.area, student.pincode].filter(Boolean).join(", ");
  return (
    <article className="id-card mx-auto w-full max-w-[390px] overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-md print:shadow-none">
      <div className="relative overflow-hidden bg-[#082B4C] px-4 py-4 text-white">
        <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full border-[14px] border-white/10"/>
        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E5A000] text-[#082B4C]"><span className="text-xl font-black">SP</span></div>
          <div className="min-w-0"><h3 className="text-lg font-extrabold leading-tight tracking-wide">SCHOLARPOINT</h3><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-100">Student Identity Card</p></div>
        </div>
      </div>
      <div className="h-1.5 bg-[#E5A000]"/>
      <div className="flex gap-4 p-4">
        <div className="flex h-28 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-[#E5A000] bg-slate-100">
          {photo ? <img src={photo} alt={`${name} photo`} className="h-full w-full object-cover"/> : <UserRound size={42} className="text-slate-400"/>}
        </div>
        <div className="min-w-0 flex-1">
          <p className="break-words text-lg font-extrabold leading-tight text-[#082B4C]">{name}</p>
          <p className="mt-1 text-xs font-bold text-[#A66D00]"> {admissionNo}</p>
          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
            <CardField label="CLASS" value={studentClass(student)}/>
            <CardField label="ACADEMIC YEAR" value={student.academicYear || "—"}/>
            <CardField label="DATE OF BIRTH" value={dateText(student.dob)}/>
            <CardField label="BLOOD GROUP" value={student.bloodGroup || "—"}/>
          </div>
        </div>
      </div>
      <div className="mx-4 border-t border-dashed border-slate-300"/>
      <div className="grid grid-cols-2 gap-3 px-4 py-3">
        <CardField label="PARENT / GUARDIAN" value={student.parentName || student.fatherName || "—"}/>
        <CardField label="CONTACT NUMBER" value={contact}/>
        <div className="col-span-2"><CardField label="ADDRESS" value={address || "—"}/></div>
      </div>
      <div className="flex items-center justify-between bg-slate-50 px-4 py-2.5 text-[9px] font-semibold text-slate-500">
        <span>PROPERTY OF SCHOLARPOINT</span><span>IF FOUND, PLEASE CONTACT THE INSTITUTE</span>
      </div>
    </article>
  );
}

function CardField({ label, value }) {
  return <div className="min-w-0"><p className="text-[8px] font-bold tracking-wider text-slate-400">{label}</p><p className="mt-0.5 break-words text-[11px] font-bold leading-snug text-slate-700">{value || "—"}</p></div>;
}
