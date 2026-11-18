"use client";
import { useEffect } from "react";
import Link from "next/link";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { signOut } from "next-auth/react";
import {
  HeartPulse,
  LayoutDashboard,
  Users,
  Stethoscope,
  CalendarDays,
  Settings,
  LogOut,
  Bell,
  Search,
  UserPlus,
  TrendingUp,
  Menu,
  X,
  Plus,
} from "lucide-react";
import { useState } from "react";
type AdminStats = {
  totalPatients: number;
  totalDoctors: number;
  totalAppointments: number;
  registrations: {
    month: string;
    patients: number;
  }[];
};
export default function AdminDashboard() {
  const [menuOpen, setMenuOpen] = useState(false);
const [statsData, setStatsData] = useState<AdminStats | null>(null);
const [statsLoading, setStatsLoading] = useState(true);
const [statsError, setStatsError] = useState("");

useEffect(() => {
  const loadStats = async () => {
    try {
      const response = await fetch("/api/admin/stats");

      if (!response.ok) {
        throw new Error("Impossible de charger les statistiques.");
      }

      const data: AdminStats = await response.json();
      setStatsData(data);
    } catch {
      setStatsError("Erreur lors du chargement des statistiques.");
    } finally {
      setStatsLoading(false);
    }
  };

  loadStats();
}, []);
const stats = [
  {
    title: "Total Patients",
    value: statsLoading ? "..." : String(statsData?.totalPatients ?? 0),
    description: "Patients inscrits",
    icon: Users,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Total Médecins",
    value: statsLoading ? "..." : String(statsData?.totalDoctors ?? 0),
    description: "Médecins enregistrés",
    icon: Stethoscope,
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Rendez-vous",
    value: statsLoading ? "..." : String(statsData?.totalAppointments ?? 0),
    description: "Total des réservations",
    icon: CalendarDays,
    color: "bg-purple-50 text-purple-600",
  },
];
  const navigation = [
    { label: "Tableau de bord", icon: LayoutDashboard, active: true },
    { label: "Patients", icon: Users, active: false },
    { label: "Médecins", icon: Stethoscope, active: false },
    { label: "Rendez-vous", icon: CalendarDays, active: false },
    { label: "Paramètres", icon: Settings, active: false },
  ];

  return (
    <div className="min-h-screen bg-[#F7FBF8] text-[#183B35]">

      {/* Mobile overlay */}
      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#E3EEE6] bg-white transition-transform duration-300 lg:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-[#EEF3EF] px-7">
          <div className="flex items-center gap-2">
            <HeartPulse size={29} className="text-[#0F766E]" />
            <span className="text-2xl font-extrabold">
              Smart<span className="text-[#16A34A]">Med</span>
            </span>
          </div>

          <button
            onClick={() => setMenuOpen(false)}
            className="text-gray-400 lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-6 pt-8">
          <p className="mb-4 text-[10px] font-bold uppercase tracking-[2px] text-[#A0B2A9]">
            Administration
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    item.active
                      ? "bg-[#EAF6EF] text-[#0F766E]"
                      : "text-[#71857D] hover:bg-[#F5F9F6] hover:text-[#0F766E]"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </div>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-[#EEF3EF] p-6">
          <button
            onClick={() => signOut({ callbackUrl: "/admin/login" })}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50"
          >
            <LogOut size={19} />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="min-h-screen lg:pl-72">

        {/* Header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#E3EEE6] bg-white/90 px-5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              className="text-[#0F766E] lg:hidden"
            >
              <Menu size={25} />
            </button>

            <div>
              <h1 className="text-lg font-bold sm:text-xl">
                Tableau de bord
              </h1>
              <p className="hidden text-xs text-[#91A69E] sm:block">
                Vue générale de votre plateforme SmartMed
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative rounded-xl border border-[#E5EEE8] p-2.5 text-[#668078] hover:bg-[#F5F9F6]">
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#16A34A]" />
            </button>

            <div className="hidden items-center gap-3 border-l border-[#E5EEE8] pl-4 sm:flex">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E7F5ED] text-[#0F766E]">
                <Users size={20} />
              </div>
              <div>
                <p className="text-sm font-bold">Administrateur</p>
                <p className="text-xs text-[#91A69E]">Super Admin</p>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard body */}
        <main className="mx-auto max-w-7xl p-5 sm:p-8">

          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-extrabold">
                Bonjour, Administrateur 👋
              </h2>
              <p className="mt-2 text-sm text-[#82958E]">
                Voici un aperçu de l'activité de votre plateforme.
              </p>
            </div>

          <Link
  href="/admin/doctors/new"
  className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#115E59]"
>
  <Plus size={18} />
  Ajouter un médecin
</Link>
          </div>

          {/* Statistics */}
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-[#E6EEE8] bg-white p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#82958E]">
                        {stat.title}
                      </p>
                      <h3 className="mt-3 text-3xl font-extrabold">
                        {stat.value}
                      </h3>
                      <p className="mt-2 text-xs text-[#A0B2A9]">
                        {stat.description}
                      </p>
                    </div>

                    <div className={`rounded-xl p-3 ${stat.color}`}>
                      <Icon size={23} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Chart placeholder */}
          <div className="mt-7 rounded-2xl border border-[#E6EEE8] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-lg font-bold">
                  Évolution des inscriptions
                </h3>
                <p className="mt-1 text-sm text-[#91A69E]">
                  Nombre de nouveaux patients au fil du temps
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-medium text-[#16A34A]">
                <TrendingUp size={17} />
                Statistiques des patients
              </div>
            </div>

            {statsLoading ? (
  <div className="flex min-h-64 items-center justify-center text-sm text-[#82958E]">
    Chargement des statistiques...
  </div>
) : statsError ? (
  <div className="flex min-h-64 items-center justify-center text-sm text-red-500">
    {statsError}
  </div>
) : (
  <div className="mt-8 h-72 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={statsData?.registrations ?? []}
        margin={{ top: 10, right: 15, left: -15, bottom: 5 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="#E8F0EA"
        />

        <XAxis
          dataKey="month"
          tick={{ fill: "#82958E", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />

        <YAxis
          allowDecimals={false}
          tick={{ fill: "#82958E", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />

        <Tooltip
          contentStyle={{
            borderRadius: "12px",
            border: "1px solid #E3EEE6",
            fontSize: "13px",
          }}
          formatter={(value) => [value, "Nouveaux patients"]}
        />

        <Line
          type="monotone"
          dataKey="patients"
          stroke="#16A34A"
          strokeWidth={3}
          dot={{ r: 5, fill: "#16A34A", strokeWidth: 2, stroke: "#FFFFFF" }}
          activeDot={{ r: 7 }}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>
)}
          </div>

          {/* Recent activity */}
          <div className="mt-7 rounded-2xl border border-[#E6EEE8] bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-lg font-bold">Activité récente</h3>
                <p className="mt-1 text-sm text-[#91A69E]">
                  Les dernières activités de la plateforme
                </p>
              </div>

              <button className="text-sm font-semibold text-[#0F766E] hover:underline">
                Voir tout
              </button>
            </div>

            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="rounded-full bg-[#F0F8F2] p-4">
                <Search size={25} className="text-[#8AB49A]" />
              </div>
              <p className="mt-4 text-sm font-semibold text-[#668078]">
                Aucune activité pour le moment
              </p>
              <p className="mt-1 text-xs text-[#A0B2A9]">
                Les nouvelles activités apparaîtront ici.
              </p>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}