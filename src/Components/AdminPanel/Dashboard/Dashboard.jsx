
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import Sidebar from "../../AdminPanel/Sidebar/Sidebar";
import Navbar from "../../AdminPanel/Navbar/Navbar";

import {
  Users,
  BookOpen,
  MessageSquare,
  UserCheck,
} from "lucide-react";

const stats = [
  {
    title: "Total Students",
    value: "250",
    icon: Users,
    color: "bg-blue-100 text-blue-700",
  },
  {
    title: "Total Enquiries",
    value: "48",
    icon: MessageSquare,
    color: "bg-yellow-100 text-yellow-700",
  },
  {
    title: "Total Courses",
    value: "06",
    icon: BookOpen,
    color: "bg-purple-100 text-purple-700",
  },
  {
    title: "Admissions",
    value: "35",
    icon: UserCheck,
    color: "bg-green-100 text-green-700",
  },
];

const students = [
  ["Rahul Sharma", "Class 8", "Active"],
  ["Ayesha Khan", "Class 9", "Active"],
  ["Aman Shaikh", "Class 10", "Pending"],
  ["Sara Patel", "Class 7", "Active"],
];

export default function Dashboard() {
  const router = useRouter();

  useEffect(() => {
    const isLoggedIn = sessionStorage.getItem("scholarpoint_admin");

    if (isLoggedIn !== "true") {
      router.replace("/adminlogin");
    }
  }, [router]);

  const handleLogout = () => {
    sessionStorage.removeItem("scholarpoint_admin");
    router.replace("/adminlogin");
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Sidebar Component */}
      <Sidebar onLogout={handleLogout} />

      {/* Main Content */}
      <main className="md:ml-64">

        {/* Navbar Component */}
        <Navbar onLogout={handleLogout} />

        {/* Dashboard Body */}
        <section className="p-5 sm:p-8">

          <div className="mb-7">
            <h2 className="text-2xl font-extrabold text-[#082B4C]">
              Welcome, Admin!
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Here is an overview of your ScholarPoint institute.
            </p>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">

                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        {stat.title}
                      </p>

                      <h3 className="mt-3 text-3xl font-extrabold text-[#082B4C]">
                        {stat.value}
                      </h3>
                    </div>

                    <div className={`rounded-xl p-4 ${stat.color}`}>
                      <Icon size={25} />
                    </div>

                  </div>
                </div>
              );
            })}

          </div>

          {/* Recent Activity */}
          <div className="mt-8 rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">

            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#082B4C]">
                Recent Activity
              </h3>

              <span className="text-xs font-medium text-gray-400">
                Demo Data
              </span>
            </div>

            <div className="overflow-x-auto">

              <table className="w-full min-w-[500px] text-left text-sm">

                <thead>
                  <tr className="border-b bg-gray-50 text-gray-500">
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Class</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student) => (
                    <tr
                      key={student[0]}
                      className="border-b last:border-0"
                    >
                      <td className="px-4 py-4 font-semibold text-gray-700">
                        {student[0]}
                      </td>

                      <td className="px-4 py-4 text-gray-500">
                        {student[1]}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            student[2] === "Active"
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {student[2]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          </div>

        </section>
      </main>
    </div>
  );
}
