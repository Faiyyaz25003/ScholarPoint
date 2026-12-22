"use client";

import React from "react";
import { Mail, Phone } from "lucide-react";
import { FaFacebookF, FaInstagram, FaLinkedinIn } from "react-icons/fa6";

const TopBar = () => {
  return (
    <div className="w-full bg-[#082B4C] text-white">
      <div className="max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-8 py-2">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
          {/* CONTACT DETAILS */}
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2 sm:gap-x-5 text-xs sm:text-sm w-full lg:w-auto">
            {/* EMAIL */}
            <a
              href="mailto:scholarpoint2015@gmail.com"
              className="flex items-center gap-2 hover:text-[#E5A000] transition-colors break-all"
            >
              <Mail size={15} className="shrink-0" />
              <span>scholarpoint2015@gmail.com</span>
            </a>

            {/* PHONE NUMBERS */}
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
              <Phone size={15} className="shrink-0" />

              <a
                href="tel:+918591307228"
                className="hover:text-[#E5A000] transition-colors whitespace-nowrap"
              >
                +91 8591307228
              </a>

              <span className="text-gray-400 hidden sm:inline">|</span>

              <a
                href="tel:+919372381936"
                className="hover:text-[#E5A000] transition-colors whitespace-nowrap"
              >
                +91 9372381936
              </a>
            </div>
          </div>

          {/* SOCIAL MEDIA */}
          <div className="flex items-center justify-center gap-4 text-sm w-full lg:w-auto">
            <span className="font-semibold whitespace-nowrap">Follow Us:</span>

            <a
              href="#"
              aria-label="Facebook"
              className="hover:text-[#E5A000] transition-colors"
            >
              <FaFacebookF size={16} />
            </a>

            <a
              href="https://www.instagram.com/scholarpoint_official?fqnt=MWxqaWtreDM4MnJ3dA=="
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="hover:text-[#E5A000] transition-colors"
            >
              <FaInstagram size={17} />
            </a>

            <a
              href="#"
              aria-label="LinkedIn"
              className="hover:text-[#E5A000] transition-colors"
            >
              <FaLinkedinIn size={16} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopBar;
