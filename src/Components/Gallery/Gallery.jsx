"use client";

import { useState, useEffect } from "react";

const galleryItems = [
  // Admission Posters
  {
    title: "KG Admission",
    category: "Admission Posters",
    image: "/Gallery/Advertisement/KG.png",
  },
  {
    title: "Primary Classes",
    category: "Admission Posters",
    image: "/Gallery/Advertisement/Primary.png",
  },
  {
    title: "Secondary Classes",
    category: "Admission Posters",
    image: "/Gallery/Advertisement/Secondary.png",
  },
  {
    title: "SSC Board Admission",
    category: "Admission Posters",
    image: "/Gallery/Advertisement/SSC.png",
  },

  // Educational Material
  {
    title: "English Alphabet",
    category: "Study Material",
    image: "/Gallery/Educational/AlphabetEnglish.png",
  },
  {
    title: "Urdu Alphabet",
    category: "Study Material",
    image: "/Gallery/Educational/AlphabetUrdu.png",
  },
  {
    title: "English Grammar",
    category: "Study Material",
    image: "/Gallery/Educational/EnglishGrammar.png",
  },
  {
    title: "Mathematics",
    category: "Worksheets",
    image: "/Gallery/Educational/Maths.png",
  },
  {
    title: "Solar System",
    category: "Study Material",
    image: "/Gallery/Educational/Solar.png",
  },
  {
    title: "Human Body Parts",
    category: "Study Material",
    image: "/Gallery/Educational/PartsOfBody.png",
  },
  {
    title: "World Map",
    category: "Study Material",
    image: "/Gallery/Educational/WorldMap.png",
  },
  {
    title: "India Map",
    category: "Study Material",
    image: "/Gallery/Educational/IndiaMap.png",
  },
  {
    title: "Brazil Map",
    category: "Study Material",
    image: "/Gallery/Educational/Brazil.png",
  },
];

const categories = [
  "All",
  "Admission Posters",
  "KG – 5th",
  "6th – 10th",
  "Study Material",
  "Worksheets",
  "Activities",
];

