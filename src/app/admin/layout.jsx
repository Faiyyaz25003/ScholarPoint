
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import Sidebar from "@/Components/AdminPanel/Sidebar/Sidebar";
import Navbar from "@/Components/AdminPanel/Navbar/Navbar";

export default function AdminLayout({ children }) {
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    sessionStorage.removeItem("scholarpoint_admin");
    sessionStorage.removeItem("scholarpoint_token");
    sessionStorage.removeItem("scholarpoint_admin_data");

    router.replace("/adminlogin");
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Sidebar */}
      <Sidebar
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {/* Main Content */}
      <div className="min-h-screen md:ml-64">

        {/* Navbar */}
        <Navbar
          onLogout={handleLogout}
          onMenuClick={() => setMobileOpen(true)}
          onAddStudentClick={() => {
            window.dispatchEvent(
              new Event("open-add-student")
            );
          }}
        />

        {/* Page Content */}
        <main className="min-h-[calc(100vh-72px)] p-3 sm:p-5">
          {children}
        </main>

      </div>

    </div>
  );
}



// "use client";

// import { useEffect, useState } from "react";
// import { usePathname, useRouter } from "next/navigation";
// import { LockKeyhole, Eye, EyeOff, X } from "lucide-react";

// import Sidebar from "@/Components/AdminPanel/Sidebar/Sidebar";
// import Navbar from "@/Components/AdminPanel/Navbar/Navbar";

// // Yahan apna password change karein
// const ADMIN_PAGE_PASSWORD = "scholarpoint@2015";

// export default function AdminLayout({ children }) {
//   const pathname = usePathname();
//   const router = useRouter();

//   const [mobileOpen, setMobileOpen] = useState(false);
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [isVerified, setIsVerified] = useState(false);
//   const [error, setError] = useState("");

//   // Har naye admin page par password dobara maangega
//   useEffect(() => {
//     setIsVerified(false);
//     setPassword("");
//     setError("");
//   }, [pathname]);

//   const handleVerify = (e) => {
//     e.preventDefault();

//     if (password === ADMIN_PAGE_PASSWORD) {
//       setIsVerified(true);
//       setPassword("");
//       setError("");
//     } else {
//       setError("Incorrect password. Please try again.");
//       setPassword("");
//     }
//   };

//   const handleLogout = () => {
//     sessionStorage.removeItem("scholarpoint_admin");
//     sessionStorage.removeItem("admin_page_verified");
//     router.push("/adminlogin");
//   };

//   return (
//     <div className="min-h-screen bg-gray-50">

//       {/* Sidebar */}
//       <Sidebar
//         onLogout={handleLogout}
//         mobileOpen={mobileOpen}
//         onClose={() => setMobileOpen(false)}
//       />

//       {/* Main Content */}
//       <div className="min-h-screen md:ml-64">

//         {/* Navbar */}
//         <Navbar
//           onLogout={handleLogout}
//           onMenuClick={() => setMobileOpen(true)}
//           onAddStudentClick={() => {
//             window.dispatchEvent(new Event("open-add-student"));
//           }}
//         />

//         {/* Page Content */}
//         <main className="min-h-[calc(100vh-72px)] p-3 sm:p-5">
//           {children}
//         </main>
//       </div>

//       {/* Password Protection */}
//       {!isVerified && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#082B4C]/75 px-4 backdrop-blur-sm">

//           <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-8">

//             <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#082B4C]">
//               <LockKeyhole size={30} className="text-[#E5A000]" />
//             </div>

//             <h2 className="text-center text-2xl font-bold text-[#082B4C]">
//               Password Required
//             </h2>

//             <p className="mt-2 text-center text-sm text-gray-500">
//               Enter your password to access this admin page.
//             </p>

//             <form onSubmit={handleVerify} className="mt-6">

//               <label className="mb-2 block text-sm font-semibold text-gray-700">
//                 Admin Password
//               </label>

//               <div className="relative">
//                 <input
//                   type={showPassword ? "text" : "password"}
//                   value={password}
//                   onChange={(e) => {
//                     setPassword(e.target.value);
//                     setError("");
//                   }}
//                   placeholder="Enter password"
//                   autoFocus
//                   className="h-12 w-full rounded-lg border border-gray-300 px-4 pr-12 text-sm outline-none focus:border-[#E5A000] focus:ring-2 focus:ring-[#E5A000]/20"
//                 />

//                 <button
//                   type="button"
//                   onClick={() => setShowPassword(!showPassword)}
//                   className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
//                   aria-label="Toggle password visibility"
//                 >
//                   {showPassword ? (
//                     <EyeOff size={19} />
//                   ) : (
//                     <Eye size={19} />
//                   )}
//                 </button>
//               </div>

//               {error && (
//                 <p className="mt-2 text-sm font-medium text-red-600">
//                   {error}
//                 </p>
//               )}

//               <button
//                 type="submit"
//                 className="mt-5 flex h-12 w-full items-center justify-center rounded-lg bg-[#082B4C] font-semibold text-white transition hover:bg-[#103e68]"
//               >
//                 Verify Password
//               </button>

//             </form>

//             <p className="mt-4 text-center text-xs text-gray-400">
//               ScholarPoint Admin Security
//             </p>

//           </div>
//         </div>
//       )}

//     </div>
//   );
// }
