
"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { ChevronDown, Menu, X, GraduationCap } from "lucide-react";

const userMenuItems = [
  { id: "/", label: "Home" },
  { id: "/about", label: "About" },
  { id: "/gallery", label: "Gallery" },
  { id: "/contact", label: "Contact" },
  { id: "/enquiryForm", label: "Enquiry Form" },
];

const academicItems = [
  { id: "/academics/kg", label: "KG" },
  { id: "/academics/primary", label: "Primary" },
  { id: "/academics/secondary", label: "Secondary" },
  { id: "/academics/ssc", label: "SSC" },
];

const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();

  const [openDropdown, setOpenDropdown] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [mobileClasses, setMobileClasses] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const dropdownRef = useRef(null);

  // Triple-click security refs
  const homeTapCount = useRef(0);
  const homeTapTimer = useRef(null);

  const isAcademicActive = pathname.startsWith("/academics");

  // HOME: Triple click / triple tap to open Admin Login
  const handleHomeClick = (e) => {
    e.preventDefault();

    homeTapCount.current += 1;

    if (homeTapTimer.current) {
      clearTimeout(homeTapTimer.current);
    }

    if (homeTapCount.current >= 3) {
      homeTapCount.current = 0;
      clearTimeout(homeTapTimer.current);
      homeTapTimer.current = null;

      router.push("/adminlogin");
      return;
    }

    homeTapTimer.current = setTimeout(() => {
      homeTapCount.current = 0;
      homeTapTimer.current = null;

      // Normal single click or double click opens Home
      router.push("/");
    }, 1800);
  };

  // Reset timer on unmount
  useEffect(() => {
    return () => {
      if (homeTapTimer.current) {
        clearTimeout(homeTapTimer.current);
      }
    };
  }, []);

  // Close everything on route change
  useEffect(() => {
    setMobileMenu(false);
    setMobileClasses(false);
    setOpenDropdown(false);
  }, [pathname]);

  // Shrink + shadow after scrolling
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);

    onScroll();

    window.addEventListener("scroll", onScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Close desktop dropdown on outside click / Escape
  useEffect(() => {
    const onClick = (e) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target)
      ) {
        setOpenDropdown(false);
      }
    };

    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpenDropdown(false);
        setMobileMenu(false);
      }
    };

    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // Desktop link style
  const linkClass = (active) =>
    `relative px-3.5 py-2 text-sm font-semibold tracking-wide transition-colors duration-200 rounded-md
     focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A000]
     after:absolute after:left-3.5 after:right-3.5 after:-bottom-0.5 after:h-[2px] after:rounded-full after:bg-[#E5A000]
     after:origin-left after:transition-transform after:duration-300
     ${
       active
         ? "text-[#082B4C] after:scale-x-100"
         : "text-[#082B4C]/75 hover:text-[#082B4C] after:scale-x-0 hover:after:scale-x-100"
     }`;

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b-[3px] border-[#E5A000] transition-all duration-300 ${
        scrolled
          ? "bg-white/90 shadow-lg backdrop-blur-md"
          : "bg-white shadow-sm"
      }`}
    >
      <div className="mx-auto max-w-[1400px] px-3 sm:px-5 lg:px-8">
        <div
          className={`flex items-center justify-between transition-all duration-300 ${
            scrolled
              ? "h-[62px] md:h-[70px]"
              : "h-[70px] md:h-[84px]"
          }`}
        >
          {/* LOGO */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 sm:gap-3"
            aria-label="Scholar Point - Home"
          >
            <div
              className={`relative shrink-0 transition-all duration-300 ${
                scrolled
                  ? "h-[42px] w-[42px] sm:h-[48px] sm:w-[48px] md:h-[56px] md:w-[56px]"
                  : "h-[48px] w-[48px] sm:h-[58px] sm:w-[58px] md:h-[68px] md:w-[68px]"
              }`}
            >
              <Image
                src="/logo.png"
                alt="Scholar Point Logo"
                width={150}
                height={150}
                priority
                className="h-full w-full object-contain"
                sizes="(max-width: 640px) 48px, (max-width: 768px) 58px, 68px"
              />
            </div>

            <div className="flex flex-col leading-tight">
              <span className="whitespace-nowrap text-[17px] font-extrabold tracking-tight text-[#082B4C] sm:text-xl md:text-2xl">
                Scholar <span className="text-[#E5A000]">Point</span>
              </span>

              <span className="mt-1 whitespace-nowrap text-[7px] font-bold uppercase tracking-[1.3px] text-gray-500 sm:text-[9px] sm:tracking-[2px] md:text-[10px]">
                Learn • Grow • Succeed
              </span>
            </div>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav
            className="hidden items-center gap-1 lg:flex xl:gap-2"
            aria-label="Main navigation"
          >
            {userMenuItems.map((item) => (
              <Link
                key={item.id}
                href={item.id}
                onClick={
                  item.id === "/"
                    ? handleHomeClick
                    : undefined
                }
                aria-current={
                  pathname === item.id ? "page" : undefined
                }
                className={linkClass(pathname === item.id)}
              >
                {item.label}
              </Link>
            ))}

            {/* CLASSES DROPDOWN */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() =>
                  setOpenDropdown((v) => !v)
                }
                className={`flex items-center gap-1.5 ${linkClass(
                  isAcademicActive || openDropdown
                )}`}
                aria-expanded={openDropdown}
                aria-haspopup="true"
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
                <div className="absolute right-0 top-full z-50 w-60 pt-3">
                  <div className="overflow-hidden rounded-xl border border-[#E5A000]/40 bg-white py-2 shadow-2xl">
                    <div className="flex items-center gap-2 border-b border-gray-100 bg-[#FFF8E8] px-4 py-3">
                      <GraduationCap
                        size={18}
                        className="text-[#E5A000]"
                      />

                      <span className="text-xs font-bold uppercase tracking-wider text-[#082B4C]">
                        Our Classes
                      </span>
                    </div>

                    {academicItems.map((item) => (
                      <Link
                        key={item.id}
                        href={item.id}
                        aria-current={
                          pathname === item.id
                            ? "page"
                            : undefined
                        }
                        className={`block w-full border-l-[3px] px-5 py-3 text-sm font-medium transition-all duration-200 ${
                          pathname === item.id
                            ? "border-[#E5A000] bg-[#FFF4D6] text-[#082B4C]"
                            : "border-transparent text-gray-700 hover:border-[#E5A000] hover:bg-[#FFF8E8] hover:text-[#B77900]"
                        }`}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ENROLL NOW */}
            <Link
              href="/contact"
              className={`ml-2 rounded-lg px-6 py-2.5 text-sm font-bold shadow-sm transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#082B4C] focus-visible:ring-offset-2 ${
                pathname === "/enroll"
                  ? "bg-[#082B4C] text-white"
                  : "bg-[#E5A000] text-[#082B4C] hover:bg-[#082B4C] hover:text-white hover:shadow-md"
              }`}
            >
              Enroll Now
            </Link>
          </nav>

          {/* MOBILE MENU BUTTON */}
          <button
            onClick={() => setMobileMenu((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#082B4C] text-white transition-all hover:bg-[#E5A000] hover:text-[#082B4C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A000] lg:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenu}
          >
            {mobileMenu ? (
              <X size={23} />
            ) : (
              <Menu size={23} />
            )}
          </button>
        </div>
      </div>

      {/* MOBILE NAVIGATION */}
      {mobileMenu && (
        <div className="absolute left-0 top-full z-50 w-full border-t border-gray-100 bg-white shadow-xl lg:hidden">
          <nav
            className="flex max-h-[calc(100vh-90px)] flex-col gap-1.5 overflow-y-auto p-4"
            aria-label="Mobile navigation"
          >
            {userMenuItems.map((item) => (
              <Link
                key={item.id}
                href={item.id}
                onClick={
                  item.id === "/"
                    ? handleHomeClick
                    : undefined
                }
                aria-current={
                  pathname === item.id ? "page" : undefined
                }
                className={`w-full rounded-lg border-l-4 px-4 py-3 text-sm font-semibold transition-all ${
                  pathname === item.id
                    ? "border-[#E5A000] bg-[#FFF4D6] text-[#082B4C]"
                    : "border-transparent text-[#082B4C] hover:bg-[#FFF8E8]"
                }`}
              >
                {item.label}
              </Link>
            ))}

            {/* MOBILE CLASSES */}
            <div className="overflow-hidden rounded-lg">
              <button
                onClick={() =>
                  setMobileClasses((v) => !v)
                }
                className={`flex w-full items-center justify-between rounded-lg border-l-4 px-4 py-3 text-sm font-semibold transition-all ${
                  isAcademicActive || mobileClasses
                    ? "border-[#E5A000] bg-[#FFF4D6] text-[#082B4C]"
                    : "border-transparent text-[#082B4C] hover:bg-[#FFF8E8]"
                }`}
                aria-expanded={mobileClasses}
              >
                <span className="flex items-center gap-2">
                  <GraduationCap
                    size={18}
                    className="text-[#E5A000]"
                  />
                  Classes
                </span>

                <ChevronDown
                  size={18}
                  className={`transition-transform ${
                    mobileClasses ? "rotate-180" : ""
                  }`}
                />
              </button>

              {mobileClasses && (
                <div className="mt-1 rounded-lg bg-[#FFF8E8] p-2">
                  {academicItems.map((item) => (
                    <Link
                      key={item.id}
                      href={item.id}
                      aria-current={
                        pathname === item.id
                          ? "page"
                          : undefined
                      }
                      className={`block w-full rounded-md px-5 py-3 text-sm transition-all ${
                        pathname === item.id
                          ? "bg-[#E5A000] font-bold text-[#082B4C]"
                          : "text-[#082B4C] hover:bg-[#FFE6A3]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* MOBILE ENROLL NOW */}
            <Link
              href="/enroll"
              className={`mt-2 block w-full rounded-lg px-4 py-3 text-center text-sm font-bold transition-all ${
                pathname === "/enroll"
                  ? "bg-[#082B4C] text-white"
                  : "bg-[#E5A000] text-[#082B4C] hover:bg-[#082B4C] hover:text-white"
              }`}
            >
              Enroll Now
            </Link>

            <div className="mt-2 border-t border-gray-200 pt-4 text-center">
              <p className="text-xs font-medium text-gray-500">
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

