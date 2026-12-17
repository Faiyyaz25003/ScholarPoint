
"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";

import {
  ChevronDown,
  Menu,
  X,
  GraduationCap,
} from "lucide-react";

const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();

  const [openDropdown, setOpenDropdown] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const userMenuItems = [
    { id: "/", label: "Home" },
    { id: "/about", label: "About" },
    { id: "/contact", label: "Contact" },
  ];

  const academicItems = [
    { id: "/academics/kg", label: "KG" },
    { id: "/academics/primary", label: "Primary" },
    { id: "/academics/secondary", label: "Secondary" },
    { id: "/academics/ssc", label: "SSC" },
  ];

  const isAcademicActive = pathname.startsWith("/academics");

  useEffect(() => {
    setMobileMenu(false);
    setOpenDropdown(false);
  }, [pathname]);

  const navigate = (path) => {
    router.push(path);
    setMobileMenu(false);
    setOpenDropdown(false);
  };

  const navClass = (active) =>
    `px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 ${
      active
        ? "bg-[#082B4C] text-white shadow-md"
        : "text-[#082B4C] hover:bg-[#FFF4D6] hover:text-[#B77900]"
    }`;

  return (
    <header className="relative w-full bg-white shadow-md border-b-[3px] border-[#E5A000]">

      <div className="max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-8">

        <div className="h-[70px] md:h-[84px] flex items-center justify-between">

          {/* LOGO */}
          <div
            onClick={() => navigate("/")}
            className="flex items-center gap-2 sm:gap-3 cursor-pointer shrink-0"
          >
            <div className="relative w-[48px] h-[48px] sm:w-[58px] sm:h-[58px] md:w-[68px] md:h-[68px] shrink-0">

              <Image
                src="/logo.png"
                alt="Scholart Point Logo"
                width={150}
                height={150}
                priority
                className="w-full h-full object-contain"
                sizes="(max-width: 640px) 48px, (max-width: 768px) 58px, 68px"
              />

            </div>

            <div className="flex flex-col leading-tight">

              <h1 className="text-[17px] sm:text-xl md:text-2xl font-extrabold text-[#082B4C] tracking-tight whitespace-nowrap">
                Scholart <span className="text-[#E5A000]">Point</span>
              </h1>

              <p className="text-[7px] sm:text-[9px] md:text-[10px] font-bold tracking-[1.3px] sm:tracking-[2px] text-gray-500 uppercase mt-1 whitespace-nowrap">
                Learn • Grow • Succeed
              </p>

            </div>
          </div>

          {/* DESKTOP NAVIGATION */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">

            {userMenuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={navClass(pathname === item.id)}
              >
                {item.label}
              </button>
            ))}

            {/* CLASSES DROPDOWN */}
            <div className="relative">

              <button
                onClick={() => setOpenDropdown(!openDropdown)}
                className={`flex items-center gap-2 ${navClass(
                  isAcademicActive || openDropdown
                )}`}
                aria-expanded={openDropdown}
              >
                Classes

                <ChevronDown
                  size={16}
                  className={`transition-transform duration-300 ${
                    openDropdown ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openDropdown && (
                <div className="absolute top-full right-0 pt-3 w-60 z-50">

                  <div className="bg-white rounded-xl shadow-xl border border-[#E5A000]/40 overflow-hidden py-2">

                    <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                      <GraduationCap
                        size={18}
                        className="text-[#E5A000]"
                      />

                      <span className="text-xs font-bold text-[#082B4C] uppercase tracking-wider">
                        Our Classes
                      </span>
                    </div>

                    {academicItems.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => navigate(item.id)}
                        className={`w-full text-left px-5 py-3 text-sm font-medium border-l-[3px] transition-all duration-200 ${
                          pathname === item.id
                            ? "bg-[#FFF4D6] text-[#082B4C] border-[#E5A000]"
                            : "text-gray-700 border-transparent hover:bg-[#FFF8E8] hover:text-[#B77900] hover:border-[#E5A000]"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}

                  </div>
                </div>
              )}

            </div>

            {/* FEES */}
            <button
              onClick={() => navigate("/fees")}
              className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${
                pathname === "/fees"
                  ? "bg-[#E5A000] text-[#082B4C] shadow-md"
                  : "bg-[#FFF4D6] text-[#082B4C] hover:bg-[#E5A000]"
              }`}
            >
              Fees
            </button>

          </nav>

          {/* MOBILE MENU BUTTON */}
          <button
            onClick={() => {
              setMobileMenu(!mobileMenu);
              setOpenDropdown(false);
            }}
            className="lg:hidden flex items-center justify-center w-10 h-10 rounded-lg bg-[#082B4C] text-white hover:bg-[#E5A000] hover:text-[#082B4C] transition-all"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenu}
          >
            {mobileMenu ? <X size={23} /> : <Menu size={23} />}
          </button>

        </div>
      </div>

      {/* MOBILE NAVIGATION */}
      {mobileMenu && (
        <div className="lg:hidden absolute top-full left-0 w-full bg-white shadow-xl border-t border-gray-100 z-50">

          <nav className="flex flex-col p-4 gap-2 max-h-[calc(100vh-100px)] overflow-y-auto">

            {userMenuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`w-full text-left px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
                  pathname === item.id
                    ? "bg-[#082B4C] text-white"
                    : "text-[#082B4C] hover:bg-[#FFF4D6]"
                }`}
              >
                {item.label}
              </button>
            ))}

            {/* MOBILE CLASSES */}
            <div className="rounded-lg overflow-hidden">

              <button
                onClick={() => setOpenDropdown(!openDropdown)}
                className={`w-full flex items-center justify-between px-4 py-3 text-sm font-semibold rounded-lg ${
                  isAcademicActive || openDropdown
                    ? "bg-[#082B4C] text-white"
                    : "text-[#082B4C] hover:bg-[#FFF4D6]"
                }`}
                aria-expanded={openDropdown}
              >

                <span className="flex items-center gap-2">
                  <GraduationCap size={18} />
                  Classes
                </span>

                <ChevronDown
                  size={18}
                  className={`transition-transform ${
                    openDropdown ? "rotate-180" : ""
                  }`}
                />

              </button>

              {openDropdown && (
                <div className="bg-[#FFF8E8] mt-1 rounded-lg p-2">

                  {academicItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => navigate(item.id)}
                      className={`w-full text-left px-5 py-3 text-sm rounded-md transition-all ${
                        pathname === item.id
                          ? "bg-[#E5A000] text-[#082B4C] font-bold"
                          : "text-[#082B4C] hover:bg-[#FFE6A3]"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}

                </div>
              )}

            </div>

            {/* MOBILE FEES */}
            <button
              onClick={() => navigate("/fees")}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm font-bold ${
                pathname === "/fees"
                  ? "bg-[#E5A000] text-[#082B4C]"
                  : "bg-[#FFF4D6] text-[#082B4C] hover:bg-[#E5A000]"
              }`}
            >
              Fees
            </button>

            <div className="border-t border-gray-200 mt-2 pt-4 text-center">
              <p className="text-xs text-gray-500 font-medium">
                Learn • Grow • Succeed
              </p>
            </div>

          </nav>
        </div>
      )}

    </header>
  );
};

export default Navbar;


// "use client";

// import React, { useState, useEffect } from "react";
// import Image from "next/image";
// import { usePathname, useRouter } from "next/navigation";
// import { ChevronDown, Menu, X, GraduationCap } from "lucide-react";

// const Navbar = () => {
//   const pathname = usePathname();
//   const router = useRouter();

//   const [openDropdown, setOpenDropdown] = useState(false);
//   const [mobileMenu, setMobileMenu] = useState(false);

//   const userMenuItems = [
//     { id: "/", label: "Home" },
//     { id: "/about", label: "About" },
//     { id: "/contact", label: "Contact" },
//   ];

//   // Classes Dropdown Items
//   const academicItems = [
//     { id: "/academics/kg", label: "KG" },
//     { id: "/academics/primary", label: "Primary" },
//     { id: "/academics/secondary", label: "Secondary" },
//     { id: "/academics/ssc", label: "SSC" },
//   ];

//   const isAcademicActive = pathname.startsWith("/academics");

//   useEffect(() => {
//     setMobileMenu(false);
//     setOpenDropdown(false);
//   }, [pathname]);

//   const navigate = (path) => {
//     router.push(path);
//     setMobileMenu(false);
//     setOpenDropdown(false);
//   };

//   const navClass = (active) =>
//     `px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 ${
//       active
//         ? "bg-[#082B4C] text-white shadow-md"
//         : "text-[#082B4C] hover:bg-[#FFF4D6] hover:text-[#B77900]"
//     }`;

//   return (
//     <header className="fixed top-0 left-0 w-full z-50 bg-white shadow-md border-b-[3px] border-[#E5A000]">
//       <div className="max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-8">
//         <div className="h-[76px] md:h-[84px] flex items-center justify-between">
//           {/* LOGO AND BRANDING */}
//           <div
//             onClick={() => navigate("/")}
//             className="flex items-center gap-2 sm:gap-3 cursor-pointer shrink-0"
//           >
//             <div className="relative w-[48px] h-[48px] sm:w-[58px] sm:h-[58px] md:w-[68px] md:h-[68px] shrink-0">
//               <Image
//                 src="/logo.png"
//                 alt="Scholart Point Logo"
//                 width={150}
//                 height={150}
//                 priority
//                 className="w-full h-full object-contain"
//                 sizes="(max-width: 640px) 48px, (max-width: 768px) 58px, 68px"
//               />
//             </div>

//             <div className="flex flex-col leading-tight">
//               <h1 className="text-[17px] sm:text-xl md:text-2xl font-extrabold text-[#082B4C] tracking-tight whitespace-nowrap">
//                 Scholart <span className="text-[#E5A000]">Point</span>
//               </h1>

//               <p className="text-[7px] sm:text-[9px] md:text-[10px] font-bold tracking-[1.3px] sm:tracking-[2px] text-gray-500 uppercase mt-1 whitespace-nowrap">
//                 Learn • Grow • Succeed
//               </p>
//             </div>
//           </div>

//           {/* DESKTOP NAVIGATION */}
//           <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
//             {userMenuItems.map((item) => (
//               <button
//                 key={item.id}
//                 onClick={() => navigate(item.id)}
//                 className={navClass(pathname === item.id)}
//               >
//                 {item.label}
//               </button>
//             ))}

//             {/* CLASSES DROPDOWN */}
//             <div className="relative">
//               <button
//                 onClick={() => setOpenDropdown(!openDropdown)}
//                 className={`flex items-center gap-2 ${navClass(
//                   isAcademicActive || openDropdown,
//                 )}`}
//                 aria-expanded={openDropdown}
//               >
//                 academics
//                 <ChevronDown
//                   size={16}
//                   className={`transition-transform duration-300 ${
//                     openDropdown ? "rotate-180" : ""
//                   }`}
//                 />
//               </button>

//               {openDropdown && (
//                 <div className="absolute top-full right-0 pt-3 w-60 z-50">
//                   <div className="bg-white rounded-xl shadow-xl border border-[#E5A000]/40 overflow-hidden py-2">
//                     <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
//                       <GraduationCap size={18} className="text-[#E5A000]" />

//                       <span className="text-xs font-bold text-[#082B4C] uppercase tracking-wider">
//                         Our Classes
//                       </span>
//                     </div>

//                     {academicItems.map((item) => (
//                       <button
//                         key={item.id}
//                         onClick={() => navigate(item.id)}
//                         className={`w-full text-left px-5 py-3 text-sm font-medium border-l-[3px] transition-all duration-200 ${
//                           pathname === item.id
//                             ? "bg-[#FFF4D6] text-[#082B4C] border-[#E5A000]"
//                             : "text-gray-700 border-transparent hover:bg-[#FFF8E8] hover:text-[#B77900] hover:border-[#E5A000]"
//                         }`}
//                       >
//                         {item.label}
//                       </button>
//                     ))}
//                   </div>
//                 </div>
//               )}
//             </div>

//             {/* FEES LAST */}
//             <button
//               onClick={() => navigate("/fees")}
//               className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${
//                 pathname === "/fees"
//                   ? "bg-[#E5A000] text-[#082B4C] shadow-md"
//                   : "bg-[#FFF4D6] text-[#082B4C] hover:bg-[#E5A000]"
//               }`}
//             >
//               Fees
//             </button>
//           </nav>

//           {/* MOBILE MENU BUTTON */}
//           <button
//             onClick={() => {
//               setMobileMenu(!mobileMenu);
//               setOpenDropdown(false);
//             }}
//             className="lg:hidden flex items-center justify-center w-10 h-10 rounded-lg bg-[#082B4C] text-white hover:bg-[#E5A000] hover:text-[#082B4C] transition-all"
//             aria-label="Toggle navigation menu"
//             aria-expanded={mobileMenu}
//           >
//             {mobileMenu ? <X size={23} /> : <Menu size={23} />}
//           </button>
//         </div>
//       </div>

//       {/* MOBILE NAVIGATION */}
//       {mobileMenu && (
//         <div className="lg:hidden absolute top-full left-0 w-full bg-white shadow-xl border-t border-gray-100">
//           <nav className="flex flex-col p-4 gap-2 max-h-[calc(100vh-76px)] overflow-y-auto">
//             {userMenuItems.map((item) => (
//               <button
//                 key={item.id}
//                 onClick={() => navigate(item.id)}
//                 className={`w-full text-left px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
//                   pathname === item.id
//                     ? "bg-[#082B4C] text-white"
//                     : "text-[#082B4C] hover:bg-[#FFF4D6]"
//                 }`}
//               >
//                 {item.label}
//               </button>
//             ))}

//             {/* MOBILE CLASSES DROPDOWN */}
//             <div className="rounded-lg overflow-hidden">
//               <button
//                 onClick={() => setOpenDropdown(!openDropdown)}
//                 className={`w-full flex items-center justify-between px-4 py-3 text-sm font-semibold rounded-lg ${
//                   isAcademicActive || openDropdown
//                     ? "bg-[#082B4C] text-white"
//                     : "text-[#082B4C] hover:bg-[#FFF4D6]"
//                 }`}
//                 aria-expanded={openDropdown}
//               >
//                 <span className="flex items-center gap-2">
//                   <GraduationCap size={18} />
//                   Classes
//                 </span>

//                 <ChevronDown
//                   size={18}
//                   className={`transition-transform ${
//                     openDropdown ? "rotate-180" : ""
//                   }`}
//                 />
//               </button>

//               {openDropdown && (
//                 <div className="bg-[#FFF8E8] mt-1 rounded-lg p-2">
//                   {academicItems.map((item) => (
//                     <button
//                       key={item.id}
//                       onClick={() => navigate(item.id)}
//                       className={`w-full text-left px-5 py-3 text-sm rounded-md transition-all ${
//                         pathname === item.id
//                           ? "bg-[#E5A000] text-[#082B4C] font-bold"
//                           : "text-[#082B4C] hover:bg-[#FFE6A3]"
//                       }`}
//                     >
//                       {item.label}
//                     </button>
//                   ))}
//                 </div>
//               )}
//             </div>

//             {/* MOBILE FEES */}
//             <button
//               onClick={() => navigate("/fees")}
//               className={`w-full text-left px-4 py-3 rounded-lg text-sm font-bold ${
//                 pathname === "/fees"
//                   ? "bg-[#E5A000] text-[#082B4C]"
//                   : "bg-[#FFF4D6] text-[#082B4C] hover:bg-[#E5A000]"
//               }`}
//             >
//               Fees
//             </button>

//             {/* MOBILE FOOTER */}
//             <div className="border-t border-gray-200 mt-2 pt-4 text-center">
//               <p className="text-xs text-gray-500 font-medium">
//                 Learn • Grow • Succeed
//               </p>
//             </div>
//           </nav>
//         </div>
//       )}
//     </header>
//   );
// };

// export default Navbar;
