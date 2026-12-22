import Image from "next/image";
import Link from "next/link";
import TopBar from "../../../Components/Landingpage/Layout/TopBar/TopBar";
import Navbar from "../../../Components/Landingpage/Layout/Navbar/Navbar";
import Footer from "../../../Components/Landingpage/Layout/Footer/Footer";
import { Poppins } from "next/font/google";
import {
  Check,
  ArrowRight,
  Lightbulb,
  Target,
  Eye,
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  Users,
  TrendingUp,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const A = "/Home/";

/* Shared layout helpers: ek hi jagah se width / padding control hota hai */
const CONTAINER = "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8";

/* ---------- Content ---------- */
const heroPoints = [
  "KG to 10th Class",
  "SSC State Board",
  "English, Urdu & Semi-English Medium",
  "Experienced faculty",
  "Result-oriented learning",
];

const values = [
  ["Quality education", "19_quality_award_icon.png"],
  ["Student-centric approach", "08_group_learning_icon.png"],
  ["Integrity & trust", "12_teacher_presentation_icon.png"],
  ["Continuous improvement", "11_growth_chart_icon.png"],
  ["Inclusive learning", "07_student_profile_icon.png"],
];

const whyChoose = [
  [GraduationCap, "Experienced & qualified faculty"],
  [BookOpen, "Concept-based & practical learning"],
  [ClipboardCheck, "Regular tests & performance tracking"],
  [Users, "Personal attention"],
  [TrendingUp, "Proven learning progress"],
  [ShieldCheck, "Safe & disciplined environment"],
];

const programs = [
  {
    title: "KG",
    subtitle: "Jr. KG & Sr. KG",
    image: "02_kg_student_abc_blocks.png",
    points: [
      "Foundation building",
      "Phonics & reading",
      "Writing skills",
      "Activity-based learning",
    ],
    tone: "navy",
  },
  {
    title: "1st to 5th Class",
    subtitle: "Primary section",
    image: "03_primary_student_writing.png",
    points: [
      "Strong basic concepts",
      "All subjects",
      "Worksheets & practice",
      "Regular tests",
    ],
    tone: "gold",
  },
  {
    title: "6th to 10th Class",
    subtitle: "Secondary section",
    image: "04_secondary_student_writing.png",
    points: [
      "Subject-wise study",
      "Board exam preparation",
      "Notes & practice papers",
      "Regular tests & analysis",
    ],
    tone: "navy",
  },
];

const processSteps = [
  [
    "1",
    "Inquiry",
    "Contact us or fill in the enquiry form.",
    "06_teaching_chat_icon.png",
  ],
  [
    "2",
    "Understand needs",
    "We understand your requirements and goals.",
    "07_student_profile_icon.png",
  ],
  [
    "3",
    "Tutor assignment",
    "We assign a suitable tutor for you.",
    "08_group_learning_icon.png",
  ],
  [
    "4",
    "Start learning",
    "Classes begin as per your preferred schedule.",
    "09_open_book_icon.png",
  ],
  [
    "5",
    "Regular assessment",
    "Regular tests and feedback help track progress.",
    "10_assessment_checklist_icon.png",
  ],
  [
    "6",
    "Better results",
    "Build confidence, clarity and academic success.",
    "11_growth_chart_icon.png",
  ],
];

const facilities = [
  ["Safe & secure environment", "12_teacher_presentation_icon.png"],
  ["Small batch size", "08_group_learning_icon.png"],
  ["Parent communication", "15_doubt_support_headset.png"],
  ["Digest / reference books", "05_books_graduation.png"],
  ["Extra time for self-study", "09_open_book_icon.png"],
];

const stats = [
  ["500+", "Happy students"],
  ["10+", "Years of experience"],
  ["95%+", "Success rate"],
  ["100%", "Student satisfaction"],
];

const testimonials = [
  {
    quote:
      "Scholar Point helped me improve my concepts and score better in my exams.",
    author: "Ayaan S. (Class 9)",
  },
  {
    quote:
      "A very supportive and disciplined learning environment. My child has shown great progress.",
    author: "Mrs. Fatima K. (Parent)",
  },
];

/* ---------- Small building blocks ---------- */
function SectionTitle({ children }) {
  return (
    <div className="mb-6 flex items-center justify-center gap-3 sm:mb-8">
      <span className="hidden h-[3px] w-8 rounded-full bg-[#ffc41f] sm:block lg:w-14" />
      <h2 className="rounded-full bg-[#0a2a5e] px-5 py-2 text-center text-base font-bold text-white shadow-md sm:px-7 sm:text-lg lg:text-xl">
        {children}
      </h2>
      <span className="hidden h-[3px] w-8 rounded-full bg-[#ffc41f] sm:block lg:w-14" />
    </div>
  );
}

function TickItem({ children }) {
  return (
    <li className="flex items-start gap-2 text-[13px] leading-5 text-slate-700 sm:text-sm">
      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#ffc41f] text-[#0a2a5e]">
        <Check className="h-3 w-3" strokeWidth={3.5} />
      </span>
      {children}
    </li>
  );
}

function Photo({ src, alt = "", className = "" }) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image
        src={`${A}${src}`}
        alt={alt}
        fill
        className="object-contain"
        sizes="(max-width: 768px) 50vw, 240px"
      />
    </div>
  );
}