export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedImage, setSelectedImage] = useState(null);

  // Close modal with the Escape key
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setSelectedImage(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filteredItems = galleryItems.filter((item) => {
    if (activeCategory === "All") return true;

    if (activeCategory === "KG – 5th") {
      return item.title === "KG Admission" || item.title === "Primary Classes";
    }

    if (activeCategory === "6th – 10th") {
      return (
        item.title === "Secondary Classes" ||
        item.title === "SSC Board Admission"
      );
    }

    return item.category === activeCategory;
  });

  return (
    <main className="min-h-screen bg-white text-[#071d49]">
      {/* HERO BANNER */}
      <section className="relative overflow-hidden bg-[#071d49]">
        <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-yellow-400/20 blur-3xl" />

        <div className="relative mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 py-9 md:flex-row md:px-10">
          {/* Left Side - Replacement Text */}
          <div className="text-center md:text-left">
            <p className="text-sm font-bold uppercase tracking-[4px] text-yellow-400">
              A World of Knowledge
            </p>

            <h2 className="mt-2 text-3xl font-black text-white md:text-5xl">
              LEARN
              <span className="text-yellow-400"> • </span>
              EXPLORE
              <span className="text-yellow-400"> • </span>
              GROW
            </h2>

            <p className="mt-2 text-sm text-blue-100 md:text-base">
              Discover Knowledge, Creativity & Learning
            </p>
          </div>

          <div className="h-px w-full bg-yellow-400/40 md:h-20 md:w-px" />

          {/* Right Side */}
          <div className="text-center md:text-right">
            <h1 className="text-4xl font-black text-white md:text-6xl">
              Our <span className="text-yellow-400">Gallery</span>
            </h1>

            <p className="mt-2 text-sm font-medium text-blue-100 md:text-base">
              Learning Moments, Admission Updates & Study Resources
            </p>
          </div>
        </div>

        <div className="h-2 bg-yellow-400" />
      </section>

      {/* CATEGORY FILTER */}
      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="flex flex-wrap justify-center gap-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`rounded-full px-5 py-3 text-sm font-bold shadow-md transition-all duration-300 md:text-base ${
                activeCategory === category
                  ? "scale-105 bg-yellow-400 text-[#071d49]"
                  : "border border-blue-100 bg-[#071d49] text-white hover:bg-yellow-400 hover:text-[#071d49]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      {/* GALLERY */}
      <section className="mx-auto max-w-7xl px-4 pb-14">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-[#071d49] md:text-3xl">
              Explore Our Collection
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Discover our educational posters and learning resources.
            </p>
          </div>

          <span className="rounded-full bg-yellow-100 px-4 py-2 text-sm font-bold text-[#071d49]">
            {filteredItems.length} Items
          </span>
        </div>

        {/* Bigger cards: max 3 columns */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <div
              key={item.image}
              onClick={() => setSelectedImage(item)}
              className="group cursor-pointer overflow-hidden rounded-2xl border-2 border-yellow-200 bg-white shadow-md transition-all duration-300 hover:-translate-y-2 hover:border-yellow-400 hover:shadow-xl"
            >
              {/* Image (full poster visible, no cropping) */}
              <div className="relative aspect-[3/4] overflow-hidden bg-gray-50">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-105"
                />

                <div className="absolute inset-0 flex items-center justify-center bg-[#071d49]/0 transition-all duration-300 group-hover:bg-[#071d49]/30">
                  <span className="translate-y-4 rounded-full bg-yellow-400 px-5 py-2 font-bold text-[#071d49] opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    View Image
                  </span>
                </div>
              </div>

              {/* Card Footer */}
              <div className="flex items-center justify-between gap-2 bg-[#071d49] px-4 py-4">
                <h3 className="text-sm font-bold text-white md:text-base">
                  {item.title}
                </h3>

                <span className="shrink-0 rounded-full bg-yellow-400 px-3 py-1 text-xs font-bold text-[#071d49]">
                  {item.category}
                </span>
              </div>
            </div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-xl font-bold text-[#071d49]">
              No images available in this category.
            </p>
            <button
              onClick={() => setActiveCategory("All")}
              className="mt-4 rounded-full bg-yellow-400 px-6 py-3 font-bold"
            >
              View All Images
            </button>
          </div>
        )}
      </section>

      {/* BOTTOM BANNER */}
      <section className="mb-3 overflow-hidden bg-[#071d49]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-6 py-10 text-center md:flex-row md:text-left">
          <div>
            <h2 className="text-3xl font-black text-white md:text-4xl">
              Explore. Learn. <span className="text-yellow-400">Achieve.</span>
            </h2>

            <p className="mt-2 text-blue-100">
              A glimpse of our classes, learning resources & student activities.
            </p>
          </div>

          <a
            href="/contact"
            className="rounded-full bg-yellow-400 px-8 py-4 font-black text-[#071d49] shadow-lg transition hover:scale-105 hover:bg-white"
          >
            Enquire Today →
          </a>
        </div>
      </section>

      {/* IMAGE PREVIEW MODAL (almost full-screen) */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-2 sm:p-6"
          onClick={() => setSelectedImage(null)}
        >
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute right-4 top-4 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-yellow-400 text-3xl font-black text-[#071d49] hover:bg-white"
            aria-label="Close image preview"
          >
            ×
          </button>

          <div
            className="flex h-full w-full max-w-6xl flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedImage.image}
              alt={selectedImage.title}
              className="max-h-[88vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
            />

            <h3 className="mt-3 text-center text-lg font-black text-white md:text-xl">
              {selectedImage.title}
            </h3>
          </div>
        </div>
      )}
    </main>
  );
}

// "use client";

// import { useState } from "react";

// const galleryItems = [
//   // Admission Posters
//   {
//     title: "KG Admission",
//     category: "Admission Posters",
//     image: "/Gallery/Advertisement/KG.png",
//   },
//   {
//     title: "Primary Classes",
//     category: "Admission Posters",
//     image: "/Gallery/Advertisement/Primary.png",
//   },
//   {
//     title: "Secondary Classes",
//     category: "Admission Posters",
//     image: "/Gallery/Advertisement/Secondary.png",
//   },
//   {
//     title: "SSC Board Admission",
//     category: "Admission Posters",
//     image: "/Gallery/Advertisement/SSC.png",
//   },

//   // Educational Material
//   {
//     title: "English Alphabet",
//     category: "Study Material",
//     image: "/Gallery/Educational/AlphabetEnglish.png",
//   },
//   {
//     title: "Urdu Alphabet",
//     category: "Study Material",
//     image: "/Gallery/Educational/AlphabetUrdu.png",
//   },
//   {
//     title: "English Grammar",
//     category: "Study Material",
//     image: "/Gallery/Educational/EnglishGrammar.png",
//   },
//   {
//     title: "Mathematics",
//     category: "Worksheets",
//     image: "/Gallery/Educational/Maths.png",
//   },
//   {
//     title: "Solar System",
//     category: "Study Material",
//     image: "/Gallery/Educational/Solar.png",
//   },
//   {
//     title: "Human Body Parts",
//     category: "Study Material",
//     image: "/Gallery/Educational/PartsofBody.png",
//   },
//   {
//     title: "World Map",
//     category: "Study Material",
//     image: "/Gallery/Educational/WorldMap.png",
//   },
//   {
//     title: "India Map",
//     category: "Study Material",
//     image: "/Gallery/Educational/IndiaMap.png",
//   },
//   {
//     title: "Brazil Map",
//     category: "Study Material",
//     image: "/Gallery/Educational/Brazil.png",
//   },
// ];

// const categories = [
//   "All",
//   "Admission Posters",
//   "KG – 5th",
//   "6th – 10th",
//   "Study Material",
//   "Worksheets",
//   "Activities",
// ];

// export default function GalleryPage() {
//   const [activeCategory, setActiveCategory] = useState("All");
//   const [selectedImage, setSelectedImage] = useState(null);

//   const filteredItems = galleryItems.filter((item) => {
//     if (activeCategory === "All") return true;

//     if (activeCategory === "KG – 5th") {
//       return item.title === "KG Admission" || item.title === "Primary Classes";
//     }

//     if (activeCategory === "6th – 10th") {
//       return (
//         item.title === "Secondary Classes" ||
//         item.title === "SSC Board Admission"
//       );
//     }

//     return item.category === activeCategory;
//   });

//   return (
//     <main className="min-h-screen bg-white text-[#071d49]">
//       {/* HERO BANNER */}
//       <section className="relative overflow-hidden bg-[#071d49]">
//         <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-yellow-400/20 blur-3xl" />

//         <div className="relative mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 py-9 md:flex-row md:px-10">
//           {/* Left Side - Replacement Text */}
//           <div className="text-center md:text-left">
//             <p className="text-sm font-bold uppercase tracking-[4px] text-yellow-400">
//               A World of Knowledge
//             </p>

//             <h2 className="mt-2 text-3xl font-black text-white md:text-5xl">
//               LEARN
//               <span className="text-yellow-400"> • </span>
//               EXPLORE
//               <span className="text-yellow-400"> • </span>
//               GROW
//             </h2>

//             <p className="mt-2 text-sm text-blue-100 md:text-base">
//               Discover Knowledge, Creativity & Learning
//             </p>
//           </div>

//           <div className="h-px w-full bg-yellow-400/40 md:h-20 md:w-px" />

//           {/* Right Side */}
//           <div className="text-center md:text-right">
//             <h1 className="text-4xl font-black text-white md:text-6xl">
//               Our <span className="text-yellow-400">Gallery</span>
//             </h1>

//             <p className="mt-2 text-sm font-medium text-blue-100 md:text-base">
//               Learning Moments, Admission Updates & Study Resources
//             </p>
//           </div>
//         </div>

//         <div className="h-2 bg-yellow-400" />
//       </section>

//       {/* CATEGORY FILTER */}
//       <section className="mx-auto max-w-7xl px-4 py-8">
//         <div className="flex flex-wrap justify-center gap-3">
//           {categories.map((category) => (
//             <button
//               key={category}
//               onClick={() => setActiveCategory(category)}
//               className={`rounded-full px-5 py-3 text-sm font-bold shadow-md transition-all duration-300 md:text-base ${
//                 activeCategory === category
//                   ? "scale-105 bg-yellow-400 text-[#071d49]"
//                   : "border border-blue-100 bg-[#071d49] text-white hover:bg-yellow-400 hover:text-[#071d49]"
//               }`}
//             >
//               {category}
//             </button>
//           ))}
//         </div>
//       </section>

//       {/* GALLERY */}
//       <section className="mx-auto max-w-7xl px-4 pb-14">
//         <div className="mb-6 flex items-center justify-between">
//           <div>
//             <h2 className="text-2xl font-black text-[#071d49] md:text-3xl">
//               Explore Our Collection
//             </h2>

//             <p className="mt-1 text-sm text-gray-500">
//               Discover our educational posters and learning resources.
//             </p>
//           </div>

//           <span className="rounded-full bg-yellow-100 px-4 py-2 text-sm font-bold text-[#071d49]">
//             {filteredItems.length} Items
//           </span>
//         </div>

//         <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
//           {filteredItems.map((item, index) => (
//             <div
//               key={item.image}
//               onClick={() => setSelectedImage(item)}
//               className="group cursor-pointer overflow-hidden rounded-2xl border-2 border-yellow-200 bg-white shadow-md transition-all duration-300 hover:-translate-y-2 hover:border-yellow-400 hover:shadow-xl"
//             >
//               {/* Image */}
//               <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
//                 <img
//                   src={item.image}
//                   alt={item.title}
//                   loading="lazy"
//                   className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
//                 />

//                 <div className="absolute inset-0 flex items-center justify-center bg-[#071d49]/0 transition-all duration-300 group-hover:bg-[#071d49]/30">
//                   <span className="translate-y-4 rounded-full bg-yellow-400 px-5 py-2 font-bold text-[#071d49] opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
//                     View Image
//                   </span>
//                 </div>
//               </div>

//               {/* Card Footer */}
//               <div className="flex items-center justify-between gap-2 bg-[#071d49] px-4 py-4">
//                 <h3 className="text-sm font-bold text-white md:text-base">
//                   {item.title}
//                 </h3>

//                 <span className="shrink-0 rounded-full bg-yellow-400 px-3 py-1 text-xs font-bold text-[#071d49]">
//                   {item.category}
//                 </span>
//               </div>
//             </div>
//           ))}
//         </div>

//         {filteredItems.length === 0 && (
//           <div className="py-16 text-center">
//             <p className="text-xl font-bold text-[#071d49]">
//               No images available in this category.
//             </p>
//             <button
//               onClick={() => setActiveCategory("All")}
//               className="mt-4 rounded-full bg-yellow-400 px-6 py-3 font-bold"
//             >
//               View All Images
//             </button>
//           </div>
//         )}
//       </section>

//       {/* BOTTOM BANNER */}
//       <section className="overflow-hidden bg-[#071d49] mb-3">
//         <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-6 py-10 text-center md:flex-row md:text-left">
//           <div>
//             <h2 className="text-3xl font-black text-white md:text-4xl">
//               Explore. Learn. <span className="text-yellow-400">Achieve.</span>
//             </h2>

//             <p className="mt-2 text-blue-100">
//               A glimpse of our classes, learning resources & student activities.
//             </p>
//           </div>

//           <a
//             href="/contact"
//             className="rounded-full bg-yellow-400 px-8 py-4 font-black text-[#071d49] shadow-lg transition hover:scale-105 hover:bg-white"
//           >
//             Enquire Today →
//           </a>
//         </div>
//       </section>

//       {/* IMAGE PREVIEW MODAL */}
//       {selectedImage && (
//         <div
//           className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
//           onClick={() => setSelectedImage(null)}
//         >
//           <button
//             onClick={() => setSelectedImage(null)}
//             className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-yellow-400 text-2xl font-black text-[#071d49] hover:bg-white"
//             aria-label="Close image preview"
//           >
//             ×
//           </button>

//           <div
//             className="max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-white p-3 shadow-2xl"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <img
//               src={selectedImage.image}
//               alt={selectedImage.title}
//               className="max-h-[78vh] w-full rounded-xl object-contain"
//             />

//             <h3 className="py-3 text-center text-lg font-black text-[#071d49]">
//               {selectedImage.title}
//             </h3>
//           </div>
//         </div>
//       )}
//     </main>
//   );
// }
