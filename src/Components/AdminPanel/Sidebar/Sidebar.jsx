
"use client";

import {
  LayoutDashboard,
  Users,
  ClipboardList,
  Wallet,
  CalendarDays,
  CalendarRange,
  Calculator,
  LogOut,
  X,
  GraduationCap,
  FileBarChart,
  ClipboardCheck,
} from "lucide-react";

const menuItems = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    path: "/admin/dashboard",
  },
  {
    title: "Student Details",
    icon: Users,
    path: "/admin/students",
  },
  {
    title: "Admission List",
    icon: ClipboardList,
    path: "/admin/admissions",
  },
  {
    title: "Regular Fees",
    icon: Wallet,
    path: "/admin/regularfees",
  },
  {
    title: "Monthly Fees",
    icon: CalendarDays,
    path: "/admin/monthlyfees",
  },
  {
    title: "Yearly Fees",
    icon: CalendarRange,
    path: "/admin/yearlyfees",
  },
  {
    title: "Maths Test Marks",
    icon: Calculator,
    path: "/admin/mathstestmarks",
  },
  {
    title: "Attendance",
    icon: ClipboardCheck,
    path: "/admin/attendance",
  },
  {
    title: "Generate Report",
    icon: FileBarChart,
    path: "/admin/generatereport",
  },
];

export default function Sidebar({ onLogout, mobileOpen, onClose }) {
  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col
        bg-[#082B4C] text-white shadow-xl transition-transform duration-300
        ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        md:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E5A000]">
              <GraduationCap
                size={27}
                className="text-[#082B4C]"
              />
            </div>

            <div>
              <h2 className="text-xl font-bold">ScholarPoint</h2>
              <p className="text-xs text-gray-300">Admin Panel</p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1 hover:bg-white/10 md:hidden"
          >
            <X size={22} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 overflow-y-auto px-3 py-5">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Main Menu
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <a
                key={item.path}
                href={item.path}
                onClick={onClose}
                className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-gray-200 transition hover:bg-[#E5A000] hover:text-[#082B4C]"
              >
                <Icon size={19} className="shrink-0" />

                <span>{item.title}</span>
              </a>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="border-t border-white/10 p-4">
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-white transition hover:bg-red-500"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}



// "use client";

// import {
//   LayoutDashboard,
//   Users,
//   ClipboardList,
//   Wallet,
//   CalendarDays,
//   CalendarRange,
//   Calculator,
//   LogOut,
//   X,
//   GraduationCap,
// } from "lucide-react";

// const menuItems = [
//   {
//     title: "Dashboard",
//     icon: LayoutDashboard,
//     path: "/admin/dashboard",
//   },
//   {
//     title: "Student Details",
//     icon: Users,
//     path: "/admin/students",
//   },
//   {
//     title: "All Entries / Admission List",
//     icon: ClipboardList,
//     path: "/admin/admissions",
//   },
//   {
//     title: "Regular Fees",
//     icon: Wallet,
//     path: "/admin/regularfees",
//   },
//   {
//     title: "Monthly Fees",
//     icon: CalendarDays,
//     path: "/admin/monthlyfees",
//   },
//   {
//     title: "Yearly Fees",
//     icon: CalendarRange,
//     path: "/admin/yearlyfees",
//   },
//   {
//     title: "Maths Test Marks",
//     icon: Calculator,
//     path: "/admin/mathstestmarks",
//   },
// ];

// export default function Sidebar({ onLogout, mobileOpen, onClose }) {
//   return (
//     <>
//       {/* Mobile Overlay */}
//       {mobileOpen && (
//         <div
//           onClick={onClose}
//           className="fixed inset-0 z-40 bg-black/50 md:hidden"
//         />
//       )}

//       <aside
//         className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col
//         bg-[#082B4C] text-white shadow-xl transition-transform duration-300
//         ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
//         md:translate-x-0`}
//       >
//         {/* Logo */}
//         <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
//           <div className="flex items-center gap-3">
//             <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E5A000]">
//               <GraduationCap size={27} className="text-[#082B4C]" />
//             </div>

//             <div>
//               <h2 className="text-xl font-bold">ScholarPoint</h2>
//               <p className="text-xs text-gray-300">Admin Panel</p>
//             </div>
//           </div>

//           <button
//             onClick={onClose}
//             aria-label="Close sidebar"
//             className="rounded-lg p-1 hover:bg-white/10 md:hidden"
//           >
//             <X size={22} />
//           </button>
//         </div>

//         {/* Navigation */}
//         <nav className="flex-1 space-y-2 overflow-y-auto px-3 py-5">
//           <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
//             Main Menu
//           </p>

//           {menuItems.map((item) => {
//             const Icon = item.icon;

//             return (
//               <a
//                 key={item.path}
//                 href={item.path}
//                 onClick={onClose}
//                 className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-gray-200 transition hover:bg-[#E5A000] hover:text-[#082B4C]"
//               >
//                 <Icon size={19} className="shrink-0" />
//                 <span>{item.title}</span>
//               </a>
//             );
//           })}
//         </nav>

//         {/* Logout */}
//         <div className="border-t border-white/10 p-4">
//           <button
//             onClick={onLogout}
//             className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-white transition hover:bg-red-500"
//           >
//             <LogOut size={19} />
//             Logout
//           </button>
//         </div>
//       </aside>
//     </>
//   );
// }
