import { FaWhatsapp, FaPhoneAlt } from "react-icons/fa";

// Apna number yahan daalo
const PHONE = "918591307228"; // 91 + 10 digit number
const WA_TEXT = `Hello Scholar Point,
I want to enquire about admission.

Student name:
Class:
Board:
Subjects:

Please share the batch timings, fees and admission process. Thank you.`;

const BUTTONS = [
  {
    label: "WhatsApp",
    hint: "Chat with us",
    Icon: FaWhatsapp,
    href: `https://wa.me/${PHONE}?text=${encodeURIComponent(WA_TEXT)}`,
    external: true,
    color: "bg-[#128C4A]",
    side: "left-4 lg:left-0 lg:flex-row-reverse lg:rounded-l-none lg:pl-3 lg:pr-4",
  },
  {
    label: "Call now",
    hint: "Talk to us",
    Icon: FaPhoneAlt,
    href: `tel:+${PHONE}`,
    color: "bg-[#D71920]",
    side: "right-4 lg:right-0 lg:rounded-r-none lg:pl-4 lg:pr-3",
  },
];

export default function SideButtons() {
  return (
    <>
      {BUTTONS.map(({ label, hint, Icon, href, external, color, side }) => (
        <a
          key={label}
          href={href}
          aria-label={label}
          {...(external && { target: "_blank", rel: "noopener noreferrer" })}
          className={`group fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg ring-2 ring-white transition-all duration-300 hover:shadow-xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFD000] motion-reduce:transition-none lg:bottom-auto lg:top-1/2 lg:w-auto lg:-translate-y-1/2 lg:rounded-full ${color} ${side}`}
        >
          <Icon aria-hidden="true" className="h-6 w-6 shrink-0" />

          {/* Desktop par hover / keyboard focus karne par text khulta hai */}
          <span className="hidden max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-300 motion-reduce:transition-none lg:block lg:group-hover:max-w-40 lg:group-hover:px-3 lg:group-hover:opacity-100 lg:group-focus-visible:max-w-40 lg:group-focus-visible:px-3 lg:group-focus-visible:opacity-100">
            <span className="block text-sm font-extrabold leading-tight">{label}</span>
            <span className="block text-xs font-medium leading-tight">{hint}</span>
          </span>
        </a>
      ))}
    </>
  );
}