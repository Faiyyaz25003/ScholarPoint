
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, Lock, Mail, Eye, EyeOff } from "lucide-react";

export default function AdminLogin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    if (
      email === "admin@scholarpoint.com" &&
      password === "Admin@123"
    ) {
      sessionStorage.setItem("scholarpoint_admin", "true");
      router.push("/admin/dashboard");
    } else {
      setError("Invalid email or password. Please try again.");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#082B4C] via-[#103D65] to-[#061B32] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl sm:p-9">

        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF4D6]">
            <GraduationCap size={36} className="text-[#082B4C]" />
          </div>

          <h1 className="text-2xl font-extrabold text-[#082B4C]">
            Scholar <span className="text-[#E5A000]">Point</span>
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Admin Panel Login
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Email Address
            </label>

            <div className="flex items-center rounded-lg border border-gray-300 px-3 focus-within:border-[#E5A000]">
              <Mail size={18} className="text-gray-400" />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email"
                required
                className="w-full bg-transparent px-3 py-3 text-sm text-gray-800 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Password
            </label>

            <div className="flex items-center rounded-lg border border-gray-300 px-3 focus-within:border-[#E5A000]">
              <Lock size={18} className="text-gray-400" />

              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                className="w-full bg-transparent px-3 py-3 text-sm text-gray-800 outline-none"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-500"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-lg bg-[#082B4C] py-3 font-bold text-white transition hover:bg-[#E5A000] hover:text-[#082B4C]"
          >
            Login to Dashboard
          </button>
        </form>

        <p className="mt-7 text-center text-xs text-gray-400">
          © 2026 Scholar Point. All Rights Reserved.
        </p>
      </div>
    </main>
  );
}



// "use client";

// import { useState } from "react";
// import Link from "next/link";

// export default function AdminLogin() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);

//   const handleLogin = (e) => {
//     e.preventDefault();

//     // Connect your authentication API here.
//     alert("Please connect your admin authentication API.");
//   };

//   return (
//     <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#061b3d] via-[#0a3265] to-[#071a38] px-4 py-10">

//       <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">

//         {/* Header */}
//         <div className="bg-[#082750] px-8 py-9 text-center">

//           <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border-4 border-yellow-400 bg-white text-3xl font-black text-[#082750]">
//             SP
//           </div>

//           <h1 className="text-3xl font-black text-white">
//             Scholar<span className="text-yellow-400">Point</span>
//           </h1>

//           <p className="mt-2 text-sm text-blue-100">
//             Administration Portal
//           </p>

//         </div>

//         {/* Login Form */}
//         <div className="px-7 py-9 sm:px-9">

//           <h2 className="text-2xl font-extrabold text-[#082750]">
//             Admin Login
//           </h2>

//           <p className="mt-2 text-sm text-gray-500">
//             Welcome back! Please login to your account.
//           </p>

//           <form onSubmit={handleLogin} className="mt-8 space-y-5">

//             {/* Email */}
//             <div>
//               <label className="mb-2 block text-sm font-bold text-gray-700">
//                 Email Address
//               </label>

//               <input
//                 type="email"
//                 required
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 placeholder="Enter admin email"
//                 className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100"
//               />
//             </div>

//             {/* Password */}
//             <div>
//               <label className="mb-2 block text-sm font-bold text-gray-700">
//                 Password
//               </label>

//               <div className="relative">
//                 <input
//                   type={showPassword ? "text" : "password"}
//                   required
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   placeholder="Enter password"
//                   className="w-full rounded-xl border border-gray-300 px-4 py-3 pr-16 outline-none transition focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100"
//                 />

//                 <button
//                   type="button"
//                   onClick={() => setShowPassword(!showPassword)}
//                   className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#082750]"
//                 >
//                   {showPassword ? "Hide" : "Show"}
//                 </button>
//               </div>
//             </div>

//             {/* Login Button */}
//             <button
//               type="submit"
//               className="w-full rounded-xl bg-[#082750] py-4 font-bold text-white shadow-lg transition hover:bg-[#10447f] hover:shadow-xl"
//             >
//               Login to Dashboard →
//             </button>

//           </form>

//           <div className="mt-7 text-center">
//             <Link
//               href="/"
//               className="text-sm font-semibold text-[#082750] hover:text-yellow-600"
//             >
//               ← Back to Website
//             </Link>
//           </div>

//         </div>

//         {/* Footer */}
//         <div className="border-t border-gray-100 bg-gray-50 px-5 py-4 text-center">
//           <p className="text-xs text-gray-500">
//             © 2026 ScholarPoint. All Rights Reserved.
//           </p>
//         </div>

//       </div>
//     </main>
//   );
// }
