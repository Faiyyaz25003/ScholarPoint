"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import EnquiryForm from "@/Components/Landingpage/EnquiryForm/EnquiryForm";

// Jis page par form pehle se hai, uska path yahan likho (wahan popup nahi aayega)
const FORM_PAGE = "/enquiry";
const FIRST_DELAY = 800; // website khulne par
const REPEAT_DELAY = 5 * 60 * 1000; // band karne ke 5 minute baad

export default function EnquiryPopup() {
  const ref = useRef(null);
  const timer = useRef(null);
  const pathname = usePathname();
  const hidden = pathname === FORM_PAGE;

  const openLater = (delay) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const dialog = ref.current;
      if (!dialog || dialog.open) return;
      dialog.showModal();
      document.body.style.overflow = "hidden";
    }, delay);
  };

  const handleClose = () => {
    document.body.style.overflow = "";
    // Enquiry bhej di ho to dobara mat dikhao
    const sent = ref.current?.querySelector(":scope > [role=status]");
    if (!sent) openLater(REPEAT_DELAY);
  };

  useEffect(() => {
    if (hidden) return;
    openLater(FIRST_DELAY);
    return () => {
      clearTimeout(timer.current);
      document.body.style.overflow = "";
    };
  }, [hidden]);

  if (hidden) return null;

  return (
    <dialog
      ref={ref}
      aria-label="Tuition enquiry"
      onClose={handleClose}
      // Popup ke andar form ka bahar wala margin hatao aur scrollbar chhupao
      className="m-auto max-h-[94dvh] w-[calc(100%-1.5rem)] max-w-3xl overflow-y-auto overscroll-contain rounded-3xl bg-transparent p-0 backdrop:bg-black/60 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>form]:!m-0 [&>form]:!w-full [&>form]:!max-w-none [&>form]:!py-5 [&>[role=status]]:!m-0 [&>[role=status]]:!w-full [&>[role=status]]:!max-w-none [&>[role=status]]:!pt-14"
    >
      <div className="sticky top-0 z-10 flex h-0 justify-end pr-3">
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label="Close enquiry form"
          className="mt-3 h-9 w-9 shrink-0 rounded-full bg-[#071F50] text-2xl leading-none text-white shadow-lg ring-2 ring-white"
        >
          ×
        </button>
      </div>
      <EnquiryForm />
    </dialog>
  );
}