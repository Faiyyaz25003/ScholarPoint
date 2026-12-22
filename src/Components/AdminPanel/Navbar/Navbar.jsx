
"use client";

import { Bell, LogOut } from "lucide-react";

export default function Navbar({ onLogout }) {
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between border-b bg-white px-5 py-4 shadow-sm sm:px-8">

      <div>
        <h2 className="text-xl font-bold text-[#082B4C]">
          Admin Dashboard
        </h2>

        <p className="mt-1 text-xs text-gray-500">
          Welcome to ScholarPoint Management
        </p>
      </div>

      <div className="flex items-center gap-4">

        <Bell size={21} className="text-gray-500" />

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF4D6] font-bold text-[#082B4C]">
          A
        </div>

        <button
          onClick={onLogout}
          className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
        >
          <LogOut size={16} />
          Logout
        </button>

      </div>
    </header>
  );
}
