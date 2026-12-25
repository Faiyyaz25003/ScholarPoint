
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  Users,
  UserCheck,
  UserX,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

// Demo values
const students = { total: 250, active: 220, left: 30 };
const fees = {
  yearly: 1200000,
  revenue: 850000,
  monthPaid: 75000,
  monthUnpaid: 25000,
};

const monthlyFees = [
  ["January", 25000, 18000, 5000],
  ["February", 22000, 20000, 4000],
  ["March", 28000, 15000, 6000],
  ["April", 20000, 22000, 3500],
  ["May", 24000, 19000, 4500],
  ["June", 26000, 21000, 5000],
  ["July", 23000, 24000, 4000],
  ["August", 27000, 18000, 5500],
  ["September", 21000, 23000, 3000],
  ["October", 25000, 20000, 4500],
  ["November", 22000, 25000, 4000],
  ["December", 30000, 25000, 5000],
].map(([month, cash, upi, unpaid]) => ({
  month,
  short: month.slice(0, 3),
  cash,
  upi,
  unpaid,
  rate: Number(
    (((cash + upi) / (cash + upi + unpaid)) * 100).toFixed(1)
  ),
}));

const sum = (key) =>
  monthlyFees.reduce((total, month) => total + month[key], 0);

const inr = (number) => `₹${number.toLocaleString("en-IN")}`;
const inrShort = (number) => `₹${number / 1000}k`;

const COLORS = {
  cash: "#082B4C",
  upi: "#E5A000",
  unpaid: "#E5533D",
  active: "#15936B",
};

function Panel({ title, note, className = "", children }) {
  return (
    <div
      className={`min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 ${className}`}
    >
      <h3 className="text-lg font-bold text-[#082B4C]">{title}</h3>
      <p className="mb-4 mt-1 text-sm text-slate-500">{note}</p>
      {children}
    </div>
  );
}

