
"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  Search,
  User,
  ChevronDown,
  Settings,
  LogOut,
  UserRoundPlus,
  CalendarDays,
  Menu,
  LayoutDashboard,
} from "lucide-react";

import Calender from "@/Components/AdminPanel/Calender/Calender";
import AddStudentForm from "../AddStudentForm/AddStudentForm";

const STUDENTS_KEY = "scholarpoint_students_v1";

export default function Navbar({
  onLogout,
  onMenuClick,
  onAddStudentClick,
}) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [search, setSearch] = useState("");
  const [activeView, setActiveView] = useState(null);

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".profile-dropdown")) {
        setIsProfileOpen(false);
      }

      if (!e.target.closest(".notification-dropdown")) {
        setIsNotificationOpen(false);
      }
    };

    document.addEventListener("click", handleClickOutside);

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  // Notifications
  const notifications = [
    {
      id: 1,
      title: "Welcome to ScholarPoint",
      message: "Your admin dashboard is ready.",
      time: "Today",
      unread: true,
    },
  ];

  const unreadCount = notifications.filter(
    (item) => item.unread
  ).length;

  // Calendar toggle
  const handleCalendarClick = () => {
    setActiveView((prev) =>
      prev === "calendar" ? null : "calendar"
    );

    setIsProfileOpen(false);
    setIsNotificationOpen(false);
  };

  // Add Student toggle
  const handleAddStudent = () => {
    setActiveView((prev) =>
      prev === "student" ? null : "student"
    );

    setIsProfileOpen(false);
    setIsNotificationOpen(false);
  };

  // Save Student
  const handleSaveStudent = (newStudent) => {
    try {
      const storedStudents = localStorage.getItem(STUDENTS_KEY);

      const students = storedStudents
        ? JSON.parse(storedStudents)
        : [];

      if (!Array.isArray(students)) {
        throw new Error("Invalid student data");
      }

      const updatedStudents = [...students, newStudent];

      localStorage.setItem(
        STUDENTS_KEY,
        JSON.stringify(updatedStudents)
      );

      // Notify other admin pages
      window.dispatchEvent(
        new Event("scholarpoint-data-change")
      );

      // Notify parent layout if callback is provided
      onAddStudentClick?.(newStudent);

      setActiveView(null);

      alert("Student added successfully!");
    } catch (error) {
      console.error("Student save error:", error);
      alert("Unable to save student. Please try again.");
    }
  };

  // Logout
  const handleLogout = () => {
    setIsProfileOpen(false);
    onLogout?.();
  };

  return (
    <>
      {/* NAVBAR */}
      <header
        className={`sticky top-0 z-40 w-full border-b border-gray-200 bg-white transition-all duration-300 ${
          isScrolled ? "shadow-md" : "shadow-sm"
        }`}
      >
        <div className="flex h-[72px] items-center justify-between gap-3 px-3 sm:px-5 lg:px-6">

          {/* LEFT SECTION */}
          <div className="flex min-w-0 items-center gap-3">

            {/* Mobile Menu */}
            <button
              type="button"
              onClick={onMenuClick}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#082B4C] transition hover:bg-gray-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={23} />
            </button>

            {/* Dashboard Title */}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <LayoutDashboard
                  size={20}
                  className="hidden text-[#E5A000] sm:block"
                />

                <h1 className="truncate text-base font-bold text-[#082B4C] sm:text-lg">
                  Admin Dashboard
                </h1>
              </div>

              <p className="hidden text-xs text-gray-500 sm:block">
                Welcome back to ScholarPoint
              </p>
            </div>
          </div>

          {/* RIGHT SECTION */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">

            {/* Search */}
            <div className="relative hidden md:block">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-10 w-40 rounded-lg border border-gray-200 bg-gray-50 pl-9 pr-3 text-sm outline-none transition focus:border-[#E5A000] focus:bg-white lg:w-52"
              />
            </div>

            {/* Add Student */}
            <button
              type="button"
              onClick={handleAddStudent}
              className={`flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-white transition ${
                activeView === "student"
                  ? "bg-[#E5A000]"
                  : "bg-[#082B4C] hover:bg-[#103e68]"
              }`}
            >
              <UserRoundPlus size={17} />

              <span className="hidden sm:inline">
                Add Student
              </span>
            </button>

            {/* Calendar */}
            <button
              type="button"
              onClick={handleCalendarClick}
              className={`flex h-10 w-10 items-center justify-center rounded-lg transition ${
                activeView === "calendar"
                  ? "bg-[#082B4C] text-white"
                  : "bg-gray-100 text-[#082B4C] hover:bg-gray-200"
              }`}
              title="Calender"
              aria-label="Open Calender"
            >
              <CalendarDays size={20} />
            </button>

            {/* Notifications */}
            <div className="notification-dropdown relative">
              <button
                type="button"
                onClick={() => {
                  setIsNotificationOpen((prev) => !prev);
                  setIsProfileOpen(false);
                }}
                className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-[#082B4C] transition hover:bg-gray-200"
                aria-label="Notifications"
              >
                <Bell size={20} />

                {unreadCount > 0 && (
                  <span className="absolute right-2 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
                )}
              </button>

              {isNotificationOpen && (
                <div className="absolute right-0 top-12 z-50 w-[290px] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl sm:w-80">

                  <div className="flex items-center justify-between border-b px-4 py-3">
                    <h3 className="font-bold text-[#082B4C]">
                      Notifications
                    </h3>

                    <span className="rounded-full bg-yellow-100 px-2 py-1 text-xs font-semibold text-yellow-700">
                      {unreadCount} New
                    </span>
                  </div>

                  <div className="max-h-72 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map((item) => (
                        <div
                          key={item.id}
                          className="border-b px-4 py-3 last:border-0 hover:bg-gray-50"
                        >
                          <div className="flex gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-yellow-100 text-[#082B4C]">
                              <Bell size={17} />
                            </div>

                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-gray-800">
                                {item.title}
                              </p>

                              <p className="mt-1 text-xs text-gray-500">
                                {item.message}
                              </p>

                              <p className="mt-1 text-[11px] text-gray-400">
                                {item.time}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="p-5 text-center text-sm text-gray-500">
                        No notifications
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="profile-dropdown relative">
              <button
                type="button"
                onClick={() => {
                  setIsProfileOpen((prev) => !prev);
                  setIsNotificationOpen(false);
                }}
                className="flex h-10 items-center gap-2 rounded-lg px-2 transition hover:bg-gray-100"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#082B4C] text-white">
                  <User size={19} />
                </div>

                <div className="hidden text-left sm:block">
                  <p className="text-sm font-semibold text-[#082B4C]">
                    Admin
                  </p>

                  <p className="text-[11px] text-gray-500">
                    Administrator
                  </p>
                </div>

                <ChevronDown
                  size={16}
                  className="hidden text-gray-500 sm:block"
                />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 top-12 z-50 w-52 overflow-hidden rounded-xl border border-gray-200 bg-white py-2 shadow-xl">

                  <div className="border-b px-4 py-3">
                    <p className="text-sm font-bold text-[#082B4C]">
                      ScholarPoint Admin
                    </p>

                    <p className="text-xs text-gray-500">
                      Administrator
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsProfileOpen(false)}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition hover:bg-gray-100"
                  >
                    <User size={17} />
                    My Profile
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsProfileOpen(false)}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition hover:bg-gray-100"
                  >
                    <Settings size={17} />
                    Settings
                  </button>

                  <div className="my-1 border-t" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      {(activeView === "calendar" || activeView === "student") && (
        <div className="fixed inset-x-0 bottom-0 top-[72px] z-30 overflow-y-auto bg-gray-50 md:left-64">

          {/* CALENDAR */}
          {activeView === "calendar" && (
            <div className="p-3 sm:p-5">
              <Calender />
            </div>
          )}

          {/* ADD STUDENT FORM */}
          {activeView === "student" && (
            <AddStudentForm
              onClose={() => setActiveView(null)}
              onSave={handleSaveStudent}
            />
          )}
        </div>
      )}
    </>
  );
}
