
"use client";

import {
  GraduationCap,
  Users,
  BookOpen,
  MessageSquare,
  UserCheck,
  LogOut,
  LayoutDashboard,
  Settings,
} from "lucide-react";

export default function Sidebar({ onLogout }) {
  return (
    <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col bg-[#082B4C] text-white md:flex">

      {/* Logo */}
      <div className="flex items-center gap-3 border-b border-white/10 px-6 py-6">
        <GraduationCap size={35} className="text-[#E5A000]" />

        <div>
          <h1 className="text-xl font-extrabold">
            Scholar<span className="text-[#E5A000]">Point</span>
          </h1>
          <p className="text-xs text-gray-300">Admin Panel</p>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 space-y-2 px-4 py-6">

        <div className="flex items-center gap-3 rounded-lg bg-[#E5A000] px-4 py-3 font-semibold text-[#082B4C]">
          <LayoutDashboard size={19} />
          Dashboard
        </div>

        <div className="flex cursor-pointer items-center gap-3 rounded-lg px-4 py-3 text-gray-300 transition hover:bg-white/10 hover:text-white">
          <Users size={19} />
          Students
        </div>

        <div className="flex cursor-pointer items-center gap-3 rounded-lg px-4 py-3 text-gray-300 transition hover:bg-white/10 hover:text-white">
          <MessageSquare size={19} />
          Enquiries
        </div>

        <div className="flex cursor-pointer items-center gap-3 rounded-lg px-4 py-3 text-gray-300 transition hover:bg-white/10 hover:text-white">
          <BookOpen size={19} />
          Courses
        </div>

        <div className="flex cursor-pointer items-center gap-3 rounded-lg px-4 py-3 text-gray-300 transition hover:bg-white/10 hover:text-white">
          <UserCheck size={19} />
          Admissions
        </div>

        <div className="flex cursor-pointer items-center gap-3 rounded-lg px-4 py-3 text-gray-300 transition hover:bg-white/10 hover:text-white">
          <Settings size={19} />
          Settings
        </div>

      </nav>

      {/* Logout */}
      <button
        onClick={onLogout}
        className="m-4 flex items-center gap-3 rounded-lg px-4 py-3 text-red-300 transition hover:bg-white/10"
      >
        <LogOut size={19} />
        Logout
      </button>

    </aside>
  );
}
