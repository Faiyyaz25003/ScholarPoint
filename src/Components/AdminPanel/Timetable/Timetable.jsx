"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarClock, ChevronLeft, ChevronRight, Plus, RefreshCw, Search,
  Pencil, Trash2, X, Printer, Clock3, BookOpen, UserRound, GraduationCap,
  AlertCircle, CalendarDays
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const EMPTY_FORM = {
  className: "", day: "Monday", subject: "", teacher: "",
  startTime: "09:00", endTime: "09:45", room: "", notes: ""
};

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#E5A000] focus:ring-2 focus:ring-[#E5A000]/20";

function getId(item) {
  return String(item?._id || item?.id || "");
}
function getClass(item) {
  return item?.className || item?.cls || item?.class || "—";
}
function getDay(item) {
  return item?.day || item?.weekday || "Monday";
}
function getStart(item) {
  return item?.startTime || item?.start || "";
}
function getEnd(item) {
  return item?.endTime || item?.end || "";
}
function getList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.timetables)) return data.timetables;
  if (Array.isArray(data?.schedule)) return data.schedule;
  if (Array.isArray(data?.students)) return data.students;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function getClassOptions(students) {
  const classes = [...new Set(
    students
      .map((student) => String(student?.cls || student?.className || student?.class || "").trim())
      .filter(Boolean)
  )];
  const order = ["KG", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"];
  return classes.sort((a, b) => {
    const ai = order.indexOf(a);
    const bi = order.indexOf(b);
    if (ai === -1 && bi === -1) return a.localeCompare(b);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
}

export default function Timetable() {
  const [items, setItems] = useState([]);
  const [classOptions, setClassOptions] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);

  const request = useCallback(async (url, options = {}) => {
    const token = sessionStorage.getItem("scholarpoint_token");
    const response = await fetch(`${API_URL}${url}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
      cache: "no-store",
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data?.success === false) {
      throw new Error(data?.message || `Request failed (${response.status})`);
    }
    return data;
  }, []);

  const loadTimetable = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const [timetableResult, studentsResult] = await Promise.allSettled([
        request("/api/timetable"),
        request("/api/students"),
      ]);

      if (timetableResult.status === "fulfilled") {
        setItems(getList(timetableResult.value));
      } else {
        setItems([]);
        setError(`${timetableResult.reason?.message || "Unable to load timetable"}. Confirm that GET /api/timetable is mounted in the backend.`);
      }

      if (studentsResult.status === "fulfilled") {
        const fetchedClasses = getClassOptions(getList(studentsResult.value));
        setClassOptions(fetchedClasses);
        setSelectedClass((current) =>
          current && fetchedClasses.includes(current) ? current : (fetchedClasses[0] || "")
        );
      } else {
        setClassOptions([]);
        setSelectedClass("");
        setError((current) => current || `Unable to load classes from GET /api/students: ${studentsResult.reason?.message || "Request failed"}`);
      }
    } catch (err) {
      setItems([]);
      setClassOptions([]);
      setSelectedClass("");
      setError(err.message || "Unable to load timetable data.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    loadTimetable();
  }, [loadTimetable]);

  const visibleItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items
      .filter((item) => getClass(item) === selectedClass && getDay(item) === selectedDay)
      .filter((item) => !term || [item.subject, item.teacher, item.room, item.notes]
        .some((value) => String(value || "").toLowerCase().includes(term)))
      .sort((a, b) => getStart(a).localeCompare(getStart(b)));
  }, [items, selectedClass, selectedDay, search]);

  const dayCount = useMemo(
    () => DAYS.reduce((acc, day) => {
      acc[day] = items.filter((item) => getClass(item) === selectedClass && getDay(item) === day).length;
      return acc;
    }, {}),
    [items, selectedClass]
  );

  const openAdd = () => {
    setEditingId("");
    setForm({ ...EMPTY_FORM, className: selectedClass || classOptions[0] || "", day: selectedDay });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(getId(item));
    setForm({
      className: getClass(item),
      day: getDay(item),
      subject: item.subject || "",
      teacher: item.teacher || "",
      startTime: getStart(item),
      endTime: getEnd(item),
      room: item.room || "",
      notes: item.notes || "",
    });
    setModalOpen(true);
  };

  const saveItem = async (event) => {
    event.preventDefault();
    if (!form.subject.trim()) {
      setError("Please enter a subject.");
      return;
    }
    if (form.startTime >= form.endTime) {
      setError("End time must be later than start time.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    const payload = {
      className: form.className,
      day: form.day,
      subject: form.subject.trim(),
      teacher: form.teacher.trim(),
      startTime: form.startTime,
      endTime: form.endTime,
      room: form.room.trim(),
      notes: form.notes.trim(),
    };

    try {
      if (editingId) {
        await request(`/api/timetable/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setNotice("Timetable period updated.");
      } else {
        await request("/api/timetable", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice("Timetable period added.");
      }
      setModalOpen(false);
      await loadTimetable();
    } catch (err) {
      setError(`${err.message}. Required API: POST /api/timetable and PUT /api/timetable/:id.`);
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async (item) => {
    const id = getId(item);
    if (!id) {
      setError("This timetable record has no database ID.");
      return;
    }
    if (!window.confirm(`Delete ${item.subject || "this period"}?`)) return;
    setError("");
    setNotice("");
    try {
      await request(`/api/timetable/${id}`, { method: "DELETE" });
      setNotice("Timetable period deleted.");
      await loadTimetable();
    } catch (err) {
      setError(`${err.message}. Required API: DELETE /api/timetable/:id.`);
    }
  };

  const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="min-h-screen bg-slate-100">
      <main className="space-y-6 p-4 sm:p-6 lg:p-8">
        <section className="flex flex-col gap-4 rounded-2xl bg-[#082B4C] p-6 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#E5A000]">
              <CalendarClock size={18} /> SCHOLARPOINT • ACADEMIC MANAGEMENT
            </div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">Class Timetable</h1>
            <p className="mt-1 text-sm text-blue-100">Manage class-wise weekly periods, subjects and teachers.</p>
            <p className="mt-3 text-xs text-blue-200">{items.length} timetable periods loaded from backend</p>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <button onClick={loadTimetable} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-2.5 text-sm font-semibold hover:bg-white/10 disabled:opacity-50">
              <RefreshCw size={16} className={loading ? "animate-spin" : ""}/> Refresh
            </button>
            <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-2.5 text-sm font-semibold hover:bg-white/10">
              <Printer size={16}/> Print
            </button>
            <button onClick={openAdd} disabled={!classOptions.length} className="inline-flex items-center gap-2 rounded-xl bg-[#E5A000] px-4 py-2.5 text-sm font-bold text-[#082B4C] hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50">
              <Plus size={17}/> Add Period
            </button>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-3 print:hidden">
          <Stat icon={<GraduationCap size={19}/>} label="Selected Class" value={selectedClass}/>
          <Stat icon={<CalendarDays size={19}/>} label="Periods This Week" value={dayCount ? DAYS.reduce((sum, day) => sum + (dayCount[day] || 0), 0) : 0}/>
          <Stat icon={<BookOpen size={19}/>} label="Periods This Day" value={visibleItems.length}/>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm print:hidden">
          <div className="mb-3 flex items-center gap-2 font-bold text-[#082B4C]">
            <GraduationCap size={18}/> Select Class
          </div>
          <div className="flex flex-wrap gap-2">
            {classOptions.length === 0 ? (
              <p className="text-sm text-slate-500">No classes found in student API.</p>
            ) : classOptions.map((cls) => (
              <button key={cls} onClick={() => setSelectedClass(cls)} className={`rounded-xl px-4 py-2 text-sm font-bold transition ${selectedClass === cls ? "bg-[#082B4C] text-white shadow" : "bg-slate-100 text-slate-600 hover:bg-amber-100 hover:text-[#082B4C]"}`}>
                {cls}
              </button>
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between print:hidden">
            <div>
              <h2 className="font-bold text-[#082B4C]">{selectedClass} Class Weekly Schedule</h2>
              <p className="text-xs text-slate-500">Choose a day to view or manage its periods.</p>
            </div>
            <div className="relative w-full lg:max-w-xs">
              <Search size={16} className="absolute left-3 top-3 text-slate-400"/>
              <input value={search} onChange={(e) => setSearch(e.target.value)} className={`${inputClass} pl-9`} placeholder="Search subject or teacher..."/>
            </div>
          </div>

          <div className="flex gap-1 overflow-x-auto border-b border-slate-100 px-3 pt-3 print:hidden">
            {DAYS.map((day) => (
              <button key={day} onClick={() => setSelectedDay(day)} className={`whitespace-nowrap rounded-t-xl px-4 py-3 text-sm font-semibold transition ${selectedDay === day ? "bg-[#082B4C] text-white" : "text-slate-500 hover:bg-slate-100 hover:text-[#082B4C]"}`}>
                {day.slice(0, 3)} <span className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] ${selectedDay === day ? "bg-white/15" : "bg-slate-100"}`}>{dayCount[day] || 0}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 bg-slate-50 px-4 py-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{selectedDay}</p>
              <p className="font-bold text-[#082B4C]">{selectedClass} Class</p>
            </div>
            <button onClick={openAdd} disabled={!classOptions.length} className="inline-flex items-center gap-2 rounded-lg bg-[#E5A000] px-3 py-2 text-xs font-bold text-[#082B4C] hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50 print:hidden">
              <Plus size={14}/> Add Period
            </button>
          </div>

          {error && <div className="m-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"><AlertCircle size={17} className="mt-0.5 shrink-0"/><span>{error}</span></div>}
          {notice && <div className="m-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</div>}

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">Loading timetable from API...</div>
          ) : visibleItems.length === 0 ? (
            <div className="p-12 text-center">
              <CalendarClock size={38} className="mx-auto text-slate-300"/>
              <h3 className="mt-3 font-bold text-slate-700">No periods scheduled</h3>
              <p className="mt-1 text-sm text-slate-500">No timetable entries found for {selectedClass}, {selectedDay}.</p>
              {classOptions.length > 0 && <button onClick={openAdd} className="mt-4 rounded-xl bg-[#082B4C] px-4 py-2 text-sm font-semibold text-white print:hidden">Add First Period</button>}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {visibleItems.map((item, index) => (
                <div key={getId(item) || `${item.subject}-${index}`} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-[130px] items-center gap-2 text-sm font-bold text-[#082B4C]">
                    <Clock3 size={17} className="text-[#B77900]"/>
                    <span>{getStart(item)} – {getEnd(item)}</span>
                  </div>
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#A66D00]"><BookOpen size={19}/></div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800">{item.subject || "Untitled subject"}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        {item.teacher && <span className="inline-flex items-center gap-1"><UserRound size={12}/>{item.teacher}</span>}
                        {item.room && <span>Room: {item.room}</span>}
                        {item.notes && <span>{item.notes}</span>}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 print:hidden">
                    <button onClick={() => openEdit(item)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-[#E5A000] hover:text-[#082B4C]" aria-label="Edit period"><Pencil size={15}/></button>
                    <button onClick={() => deleteItem(item)} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600" aria-label="Delete period"><Trash2 size={15}/></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
        <p className="text-xs text-slate-500 print:hidden">Timetable entries are loaded and saved through the backend API.</p>
      </main>

      {modalOpen && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 print:hidden">
          <form onSubmit={saveItem} className="my-6 w-full max-w-xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div><h2 className="font-bold text-[#082B4C]">{editingId ? "Edit Timetable Period" : "Add Timetable Period"}</h2><p className="text-xs text-slate-500">Enter the class schedule details.</p></div>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={19}/></button>
            </div>
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <label className="text-xs font-semibold text-slate-600">Class<select required className={`${inputClass} mt-1`} value={form.className} onChange={(e) => updateField("className", e.target.value)}>{classOptions.map((cls) => <option key={cls} value={cls}>{cls}</option>)}</select></label>
              <label className="text-xs font-semibold text-slate-600">Day<select className={`${inputClass} mt-1`} value={form.day} onChange={(e) => updateField("day", e.target.value)}>{DAYS.map((day) => <option key={day}>{day}</option>)}</select></label>
              <label className="text-xs font-semibold text-slate-600 sm:col-span-2">Subject *<input required className={`${inputClass} mt-1`} value={form.subject} onChange={(e) => updateField("subject", e.target.value)} placeholder="e.g. Mathematics"/></label>
              <label className="text-xs font-semibold text-slate-600">Teacher<input className={`${inputClass} mt-1`} value={form.teacher} onChange={(e) => updateField("teacher", e.target.value)} placeholder="Teacher name"/></label>
              <label className="text-xs font-semibold text-slate-600">Room / Batch<input className={`${inputClass} mt-1`} value={form.room} onChange={(e) => updateField("room", e.target.value)} placeholder="Optional"/></label>
              <label className="text-xs font-semibold text-slate-600">Start Time<input required type="time" className={`${inputClass} mt-1`} value={form.startTime} onChange={(e) => updateField("startTime", e.target.value)}/></label>
              <label className="text-xs font-semibold text-slate-600">End Time<input required type="time" className={`${inputClass} mt-1`} value={form.endTime} onChange={(e) => updateField("endTime", e.target.value)}/></label>
              <label className="text-xs font-semibold text-slate-600 sm:col-span-2">Notes<textarea rows={2} className={`${inputClass} mt-1`} value={form.notes} onChange={(e) => updateField("notes", e.target.value)} placeholder="Optional notes"/></label>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600">Cancel</button>
              <button disabled={saving} className="rounded-xl bg-[#082B4C] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60">{saving ? "Saving..." : editingId ? "Update Period" : "Save Period"}</button>
            </div>
          </form>
        </div>
      )}


    </div>
  );
}

function Stat({ icon, label, value }) {
  return <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><span className="rounded-xl bg-amber-50 p-3 text-[#A66D00]">{icon}</span><div><p className="text-xs text-slate-500">{label}</p><p className="text-xl font-extrabold text-[#082B4C]">{value}</p></div></div>;
}
