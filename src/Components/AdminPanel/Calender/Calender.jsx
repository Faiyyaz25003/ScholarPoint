"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays, ChevronLeft, ChevronRight, Plus, Pencil, Trash2,
  Clock, CalendarCheck, X, Search
} from "lucide-react";


const EVENTS_KEY = "scholarpoint_calendar_events_v1";

const getISTDate = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${values.year}-${values.month}-${values.day}`;
};

const emptyForm = (date = "") => ({
  title: "",
  date,
  time: "",
  description: "",
});

const formatDate = (date) => {
  if (!date) return "";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export default function Calender() {
  const [today, setToday] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [viewDate, setViewDate] = useState(null);
  const [events, setEvents] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [search, setSearch] = useState("");

  useEffect(() => {
    const currentDate = getISTDate();
    setToday(currentDate);
    setSelectedDate(currentDate);
    const [year, month] = currentDate.split("-").map(Number);
    setViewDate(new Date(year, month - 1, 1));

    try {
      const saved = localStorage.getItem(EVENTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setEvents(parsed);
      }
    } catch {
      setEvents([]);
    }
  }, []);

  useEffect(() => {
    if (today) localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
  }, [events, today]);

  const year = viewDate?.getFullYear();
  const month = viewDate?.getMonth();
  const monthName = viewDate
    ? viewDate.toLocaleDateString("en-IN", { month: "long", year: "numeric" })
    : "";
  const firstDay = viewDate ? new Date(year, month, 1).getDay() : 0;
  const daysInMonth = viewDate ? new Date(year, month + 1, 0).getDate() : 0;

  const selectedEvents = useMemo(
    () => events
      .filter((event) => event.date === selectedDate)
      .sort((a, b) => (a.time || "").localeCompare(b.time || "")),
    [events, selectedDate]
  );

  const upcomingEvents = useMemo(
    () => events
      .filter((event) => event.date >= today)
      .sort((a, b) =>
        a.date.localeCompare(b.date) ||
        (a.time || "").localeCompare(b.time || "")
      )
      .filter((event) =>
        `${event.title} ${event.description || ""}`.toLowerCase().includes(search.toLowerCase())
      ),
    [events, today, search]
  );

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm(selectedDate));
    setFormOpen(true);
  };

  const openEditForm = (event) => {
    setEditingId(event.id);
    setForm({
      title: event.title,
      date: event.date,
      time: event.time || "",
      description: event.description || "",
    });
    setFormOpen(true);
  };

  const saveEvent = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.date) return;

    if (editingId) {
      setEvents((prev) => prev.map((event) =>
        event.id === editingId
          ? { ...event, ...form, title: form.title.trim() }
          : event
      ));
    } else {
      setEvents((prev) => [...prev, {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        ...form,
        title: form.title.trim(),
      }]);
    }

    setSelectedDate(form.date);
    const [y, m] = form.date.split("-").map(Number);
    setViewDate(new Date(y, m - 1, 1));
    setFormOpen(false);
    setEditingId(null);
    setForm(emptyForm());
  };

  const deleteEvent = (id) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      setEvents((prev) => prev.filter((event) => event.id !== id));
    }
  };

  const selectDate = (day) => {
    const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    setSelectedDate(date);
    setFormOpen(false);
  };

  const goToDate = (date) => {
    setSelectedDate(date);
    const [y, m] = date.split("-").map(Number);
    setViewDate(new Date(y, m - 1, 1));
    setFormOpen(false);
  };

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">

      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#082B4C] p-5 text-white shadow-sm sm:flex-row sm:items-center sm:p-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/10 p-3"><CalendarDays size={28} /></div>
            <div>
              <p className="text-xs font-semibold tracking-widest text-blue-200">SCHOLARPOINT MANAGEMENT</p>
              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Event Calendar</h1>
              <p className="mt-1 text-sm text-blue-100">Plan and manage your important dates and events.</p>
            </div>
          </div>
          <button onClick={openAddForm} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E5A000] px-5 py-3 text-sm font-bold text-[#082B4C] transition hover:bg-amber-300">
            <Plus size={18} /> Add New Event
          </button>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-6 flex items-center justify-between">
              <button onClick={() => setViewDate(new Date(year, month - 1, 1))} className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100" aria-label="Previous month"><ChevronLeft /></button>
              <div className="text-center">
                <h2 className="text-xl font-bold text-[#082B4C]">{monthName}</h2>
                <p className="mt-1 text-xs text-slate-400">Select a date to view its events</p>
              </div>
              <button onClick={() => setViewDate(new Date(year, month + 1, 1))} className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100" aria-label="Next month"><ChevronRight /></button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) =>
                <div key={day} className="py-3 text-xs font-bold text-slate-400">{day}</div>
              )}
              {Array.from({ length: firstDay }).map((_, i) => <div key={`blank-${i}`} />)}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const isToday = date === today;
                const isSelected = date === selectedDate;
                const hasEvents = events.some((event) => event.date === date);
                return (
                  <button key={day} onClick={() => selectDate(day)}
                    className={`relative flex min-h-14 flex-col items-center justify-center rounded-xl text-sm font-semibold transition sm:min-h-20
                      ${isSelected ? "bg-[#082B4C] text-white shadow-md" : "text-slate-700 hover:bg-amber-50"}
                      ${isToday && !isSelected ? "border-2 border-[#E5A000] text-[#082B4C]" : ""}`}>
                    <span>{day}</span>
                    {hasEvents && <span className={`mt-1 h-1.5 w-1.5 rounded-full ${isSelected ? "bg-[#E5A000]" : "bg-[#E5A000]"}`} />}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#E5A000]" /> Event scheduled</span>
                <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full border-2 border-[#E5A000]" /> Today</span>
              </div>
              <button onClick={() => goToDate(today)} className="rounded-lg bg-[#FFF4D6] px-4 py-2 text-xs font-bold text-[#082B4C] hover:bg-[#E5A000]">Go to Today</button>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            {!formOpen ? (
              <>
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#082B4C]">{formatDate(selectedDate)}</h2>
                    <p className="mt-1 text-xs text-slate-500">{selectedEvents.length} event(s) scheduled</p>
                  </div>
                  <button onClick={openAddForm} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#082B4C] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#E5A000] hover:text-[#082B4C]"><Plus size={15} /> Add Event</button>
                </div>

                <div className="max-h-72 space-y-3 overflow-y-auto">
                  {selectedEvents.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                      <CalendarCheck size={32} className="mx-auto text-slate-300" />
                      <p className="mt-3 text-sm font-semibold text-slate-600">No events on this date</p>
                      <p className="mt-1 text-xs text-slate-400">Add an event to your calendar.</p>
                    </div>
                  ) : selectedEvents.map((event) => (
                    <article key={event.id} className="rounded-xl border border-slate-200 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="break-words font-bold text-[#082B4C]">{event.title}</h3>
                          {event.time && <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><Clock size={13} />{event.time}</p>}
                        </div>
                        <div className="flex shrink-0 gap-1">
                          <button onClick={() => openEditForm(event)} className="rounded-lg p-2 text-blue-600 hover:bg-blue-50" title="Edit"><Pencil size={16} /></button>
                          <button onClick={() => deleteEvent(event.id)} className="rounded-lg p-2 text-red-500 hover:bg-red-50" title="Delete"><Trash2 size={16} /></button>
                        </div>
                      </div>
                      {event.description && <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">{event.description}</p>}
                    </article>
                  ))}
                </div>
              </>
            ) : (
              <form onSubmit={saveEvent} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#082B4C]">{editingId ? "Edit Event" : "Add New Event"}</h2>
                  <button type="button" onClick={() => setFormOpen(false)} className="rounded-lg p-2 hover:bg-slate-100"><X size={19} /></button>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Event Name *</label>
                  <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Parent Teacher Meeting" className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#E5A000]" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Event Date *</label>
                  <input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#E5A000]" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Event Time</label>
                  <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#E5A000]" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Description</label>
                  <textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Write event details..." className="w-full resize-none rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#E5A000]" />
                </div>
                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={() => setFormOpen(false)} className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                  <button type="submit" className="flex-1 rounded-xl bg-[#082B4C] py-3 text-sm font-bold text-white hover:bg-[#E5A000] hover:text-[#082B4C]">{editingId ? "Update Event" : "Save Event"}</button>
                </div>
              </form>
            )}
          </section>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#082B4C]">Upcoming Events</h2>
              <p className="mt-1 text-xs text-slate-500">Your future scheduled activities</p>
            </div>
            <div className="relative w-full sm:max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search events..." className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#E5A000]" />
            </div>
          </div>
          {upcomingEvents.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">No upcoming events found.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {upcomingEvents.map((event) => (
                <button key={event.id} onClick={() => goToDate(event.date)} className="rounded-xl border border-slate-200 p-4 text-left transition hover:border-[#E5A000] hover:bg-amber-50/40">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-[#082B4C]">{event.title}</h3>
                    <ChevronRight size={17} className="shrink-0 text-slate-400" />
                  </div>
                  <p className="mt-2 text-xs font-semibold text-[#B77900]">{formatDate(event.date)}</p>
                  {event.time && <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><Clock size={13} />{event.time}</p>}
                  {event.description && <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">{event.description}</p>}
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
