"use client";

import React from "react";
import { Mail, Phone } from "lucide-react";
import {
  FaFacebookF,
  FaXTwitter,
  FaInstagram,
  FaLinkedinIn,
} from "react-icons/fa6";

const TopBar = () => {
  return (
    <div className="w-full bg-[#082B4C] text-white">
      <div className="max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-8 py-2">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* CONTACT DETAILS */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-5 text-xs sm:text-sm">
            {/* EMAIL */}
            <a
              href="mailto:scholarpoint2015@gmail.com"
              className="flex items-center gap-2 hover:text-[#E5A000] transition"
            >
              <Mail size={15} />
              <span>scholarpoint2015@gmail.com</span>
            </a>

            {/* PHONE NUMBERS */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Phone size={15} />

              <a
                href="tel:+918591307228"
                className="hover:text-[#E5A000] transition"
              >
                +91 8591307228
              </a>

              <span className="text-gray-400">|</span>

              <a
                href="tel:+919372381936"
                className="hover:text-[#E5A000] transition"
              >
                +91 9372381936
              </a>
            </div>
          </div>

          {/* SOCIAL MEDIA */}
          <div className="flex items-center justify-center gap-4 text-sm">
            <span className="font-semibold">Follow Us :</span>

            <a
              href="#"
              aria-label="Facebook"
              className="hover:text-[#E5A000] transition"
            >
              <FaFacebookF size={16} />
            </a>

            <a
              href="#"
              aria-label="X"
              className="hover:text-[#E5A000] transition"
            >
              <FaXTwitter size={16} />
            </a>

            <a
              href="https://www.instagram.com/scholarpoint_official?fqnt=MWxqaWtreDM4MnJ3dA=="
              aria-label="Instagram"
              className="hover:text-[#E5A000] transition"
            >
              <FaInstagram size={17} />
            </a>

            <a
              href="#"
              aria-label="LinkedIn"
              className="hover:text-[#E5A000] transition"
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