/* ---------- Page ---------- */
export default function About() {
  return (
    <>
    <TopBar />
    <Navbar />
    <main
      className={`${poppins.className} min-h-screen overflow-x-hidden bg-white text-[#0a2a5e]`}
    >
      
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#0a2a5e] text-white">
        <div className="absolute -right-16 -top-20 -z-10 h-52 w-52 rounded-full border-[14px] border-[#ffc41f]/90 sm:h-60 sm:w-60 lg:-right-20 lg:-top-24 lg:h-72 lg:w-72 lg:border-[18px]" />
        <div
          className={`${CONTAINER} grid items-center gap-8 py-10 md:grid-cols-2 lg:gap-12 lg:py-14`}
        >
          <div>
            <span className="inline-flex rounded-full bg-[#ffc41f] px-4 py-1.5 text-xs font-bold text-[#0a2a5e] sm:text-sm">
              Welcome to Scholar Point
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              About
              <span className="block text-[#ffc41f]">Scholar Point</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-white/90 sm:text-base sm:leading-7">
              A trusted coaching institute dedicated to quality education,
              academic excellence and holistic development from KG to 10
              <sup>th</sup> Class.
            </p>
            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {heroPoints.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2.5 text-[13px] font-medium sm:text-sm"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ffc41f] text-[#0a2a5e]">
                    <Check className="h-3 w-3" strokeWidth={3.5} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-sm sm:max-w-md">
            <div className="absolute -inset-2 rotate-2 rounded-[1.5rem] bg-[#ffc41f]" />
            <div className="relative overflow-hidden rounded-[1.3rem] bg-white p-3">
              <Photo
                src="01_hero_students.png"
                alt="Scholar Point students"
                className="h-[200px] w-full sm:h-[240px] lg:h-[280px]"
              />
            </div>
            <div className="absolute -bottom-4 -left-2 rounded-xl bg-white px-4 py-2 shadow-xl sm:-left-3">
              <p className="text-[11px] font-semibold text-slate-500">
                Learn · Practice ·
              </p>
              <p className="text-lg font-extrabold">Succeed!</p>
            </div>
          </div>
        </div>
      </section>

      {/* Who we are */}
      <section
        className={`${CONTAINER} grid gap-8 py-10 md:grid-cols-2 lg:grid-cols-[.8fr_1.3fr_.8fr] lg:items-center lg:gap-10 lg:py-12`}
      >
        <div className="relative mx-auto w-full max-w-xs">
          <div className="absolute -inset-1.5 rounded-[1.5rem] border-2 border-[#ffc41f]" />
          <div className="relative flex h-48 items-center justify-center rounded-[1.3rem] bg-[#fff6d6] p-3 sm:h-52">
            <Photo
              src="01_hero_students.png"
              alt="Students learning at Scholar Point"
              className="h-full w-full"
            />
          </div>
        </div>

        <div className="md:order-none">
          <SectionTitle>Who We Are</SectionTitle>
          <p className="text-sm leading-7 text-slate-700 sm:text-[15px]">
            Scholar Point is a premier coaching institute committed to providing
            quality and value-based education for students from KG to 10
            <sup>th</sup> Class. We focus on building strong academic
            foundations, conceptual clarity and overall personality development
            in a supportive and friendly learning environment.
          </p>
        </div>

        <aside className="rounded-2xl border border-[#f5d56b] bg-[#fff8df] p-5 md:col-span-2 lg:col-span-1">
          <div className="mb-2 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ffc41f]">
              <Lightbulb className="h-5 w-5" />
            </span>
            <h3 className="text-lg font-bold">Why We Started?</h3>
          </div>
          <p className="text-[13px] leading-6 text-slate-700 sm:text-sm">
            To create a platform where every child gets the right guidance,
            personal attention and quality education at an affordable and
            trustworthy place.
          </p>
        </aside>
      </section>

      {/* Mission / vision */}
      <section className={`${CONTAINER} grid gap-4 pb-10 md:grid-cols-2 lg:pb-12`}>
        {[
          [
            Target,
            "Our Mission",
            "To provide high-quality, conceptual and result-oriented education that helps every student learn, grow and achieve their full potential.",
          ],
          [
            Eye,
            "Our Vision",
            "To be a trusted and leading coaching institute known for academic excellence, student success and meaningful contribution to society through education.",
          ],
        ].map(([Icon, title, text]) => (
          <div
            key={title}
            className="rounded-2xl border border-[#f5df91] bg-[#fff8df] p-5 sm:p-6"
          >
            <h3 className="mb-2 flex items-center gap-3 text-lg font-bold sm:text-xl">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0a2a5e] text-[#ffc41f]">
                <Icon className="h-5 w-5" />
              </span>
              {title}
            </h3>
            <p className="text-sm leading-6 text-slate-700 sm:text-[15px] sm:leading-7">
              {text}
            </p>
          </div>
        ))}
      </section>

      {/* Core values */}
      <section className={`${CONTAINER} pb-10 lg:pb-12`}>
        <SectionTitle>Our Core Values</SectionTitle>
        <div className="grid grid-cols-2 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
          {values.map(([label, image]) => (
            <div
              key={label}
              className="flex flex-col items-center px-2 text-center lg:border-r lg:border-slate-200 lg:last:border-0"
            >
              <div className="mb-2 flex h-20 w-20 items-center justify-center rounded-full bg-[#fff4cc] p-3.5">
                <Photo src={image} className="h-full w-full" />
              </div>
              <h3 className="max-w-[140px] text-[13px] font-bold leading-5">
                {label}
              </h3>
            </div>
          ))}
        </div>
      </section>

      {/* Why choose us */}
      <section className="bg-[#0a2a5e] py-9 text-white lg:py-10">
        <div
          className={`${CONTAINER} grid gap-6 lg:grid-cols-[.7fr_2fr] lg:items-center lg:gap-8`}
        >
          <h2 className="text-center text-2xl font-extrabold leading-tight lg:text-left lg:text-3xl">
            Why Choose <span className="text-[#ffc41f]">Scholar Point?</span>
          </h2>
          <div className="grid grid-cols-2 gap-y-5 sm:grid-cols-3 lg:grid-cols-6">
            {whyChoose.map(([Icon, label]) => (
              <div
                key={label}
                className="flex flex-col items-center px-2 text-center lg:border-r lg:border-white/20 lg:last:border-0"
              >
                <Icon
                  className="mb-2 h-7 w-7 text-[#ffc41f]"
                  strokeWidth={1.6}
                />
                <p className="text-xs font-medium leading-5 text-white/90">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Programs */}
      <section className={`${CONTAINER} py-10 lg:py-12`}>
        <SectionTitle>Our Programs &amp; Classes</SectionTitle>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {programs.map((p) => (
            <article
              key={p.title}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_6px_24px_rgba(10,42,94,0.10)] md:last:col-span-2 md:last:mx-auto md:last:w-full md:last:max-w-md lg:last:col-span-1 lg:last:max-w-none"
            >
              <div
                className={`flex items-center justify-between px-4 py-3 ${p.tone === "gold" ? "bg-[#ffc41f] text-[#0a2a5e]" : "bg-[#0a2a5e] text-white"}`}
              >
                <div>
                  <h3 className="text-lg font-bold">{p.title}</h3>
                  <p className="text-xs font-medium opacity-80">{p.subtitle}</p>
                </div>
                <Sparkles className="h-5 w-5 opacity-80" />
              </div>
              <div className="grid grid-cols-[1fr_100px] items-center gap-2 p-4 sm:grid-cols-[1fr_110px]">
                <ul className="space-y-1">
                  {p.points.map((pt) => (
                    <TickItem key={pt}>{pt}</TickItem>
                  ))}
                </ul>
                <Photo
                  src={p.image}
                  alt={`${p.title} student`}
                  className="h-28 w-full"
                />
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Process + facilities */}
      <section
        className={`${CONTAINER} grid gap-10 pb-10 lg:grid-cols-[1.45fr_1fr] lg:gap-10 lg:pb-12`}
      >
        <div>
          <SectionTitle>Our Simple Teaching Process</SectionTitle>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {processSteps.map(([n, title, desc, image]) => (
              <div
                key={n}
                className="rounded-xl bg-[#fff6d6] p-3 text-center ring-1 ring-[#f1df9e] sm:p-4"
              >
                <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-white p-2.5 shadow-sm">
                  <Photo src={image} className="h-full w-full" />
                </div>
                <p className="text-xs font-bold text-[#b88a00] sm:text-sm">
                  Step {n}
                </p>
                <h3 className="mt-0.5 text-sm font-bold sm:text-[15px]">
                  {title}
                </h3>
                <p className="mt-1 text-[11px] leading-4 text-slate-600 sm:text-xs sm:leading-5">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <SectionTitle>Our Facilities</SectionTitle>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
            {facilities.map(([label, image]) => (
              <div
                key={label}
                className="rounded-xl border border-slate-200 bg-white p-3 text-center shadow-sm sm:p-4"
              >
                <div className="mx-auto mb-2 h-12 w-12 sm:h-14 sm:w-14">
                  <Photo src={image} className="h-full w-full" />
                </div>
                <h3 className="text-[13px] font-semibold leading-5">{label}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Impact + testimonials */}
      <section
        className={`${CONTAINER} grid gap-6 pb-10 lg:grid-cols-2 lg:gap-8 lg:pb-12`}
      >
        <div className="rounded-2xl bg-[#0a2a5e] p-5 text-white shadow-lg sm:p-6">
          <h2 className="mb-5 text-center text-xl font-bold">
            Our Impact in Numbers
          </h2>
          <div className="grid grid-cols-2 gap-y-5 text-center sm:grid-cols-4">
            {stats.map(([value, label]) => (
              <div
                key={label}
                className="px-2 sm:border-r sm:border-white/25 sm:last:border-0"
              >
                <p className="text-2xl font-extrabold text-[#ffc41f] sm:text-3xl">
                  {value}
                </p>
                <p className="mt-1 text-xs font-medium text-white/90">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-5 text-center text-xl font-bold">
            What Our Students &amp; Parents Say
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {testimonials.map((t) => (
              <blockquote
                key={t.author}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
              >
                <div
                  className="mb-2 flex gap-0.5 text-[#ffc41f]"
                  aria-label="5 out of 5 stars"
                >
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4"
                      fill="currentColor"
                      strokeWidth={0}
                    />
                  ))}
                </div>
                <p className="text-[13px] leading-6 text-slate-700 sm:text-sm">
                  “{t.quote}”
                </p>
                <footer className="mt-3 text-xs font-bold">— {t.author}</footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
   <section className={`${CONTAINER} pb-6`}>
        <div className="overflow-hidden rounded-2xl bg-[#ffc41f]">
          <div className="flex flex-col items-center justify-between gap-4 px-5 py-7 text-center md:flex-row md:px-8 md:text-left">
            <div>
              <h2 className="text-2xl font-black text-[#0a2a5e] md:text-3xl">
                Admissions <span className="text-red-600">Open!</span>
              </h2>
              <p className="mt-1 text-sm font-medium text-[#0a2a5e]/80 sm:text-base">
                KG to 10th Class – Enroll Today!
              </p>
            </div>

            <div className="relative">
              <span className="absolute inset-0 animate-ping rounded-full bg-[#0a2a5e] opacity-30" />
              <a
                href="/contact"
                className="group relative inline-flex items-center gap-2 rounded-full bg-[#0a2a5e] px-6 py-3 text-sm font-black text-white shadow-lg transition duration-300 hover:scale-105 hover:bg-[#071d4b] sm:px-7 sm:text-base"
              >
                Enquire Today
                <span className="transition-transform duration-300 group-hover:translate-x-1.5">→</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
    <Footer />
    </>
  );
}

// import Image from "next/image";
// import Link from "next/link";
// import { Poppins } from "next/font/google";
// import {
//   Check,
//   ArrowRight,
//   Lightbulb,
//   Target,
//   Eye,
//   GraduationCap,
//   BookOpen,
//   ClipboardCheck,
//   Users,
//   TrendingUp,
//   ShieldCheck,
//   Sparkles,
//   Star,
// } from "lucide-react";

// const poppins = Poppins({
//   subsets: ["latin"],
//   weight: ["400", "500", "600", "700", "800"],
// });

// const A = "/Home/";

// /* ---------- Content ---------- */
// const heroPoints = [
//   "KG to 10th Class",
//   "SSC State Board",
//   "English, Urdu & Semi-English Medium",
//   "Experienced faculty",
//   "Result-oriented learning",
// ];

// const values = [
//   ["Quality education", "19_quality_award_icon.png"],
//   ["Student-centric approach", "08_group_learning_icon.png"],
//   ["Integrity & trust", "12_teacher_presentation_icon.png"],
//   ["Continuous improvement", "11_growth_chart_icon.png"],
//   ["Inclusive learning", "07_student_profile_icon.png"],
// ];

// const whyChoose = [
//   [GraduationCap, "Experienced & qualified faculty"],
//   [BookOpen, "Concept-based & practical learning"],
//   [ClipboardCheck, "Regular tests & performance tracking"],
//   [Users, "Personal attention"],
//   [TrendingUp, "Proven learning progress"],
//   [ShieldCheck, "Safe & disciplined environment"],
// ];

// const programs = [
//   {
//     title: "KG",
//     subtitle: "Jr. KG & Sr. KG",
//     image: "02_kg_student_abc_blocks.png",
//     points: [
//       "Foundation building",
//       "Phonics & reading",
//       "Writing skills",
//       "Activity-based learning",
//     ],
//     tone: "navy",
//   },
//   {
//     title: "1st to 5th Class",
//     subtitle: "Primary section",
//     image: "03_primary_student_writing.png",
//     points: [
//       "Strong basic concepts",
//       "All subjects",
//       "Worksheets & practice",
//       "Regular tests",
//     ],
//     tone: "gold",
//   },
//   {
//     title: "6th to 10th Class",
//     subtitle: "Secondary section",
//     image: "04_secondary_student_writing.png",
//     points: [
//       "Subject-wise study",
//       "Board exam preparation",
//       "Notes & practice papers",
//       "Regular tests & analysis",
//     ],
//     tone: "navy",
//   },
// ];

// const processSteps = [
//   [
//     "1",
//     "Inquiry",
//     "Contact us or fill in the enquiry form.",
//     "06_teaching_chat_icon.png",
//   ],
//   [
//     "2",
//     "Understand needs",
//     "We understand your requirements and goals.",
//     "07_student_profile_icon.png",
//   ],
//   [
//     "3",
//     "Tutor assignment",
//     "We assign a suitable tutor for you.",
//     "08_group_learning_icon.png",
//   ],
//   [
//     "4",
//     "Start learning",
//     "Classes begin as per your preferred schedule.",
//     "09_open_book_icon.png",
//   ],
//   [
//     "5",
//     "Regular assessment",
//     "Regular tests and feedback help track progress.",
//     "10_assessment_checklist_icon.png",
//   ],
//   [
//     "6",
//     "Better results",
//     "Build confidence, clarity and academic success.",
//     "11_growth_chart_icon.png",
//   ],
// ];

// const facilities = [
//   ["Safe & secure environment", "12_teacher_presentation_icon.png"],
//   ["Small batch size", "08_group_learning_icon.png"],
//   ["Parent communication", "15_doubt_support_headset.png"],
//   ["Digest / reference books", "05_books_graduation.png"],
//   ["Extra time for self-study", "09_open_book_icon.png"],
// ];

// const stats = [
//   ["500+", "Happy students"],
//   ["10+", "Years of experience"],
//   ["95%+", "Success rate"],
//   ["100%", "Student satisfaction"],
// ];

// const testimonials = [
//   {
//     quote:
//       "Scholar Point helped me improve my concepts and score better in my exams.",
//     author: "Ayaan S. (Class 9)",
//   },
//   {
//     quote:
//       "A very supportive and disciplined learning environment. My child has shown great progress.",
//     author: "Mrs. Fatima K. (Parent)",
//   },
// ];

// /* ---------- Small building blocks ---------- */
// function SectionTitle({ children }) {
//   return (
//     <div className="mb-8 flex items-center justify-center gap-4">
//       <span className="hidden h-[3px] w-12 rounded-full bg-[#ffc41f] sm:block lg:w-20" />
//       <h2 className="rounded-full bg-[#0a2a5e] px-8 py-2.5 text-center text-xl font-bold text-white shadow-md sm:text-2xl">
//         {children}
//       </h2>
//       <span className="hidden h-[3px] w-12 rounded-full bg-[#ffc41f] sm:block lg:w-20" />
//     </div>
//   );
// }

// function TickItem({ children }) {
//   return (
//     <li className="flex items-start gap-2 text-sm leading-6 text-slate-700">
//       <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#ffc41f] text-[#0a2a5e]">
//         <Check className="h-3 w-3" strokeWidth={3.5} />
//       </span>
//       {children}
//     </li>
//   );
// }

// function Photo({ src, alt = "", className = "" }) {
//   return (
//     <div className={`relative overflow-hidden ${className}`}>
//       <Image
//         src={`${A}${src}`}
//         alt={alt}
//         fill
//         className="object-contain"
//         sizes="(max-width: 768px) 50vw, 240px"
//       />
//     </div>
//   );
// }

// /* ---------- Page ---------- */
// export default function AboutPage() {
//   return (
//     <main
//       className={`${poppins.className} min-h-screen overflow-x-hidden bg-white text-[#0a2a5e]`}
//     >
//       {/* Hero */}
//       <section className="relative isolate overflow-hidden bg-[#0a2a5e] text-white">
//         <div className="absolute -right-24 -top-28 -z-10 h-80 w-80 rounded-full border-[22px] border-[#ffc41f]/90" />
//         <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:py-20">
//           <div>
//             <span className="inline-flex rounded-full bg-[#ffc41f] px-5 py-2 text-sm font-bold text-[#0a2a5e]">
//               Welcome to Scholar Point
//             </span>
//             <h1 className="mt-5 text-5xl font-extrabold leading-[1.05] lg:text-6xl">
//               About
//               <span className="block text-[#ffc41f]">Scholar Point</span>
//             </h1>
//             <p className="mt-5 max-w-xl text-base leading-7 text-white/90 sm:text-lg">
//               A trusted coaching institute dedicated to quality education,
//               academic excellence and holistic development from KG to 10
//               <sup>th</sup> Class.
//             </p>
//             <ul className="mt-7 grid gap-3 sm:grid-cols-2">
//               {heroPoints.map((item) => (
//                 <li
//                   key={item}
//                   className="flex items-center gap-3 text-sm font-medium"
//                 >
//                   <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ffc41f] text-[#0a2a5e]">
//                     <Check className="h-3.5 w-3.5" strokeWidth={3.5} />
//                   </span>
//                   {item}
//                 </li>
//               ))}
//             </ul>
//           </div>

//           <div className="relative mx-auto w-full max-w-xl">
//             <div className="absolute -inset-3 rotate-2 rounded-[2rem] bg-[#ffc41f]" />
//             <div className="relative overflow-hidden rounded-[1.7rem] bg-white p-4">
//               <Photo
//                 src="01_hero_students.png"
//                 alt="Scholar Point students"
//                 className="h-[260px] w-full sm:h-[350px]"
//               />
//             </div>
//             <div className="absolute -bottom-5 -left-3 rounded-2xl bg-white px-5 py-3 shadow-xl">
//               <p className="text-xs font-semibold text-slate-500">
//                 Learn · Practice ·
//               </p>
//               <p className="text-xl font-extrabold">Succeed!</p>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Who we are */}
//       <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[.9fr_1.35fr_.8fr] lg:items-center">
//         <div className="relative mx-auto w-full max-w-sm">
//           <div className="absolute -inset-2 rounded-[2rem] border-2 border-[#ffc41f]" />
//           <div className="relative flex h-64 items-center justify-center rounded-[1.7rem] bg-[#fff6d6] p-4">
//             <Photo
//               src="01_hero_students.png"
//               alt="Students learning at Scholar Point"
//               className="h-full w-full"
//             />
//           </div>
//         </div>

//         <div>
//           <SectionTitle>Who We Are</SectionTitle>
//           <p className="text-base leading-8 text-slate-700">
//             Scholar Point is a premier coaching institute committed to providing
//             quality and value-based education for students from KG to 10
//             <sup>th</sup> Class. We focus on building strong academic
//             foundations, conceptual clarity and overall personality development
//             in a supportive and friendly learning environment.
//           </p>
//         </div>

//         <aside className="rounded-3xl border border-[#f5d56b] bg-[#fff8df] p-6">
//           <div className="mb-3 flex items-center gap-3">
//             <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ffc41f]">
//               <Lightbulb className="h-6 w-6" />
//             </span>
//             <h3 className="text-xl font-bold">Why We Started?</h3>
//           </div>
//           <p className="text-sm leading-6 text-slate-700">
//             To create a platform where every child gets the right guidance,
//             personal attention and quality education at an affordable and
//             trustworthy place.
//           </p>
//         </aside>
//       </section>

//       {/* Mission / vision */}
//       <section className="mx-auto grid max-w-7xl gap-5 px-5 pb-16 sm:px-8 md:grid-cols-2">
//         {[
//           [
//             Target,
//             "Our Mission",
//             "To provide high-quality, conceptual and result-oriented education that helps every student learn, grow and achieve their full potential.",
//           ],
//           [
//             Eye,
//             "Our Vision",
//             "To be a trusted and leading coaching institute known for academic excellence, student success and meaningful contribution to society through education.",
//           ],
//         ].map(([Icon, title, text]) => (
//           <div
//             key={title}
//             className="rounded-3xl border border-[#f5df91] bg-[#fff8df] p-6 sm:p-8"
//           >
//             <h3 className="mb-3 flex items-center gap-3 text-2xl font-bold">
//               <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0a2a5e] text-[#ffc41f]">
//                 <Icon className="h-6 w-6" />
//               </span>
//               {title}
//             </h3>
//             <p className="leading-7 text-slate-700">{text}</p>
//           </div>
//         ))}
//       </section>

//       {/* Core values */}
//       <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
//         <SectionTitle>Our Core Values</SectionTitle>
//         <div className="grid grid-cols-2 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
//           {values.map(([label, image]) => (
//             <div
//               key={label}
//               className="flex flex-col items-center px-3 text-center lg:border-r lg:border-slate-200 lg:last:border-0"
//             >
//               <div className="mb-3 flex h-24 w-24 items-center justify-center rounded-full bg-[#fff4cc] p-4">
//                 <Photo src={image} className="h-full w-full" />
//               </div>
//               <h3 className="max-w-[150px] text-sm font-bold leading-5">
//                 {label}
//               </h3>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* Why choose us */}
//       <section className="bg-[#0a2a5e] py-12 text-white">
//         <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 lg:grid-cols-[.8fr_2fr] lg:items-center">
//           <h2 className="text-3xl font-extrabold leading-tight">
//             Why Choose <span className="text-[#ffc41f]">Scholar Point?</span>
//           </h2>
//           <div className="grid grid-cols-2 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
//             {whyChoose.map(([Icon, label]) => (
//               <div
//                 key={label}
//                 className="flex flex-col items-center px-2 text-center lg:border-r lg:border-white/20 lg:last:border-0"
//               >
//                 <Icon
//                   className="mb-3 h-9 w-9 text-[#ffc41f]"
//                   strokeWidth={1.6}
//                 />
//                 <p className="text-xs font-medium leading-5 text-white/90">
//                   {label}
//                 </p>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Programs */}
//       <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
//         <SectionTitle>Our Programs &amp; Classes</SectionTitle>
//         <div className="grid gap-6 lg:grid-cols-3">
//           {programs.map((p) => (
//             <article
//               key={p.title}
//               className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_8px_30px_rgba(10,42,94,0.10)]"
//             >
//               <div
//                 className={`flex items-center justify-between px-5 py-4 ${p.tone === "gold" ? "bg-[#ffc41f] text-[#0a2a5e]" : "bg-[#0a2a5e] text-white"}`}
//               >
//                 <div>
//                   <h3 className="text-xl font-bold">{p.title}</h3>
//                   <p className="text-xs font-medium opacity-80">{p.subtitle}</p>
//                 </div>
//                 <Sparkles className="h-6 w-6 opacity-80" />
//               </div>
//               <div className="grid grid-cols-[1fr_130px] items-center gap-2 p-5">
//                 <ul className="space-y-1">
//                   {p.points.map((pt) => (
//                     <TickItem key={pt}>{pt}</TickItem>
//                   ))}
//                 </ul>
//                 <Photo
//                   src={p.image}
//                   alt={`${p.title} student`}
//                   className="h-36 w-full"
//                 />
//               </div>
//             </article>
//           ))}
//         </div>
//       </section>

//       {/* Process + facilities */}
//       <section className="mx-auto grid max-w-7xl gap-12 px-5 pb-16 sm:px-8 lg:grid-cols-[1.45fr_1fr]">
//         <div>
//           <SectionTitle>Our Simple Teaching Process</SectionTitle>
//           <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
//             {processSteps.map(([n, title, desc, image]) => (
//               <div
//                 key={n}
//                 className="rounded-2xl bg-[#fff6d6] p-4 text-center ring-1 ring-[#f1df9e]"
//               >
//                 <div className="mx-auto mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-white p-3 shadow-sm">
//                   <Photo src={image} className="h-full w-full" />
//                 </div>
//                 <p className="text-sm font-bold text-[#b88a00]">Step {n}</p>
//                 <h3 className="mt-0.5 font-bold">{title}</h3>
//                 <p className="mt-1.5 text-xs leading-5 text-slate-600">
//                   {desc}
//                 </p>
//               </div>
//             ))}
//           </div>
//         </div>

//         <div>
//           <SectionTitle>Our Facilities</SectionTitle>
//           <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
//             {facilities.map(([label, image]) => (
//               <div
//                 key={label}
//                 className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm"
//               >
//                 <div className="mx-auto mb-2 h-16 w-16">
//                   <Photo src={image} className="h-full w-full" />
//                 </div>
//                 <h3 className="text-sm font-semibold leading-5">{label}</h3>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Impact + testimonials */}
//       <section className="mx-auto grid max-w-7xl gap-8 px-5 pb-16 sm:px-8 lg:grid-cols-2">
//         <div className="rounded-3xl bg-[#0a2a5e] p-7 text-white shadow-lg">
//           <h2 className="mb-6 text-center text-2xl font-bold">
//             Our Impact in Numbers
//           </h2>
//           <div className="grid grid-cols-2 gap-y-6 text-center sm:grid-cols-4">
//             {stats.map(([value, label]) => (
//               <div
//                 key={label}
//                 className="px-2 sm:border-r sm:border-white/25 sm:last:border-0"
//               >
//                 <p className="text-3xl font-extrabold text-[#ffc41f]">
//                   {value}
//                 </p>
//                 <p className="mt-1 text-xs font-medium text-white/90">
//                   {label}
//                 </p>
//               </div>
//             ))}
//           </div>
//         </div>

//         <div>
//           <h2 className="mb-6 text-center text-2xl font-bold">
//             What Our Students &amp; Parents Say
//           </h2>
//           <div className="grid gap-4 sm:grid-cols-2">
//             {testimonials.map((t) => (
//               <blockquote
//                 key={t.author}
//                 className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
//               >
//                 <div
//                   className="mb-3 flex gap-1 text-[#ffc41f]"
//                   aria-label="5 out of 5 stars"
//                 >
//                   {[...Array(5)].map((_, i) => (
//                     <Star
//                       key={i}
//                       className="h-5 w-5"
//                       fill="currentColor"
//                       strokeWidth={0}
//                     />
//                   ))}
//                 </div>
//                 <p className="text-sm leading-6 text-slate-700">“{t.quote}”</p>
//                 <footer className="mt-4 text-xs font-bold">— {t.author}</footer>
//               </blockquote>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* CTA */}
//       <section className="bg-[#ffc41f]">
//         <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 py-8 text-center sm:px-8 md:flex-row md:text-left">
//           <div>
//             <p className="text-sm font-bold">Admissions open</p>
//             <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">
//               Admissions Open for KG to 10<sup className="text-base">th</sup>{" "}
//               Class
//             </h2>
//           </div>
//           <Link
//             href="/contact"
//             className="inline-flex items-center gap-3 rounded-full bg-[#0a2a5e] px-8 py-3.5 font-bold text-white shadow-lg transition hover:bg-[#123b83]"
//           >
//             Enroll Today <ArrowRight className="h-5 w-5" />
//           </Link>
//         </div>
//       </section>
//     </main>
//   );
// }
