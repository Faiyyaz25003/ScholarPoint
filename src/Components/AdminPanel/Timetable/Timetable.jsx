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
    <div className="min-h-screen bg-[#F4F7FB]">
      <main className="mx-auto max-w-[1500px] space-y-6 p-4 sm:p-6 lg:p-8">
        {/* Page heading */}
        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#061F38] via-[#082B4C] to-[#12466D] p-6 text-white shadow-xl sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[36px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-28 right-48 h-64 w-64 rounded-full bg-[#E5A000]/10 blur-2xl" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              {/* <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold tracking-[0.16em] text-amber-300">
                <CalendarClock size={15}/> SCHOLARPOINT ACADEMIC
              </div> */}
              <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Class Timetable</h1>
              {/* <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">A clear view of your weekly classes, subjects and teaching schedule.</p>
              <p className="mt-4 text-xs font-medium text-blue-200">{items.length} periods synced from your backend</p> */}
            </div>
            <div className="flex flex-wrap gap-2 print:hidden">
              <button onClick={loadTimetable} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/20 disabled:opacity-50">
                <RefreshCw size={16} className={loading ? "animate-spin" : ""}/> Refresh
              </button>
              <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/20">
                <Printer size={16}/> Print
              </button>
              <button onClick={openAdd} disabled={!classOptions.length} className="inline-flex items-center gap-2 rounded-xl bg-[#E5A000] px-5 py-3 text-sm font-extrabold text-[#082B4C] shadow-lg shadow-black/10 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50">
                <Plus size={17}/> Add Period
              </button>
            </div>
          </div>
        </section>

        {/* Summary cards */}
        <section className="grid gap-3 sm:grid-cols-3 print:hidden">
          <Stat icon={<GraduationCap size={20}/>} label="Selected class" value={selectedClass || "—"} detail="Current view"/>
          <Stat icon={<CalendarDays size={20}/>} label="Weekly periods" value={DAYS.reduce((sum, day) => sum + (dayCount[day] || 0), 0)} detail="Across Monday to Saturday"/>
          <Stat icon={<BookOpen size={20}/>} label="Today's periods" value={visibleItems.length} detail={`${selectedDay} schedule`}/>
        </section>

        {/* Class selector */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm print:hidden">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-extrabold text-[#082B4C]">Choose a class</h2>
              <p className="mt-1 text-xs text-slate-500">Only classes received from the student API are displayed.</p>
            </div>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-500">{classOptions.length} classes</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {classOptions.length === 0 ? (
              <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">No classes found in student API.</p>
            ) : classOptions.map((cls) => (
              <button key={cls} onClick={() => setSelectedClass(cls)} className={`min-w-[58px] rounded-xl px-4 py-2.5 text-sm font-extrabold transition ${selectedClass === cls ? "bg-[#082B4C] text-white shadow-md shadow-blue-900/15" : "border border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:bg-amber-50 hover:text-[#082B4C]"}`}>
                {cls}
              </button>
            ))}
          </div>
        </section>

        {/* Schedule */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between print:hidden">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#B77900]">Weekly planner</p>
              <h2 className="mt-1 text-xl font-black text-[#082B4C]">{selectedClass || "Class"} timetable</h2>
              <p className="mt-1 text-xs text-slate-500">Select a day to view or manage scheduled periods.</p>
            </div>
            <div className="relative w-full lg:max-w-sm">
              <Search size={17} className="absolute left-3.5 top-3.5 text-slate-400"/>
              <input value={search} onChange={(e) => setSearch(e.target.value)} className={`${inputClass} rounded-xl py-3 pl-10`} placeholder="Search subject, teacher or room..."/>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 border-b border-slate-100 bg-slate-50/70 p-3 sm:grid-cols-6 print:hidden">
            {DAYS.map((day) => (
              <button key={day} onClick={() => setSelectedDay(day)} className={`rounded-xl px-2 py-3 text-center transition ${selectedDay === day ? "bg-[#082B4C] text-white shadow-md" : "bg-white text-slate-600 hover:bg-amber-50 hover:text-[#082B4C]"}`}>
                <span className="block text-xs font-extrabold sm:text-sm">{day.slice(0, 3)}</span>
                <span className={`mt-1 inline-flex min-w-6 justify-center rounded-full px-2 py-0.5 text-[10px] font-bold ${selectedDay === day ? "bg-white/15 text-white" : "bg-slate-100 text-slate-500"}`}>{dayCount[day] || 0}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-[#A66D00]"><CalendarDays size={20}/></div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{selectedDay}</p>
                <p className="font-extrabold text-[#082B4C]">{selectedClass || "No class selected"}</p>
              </div>
            </div>
            <button onClick={openAdd} disabled={!classOptions.length} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E5A000] px-4 py-2.5 text-sm font-extrabold text-[#082B4C] transition hover:bg-amber-300 disabled:opacity-50 print:hidden">
              <Plus size={16}/> Add period
            </button>
          </div>

          {error && <div className="mx-5 mb-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"><AlertCircle size={17} className="mt-0.5 shrink-0"/><span>{error}</span></div>}
          {notice && <div className="mx-5 mb-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</div>}

          {loading ? (
            <div className="p-14 text-center text-sm font-medium text-slate-500">Loading timetable from API...</div>
          ) : visibleItems.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 text-slate-300"><CalendarClock size={30}/></div>
              <h3 className="mt-4 font-extrabold text-slate-700">No periods scheduled</h3>
              <p className="mt-1 text-sm text-slate-500">No timetable entries found for {selectedClass || "this class"}, {selectedDay}.</p>
              {classOptions.length > 0 && <button onClick={openAdd} className="mt-5 rounded-xl bg-[#082B4C] px-5 py-2.5 text-sm font-bold text-white print:hidden">Add first period</button>}
            </div>
          ) : (
            <div className="space-y-3 bg-slate-50/50 p-4 sm:p-5">
              {visibleItems.map((item, index) => (
                <div key={getId(item) || `${item.subject}-${index}`} className="group flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-amber-200 hover:shadow-md sm:flex-row sm:items-center">
                  <div className="flex shrink-0 items-center gap-2 rounded-xl bg-[#082B4C]/5 px-3 py-3 text-sm font-extrabold text-[#082B4C] sm:min-w-[150px]">
                    <Clock3 size={17} className="text-[#B77900]"/>
                    <span>{getStart(item)} – {getEnd(item)}</span>
                  </div>
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-100 to-amber-50 text-[#A66D00]"><BookOpen size={21}/></div>
                    <div className="min-w-0">
                      <p className="truncate text-base font-extrabold text-slate-800">{item.subject || "Untitled subject"}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-500">
                        {item.teacher && <span className="inline-flex items-center gap-1.5"><UserRound size={13} className="text-slate-400"/>{item.teacher}</span>}
                        {item.room && <span className="rounded-md bg-slate-100 px-2 py-1">Room: {item.room}</span>}
                        {item.notes && <span className="max-w-full truncate">{item.notes}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 sm:opacity-70 sm:transition group-hover:opacity-100 print:hidden">
                    <button onClick={() => openEdit(item)} className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-[#082B4C]" aria-label="Edit period"><Pencil size={16}/></button>
                    <button onClick={() => deleteItem(item)} className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600" aria-label="Delete period"><Trash2 size={16}/></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
        <p className="text-center text-[11px] font-medium text-slate-400 print:hidden">ScholarPoint • Timetable data is managed through your backend API.</p>
      </main>

      {modalOpen && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center overflow-y-auto bg-slate-950/65 p-4 backdrop-blur-sm print:hidden">
          <form onSubmit={saveItem} className="my-6 w-full max-w-xl overflow-hidden rounded-3xl border border-white/50 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-gradient-to-r from-[#061F38] to-[#12466D] px-6 py-5 text-white">
              <div><p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-amber-300">Schedule details</p><h2 className="mt-1 text-xl font-black">{editingId ? "Edit timetable period" : "Add timetable period"}</h2><p className="mt-1 text-xs text-blue-100">Fill in the class schedule information.</p></div>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl bg-white/10 p-2.5 text-white transition hover:bg-white/20"><X size={19}/></button>
            </div>
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <label className="text-xs font-bold text-slate-600">Class<select required className={`${inputClass} mt-1.5`} value={form.className} onChange={(e) => updateField("className", e.target.value)}>{classOptions.map((cls) => <option key={cls} value={cls}>{cls}</option>)}</select></label>
              <label className="text-xs font-bold text-slate-600">Day<select className={`${inputClass} mt-1.5`} value={form.day} onChange={(e) => updateField("day", e.target.value)}>{DAYS.map((day) => <option key={day}>{day}</option>)}</select></label>
              <label className="text-xs font-bold text-slate-600 sm:col-span-2">Subject *<input required className={`${inputClass} mt-1.5`} value={form.subject} onChange={(e) => updateField("subject", e.target.value)} placeholder="e.g. Mathematics"/></label>
              <label className="text-xs font-bold text-slate-600">Teacher<input className={`${inputClass} mt-1.5`} value={form.teacher} onChange={(e) => updateField("teacher", e.target.value)} placeholder="Teacher name"/></label>
              <label className="text-xs font-bold text-slate-600">Room / Batch<input className={`${inputClass} mt-1.5`} value={form.room} onChange={(e) => updateField("room", e.target.value)} placeholder="Optional"/></label>
              <label className="text-xs font-bold text-slate-600">Start time<input required type="time" className={`${inputClass} mt-1.5`} value={form.startTime} onChange={(e) => updateField("startTime", e.target.value)}/></label>
              <label className="text-xs font-bold text-slate-600">End time<input required type="time" className={`${inputClass} mt-1.5`} value={form.endTime} onChange={(e) => updateField("endTime", e.target.value)}/></label>
              <label className="text-xs font-bold text-slate-600 sm:col-span-2">Notes<textarea rows={2} className={`${inputClass} mt-1.5`} value={form.notes} onChange={(e) => updateField("notes", e.target.value)} placeholder="Optional notes"/></label>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 px-5 py-4">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-100">Cancel</button>
              <button disabled={saving} className="rounded-xl bg-[#082B4C] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#12466D] disabled:opacity-60">{saving ? "Saving..." : editingId ? "Update period" : "Save period"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );

}

function Stat({ icon, label, value, detail }) {
  return <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-[#A66D00]">{icon}</span>
    <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</p><p className="mt-0.5 text-2xl font-black text-[#082B4C]">{value}</p><p className="mt-0.5 text-[11px] text-slate-400">{detail}</p></div>
  </div>;
}
