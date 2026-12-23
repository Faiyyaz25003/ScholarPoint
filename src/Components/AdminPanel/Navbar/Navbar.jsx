
"use client";

import {
  Bell,
  LogOut,
  Menu,
  UserRoundPlus,
} from "lucide-react";

export default function Navbar({
  onLogout,
  onMenuClick,
  onAddStudentClick,
}) {
  return (
    <header className="sticky top-0 z-40 flex min-h-[76px] items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3 shadow-sm sm:px-6 lg:px-8">

      {/* Left Section */}
      <div className="flex min-w-0 items-center gap-3">

        <button
          onClick={onMenuClick}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#082B4C] text-white transition hover:bg-[#E5A000] hover:text-[#082B4C] md:hidden"
          aria-label="Open sidebar"
        >
          <Menu size={22} />
        </button>

        <div className="min-w-0">
          <h2 className="truncate text-lg font-bold text-[#082B4C] sm:text-xl">
            Admin Dashboard
          </h2>

          <p className="mt-1 hidden text-xs text-gray-500 sm:block">
            Welcome to ScholarPoint Management
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">

        {/* Add Student */}
        <button
          type="button"
          onClick={onAddStudentClick}
          title="Add New Student"
          aria-label="Add New Student"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF4D6] text-[#082B4C] transition hover:bg-[#E5A000]"
        >
          <UserRoundPlus size={21} />
        </button>

        {/* Notification */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100"
        >
          <Bell size={20} />
        </button>

        {/* Admin Profile */}
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF4D6] text-sm font-bold text-[#082B4C] sm:h-10 sm:w-10">
          A
        </div>

        {/* Logout */}
        <button
          onClick={onLogout}
          className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 sm:px-4"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">
            Logout
          </span>
        </button>

      </div>
    </header>
  );
}