function Donut({ data, center, label, format }) {
  return (
    <>
      <div className="relative h-52">
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius={68}
              outerRadius={92}
              paddingAngle={3}
            >
              {data.map((item) => (
                <Cell key={item.name} fill={item.color} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => format(value)} />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-extrabold text-[#082B4C]">
            {center}
          </span>
          <span className="text-xs text-slate-500">{label}</span>
        </div>
      </div>

      <ul className="mt-3 space-y-2 text-sm">
        {data.map((item) => (
          <li
            key={item.name}
            className="flex items-center justify-between"
          >
            <span className="flex items-center gap-2 text-slate-600">
              <span
                className="h-3 w-3 rounded-sm"
                style={{ background: item.color }}
              />
              {item.name}
            </span>

            <span className="font-bold text-[#082B4C]">
              {format(item.value)}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
      router.replace("/adminlogin");
    } else {
      setAuthChecked(true);
    }
  }, [router]);

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-[#E5A000]" />
        <span className="sr-only">Loading dashboard</span>
      </div>
    );
  }

  const totalCash = sum("cash");
  const totalUPI = sum("upi");
  const totalUnpaid = sum("unpaid");

  const collected = Math.round((fees.revenue / fees.yearly) * 100);

  const cards = [
    {
      title: "Total admissions",
      value: students.total,
      icon: Users,
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Active students",
      value: students.active,
      icon: UserCheck,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Left students",
      value: students.left,
      icon: UserX,
      color: "bg-red-50 text-red-700",
    },
    {
      title: "Paid this month",
      value: inr(fees.monthPaid),
      icon: TrendingUp,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Unpaid this month",
      value: inr(fees.monthUnpaid),
      icon: TrendingDown,
      color: "bg-orange-50 text-orange-700",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100">
      <section className="space-y-6 p-4 sm:p-6 lg:p-8">

        {/* Fee Collection Banner */}
        <div className="rounded-2xl bg-[#082B4C] p-6 text-white sm:p-8">
          <h2 className="text-xl font-extrabold sm:text-2xl">
            Welcome, Admin!
          </h2>

          <p className="mt-1 text-sm text-blue-100">
            ScholarPoint fee collection for the year
          </p>

          <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
            <p className="text-3xl font-extrabold sm:text-5xl">
              {inr(fees.revenue)}
            </p>

            <p className="text-sm text-blue-100">
              {collected}% of {inr(fees.yearly)} total yearly fees
            </p>
          </div>

          <div
            role="progressbar"
            aria-label="Yearly fees collected"
            aria-valuenow={collected}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-3 h-3 overflow-hidden rounded-full bg-white/15"
          >
            <div
              className="h-full rounded-full bg-[#E5A000]"
              style={{ width: `${collected}%` }}
            />
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-5">
          {cards.map(({ title, value, icon: Icon, color }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
            >
              <div className={`inline-flex rounded-lg p-2 ${color}`}>
                <Icon size={20} />
              </div>

              <p className="mt-3 break-words text-2xl font-extrabold text-[#082B4C]">
                {value}
              </p>

              <p className="mt-1 text-sm text-slate-500">{title}</p>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid gap-6 xl:grid-cols-3">
          <Panel
            title="Monthly fees"
            note="Cash, UPI and unpaid amount per month"
            className="xl:col-span-2"
          >
            <div className="h-80">
              <ResponsiveContainer>
                <BarChart data={monthlyFees}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="short"
                    tickLine={false}
                    fontSize={12}
                  />
                  <YAxis
                    tickFormatter={inrShort}
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                    width={45}
                  />
                  <Tooltip formatter={(value) => inr(value)} />
                  <Legend />

                  <Bar
                    dataKey="cash"
                    name="Cash"
                    stackId="a"
                    fill={COLORS.cash}
                  />
                  <Bar
                    dataKey="upi"
                    name="UPI"
                    stackId="a"
                    fill={COLORS.upi}
                  />
                  <Bar
                    dataKey="unpaid"
                    name="Unpaid"
                    stackId="a"
                    fill={COLORS.unpaid}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel
            title="Payment split"
            note="Yearly total from monthly records"
          >
            <Donut
              format={inr}
              center={inr(totalCash + totalUPI)}
              label="Total paid"
              data={[
                {
                  name: "Cash",
                  value: totalCash,
                  color: COLORS.cash,
                },
                {
                  name: "UPI",
                  value: totalUPI,
                  color: COLORS.upi,
                },
                {
                  name: "Unpaid",
                  value: totalUnpaid,
                  color: COLORS.unpaid,
                },
              ]}
            />
          </Panel>

          <Panel
            title="Collection rate"
            note="Share of each month's fees that was paid"
            className="xl:col-span-2"
          >
            <div className="h-64">
              <ResponsiveContainer>
                <AreaChart data={monthlyFees}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="short"
                    tickLine={false}
                    fontSize={12}
                  />
                  <YAxis
                    domain={[80, 100]}
                    unit="%"
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                    width={45}
                  />
                  <Tooltip
                    formatter={(value) => [`${value}%`, "Collected"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="rate"
                    stroke={COLORS.active}
                    fill={COLORS.active}
                    fillOpacity={0.15}
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel
            title="Student status"
            note="Active and left students"
          >
            <Donut
              format={(value) => value}
              center={students.total}
              label="Admissions"
              data={[
                {
                  name: "Active",
                  value: students.active,
                  color: COLORS.active,
                },
                {
                  name: "Left",
                  value: students.left,
                  color: COLORS.unpaid,
                },
              ]}
            />
          </Panel>
        </div>

        {/* Monthly Fees Table */}
        <Panel
          title="Monthly fees report"
          note="Month-wise cash, UPI and unpaid fees"
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm tabular-nums">
              <thead>
                <tr className="border-b-2 border-slate-200 text-slate-500">
                  {["Month", "Cash", "UPI", "Unpaid"].map((heading) => (
                    <th
                      key={heading}
                      className="px-4 py-3 text-right font-semibold first:text-left"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {monthlyFees.map((month) => (
                  <tr
                    key={month.month}
                    className="border-b border-slate-100 hover:bg-amber-50"
                  >
                    <td className="px-4 py-3 font-semibold text-slate-700">
                      {month.month}
                    </td>

                    <td className="px-4 py-3 text-right">
                      {inr(month.cash)}
                    </td>

                    <td className="px-4 py-3 text-right">
                      {inr(month.upi)}
                    </td>

                    <td className="px-4 py-3 text-right font-semibold text-red-600">
                      {inr(month.unpaid)}
                    </td>
                  </tr>
                ))}
              </tbody>

              <tfoot>
                <tr className="bg-[#082B4C] font-bold text-white">
                  <td className="px-4 py-3">Total</td>

                  <td className="px-4 py-3 text-right">
                    {inr(totalCash)}
                  </td>

                  <td className="px-4 py-3 text-right">
                    {inr(totalUPI)}
                  </td>

                  <td className="px-4 py-3 text-right text-orange-300">
                    {inr(totalUnpaid)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Panel>

        <p className="text-xs text-slate-500">
          Note: Currently displaying sample data. Actual figures will be
          calculated after connecting student and fee records.
        </p>

      </section>
    </div>
  );
}
