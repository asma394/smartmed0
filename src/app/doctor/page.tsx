
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  HeartPulse,
  LayoutDashboard,
  CalendarDays,
  Clock,
  Users,
  CheckCircle2,
  XCircle,
  Bell,
  UserRound,
  ArrowRight,
  Stethoscope,
  LogOut,
} from "lucide-react";
import { signOut } from "next-auth/react";

type SessionUser = {
  name?: string;
  email?: string;
  role?: string;
};

type Appointment = {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  reason?: string;
  status:
    | "pending"
    | "confirmed"
    | "rejected"
    | "cancelled"
    | "completed";
  patient?: {
    fullName?: string;
    email?: string;
  } | null;
};

export default function DoctorDashboard() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);

  const router = useRouter();

  // Vérification de la session
  useEffect(() => {
    const getSession = async () => {
      try {
        const response = await fetch("/api/auth/session", {
          cache: "no-store",
        });

        if (!response.ok) {
          router.replace("/login");
          return;
        }

        const session = await response.json();

        if (!session?.user) {
          router.replace("/login");
          return;
        }

        if (session.user.role !== "doctor") {
          router.replace(
            session.user.role === "patient" ? "/patient" : "/admin/login"
          );
          return;
        }

        setUser(session.user);
      } catch (error) {
        console.error("Session error:", error);
        router.replace("/login");
      } finally {
        setLoading(false);
      }
    };

    getSession();
  }, [router]);

  // Récupération des demandes du médecin
  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setStatsLoading(true);

        const response = await fetch("/api/doctor/appointments", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Erreur lors du chargement des demandes."
          );
        }

        setAppointments(
          Array.isArray(data.appointments) ? data.appointments : []
        );
      } catch (error) {
        console.error("Appointments error:", error);
      } finally {
        setStatsLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const menuItems = [
    {
      label: "Dashboard",
      href: "/doctor",
      icon: LayoutDashboard,
      active: true,
    },
    {
      label: "Rendez-vous",
      href: "/doctor/appointments",
      icon: CalendarDays,
      active: false,
    },
    {
      label: "Mes disponibilités",
      href: "/doctor/availability",
      icon: Clock,
      active: false,
    },
  ];

  // Calcul des statistiques
  const totalAppointments = appointments.length;

  const pendingAppointments = appointments.filter(
    (appointment) => appointment.status === "pending"
  ).length;

  const confirmedAppointments = appointments.filter(
    (appointment) => appointment.status === "confirmed"
  ).length;

  const rejectedAppointments = appointments.filter(
    (appointment) => appointment.status === "rejected"
  ).length;

  const stats = [
    {
      title: "Demandes reçues",
      value: totalAppointments,
      description: "Total des demandes",
      icon: CalendarDays,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "En attente",
      value: pendingAppointments,
      description: "À traiter",
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Confirmés",
      value: confirmedAppointments,
      description: "Rendez-vous acceptés",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Refusés",
      value: rejectedAppointments,
      description: "Demandes refusées",
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F6FAF7] text-[#183B35]">

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-64 flex-col border-r border-[#E5EEE8] bg-white lg:flex">

        <Link href="/" className="flex items-center gap-3 border-b border-[#EAF0EC] px-7 py-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F766E] text-white">
            <HeartPulse size={25} />
          </div>
          <span className="text-2xl font-extrabold">
            Smart<span className="text-[#16A34A]">Med</span>
          </span>
        </Link>

        <div className="px-5 pt-8">
          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-[#A0B2A8]">
            Menu principal
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold transition ${
                    item.active
                      ? "bg-[#EAF7EF] text-[#0F766E]"
                      : "text-[#71877C] hover:bg-[#F5F9F6] hover:text-[#0F766E]"
                  }`}
                >
                  <Icon size={20} />
                  {item.label}
                  {item.active && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-[#16A34A]" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-[#EAF0EC] p-5">
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#82958E] transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={19} />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="min-h-screen lg:ml-64">

        {/* Header */}
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-[#E5EEE8] bg-white/95 px-5 backdrop-blur-md sm:px-8">

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF7EF] text-[#0F766E] lg:hidden">
              <Stethoscope size={21} />
            </div>

            <div>
              <p className="text-xs text-[#91A39A]">Espace professionnel</p>
              <h1 className="font-bold text-[#183B35]">
                Dashboard
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-xl border border-[#E7EFE9] p-2.5 text-[#71877C] hover:bg-[#F5F9F6]"
            >
              <Bell size={19} />
            </button>

            <div className="flex items-center gap-3 border-l border-[#E7EFE9] pl-4">
              <div className="hidden text-right sm:block">
                <p className="max-w-[180px] truncate text-sm font-bold">
                  {loading ? "Chargement..." : user?.name || "Médecin"}
                </p>
                <p className="text-xs text-[#91A39A]">Médecin</p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#DDF3E5] text-[#0F766E]">
                <UserRound size={21} />
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8">

          {/* Welcome */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F766E] to-[#16866F] p-7 text-white shadow-lg shadow-[#0F766E]/10 sm:p-10">

            <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
            <div className="absolute -bottom-24 right-40 h-48 w-48 rounded-full border-[25px] border-white/10" />

            <div className="relative z-10 max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white">
                <HeartPulse size={14} />
                SmartMed Professionnel
              </span>

              <h2 className="mt-5 text-2xl font-extrabold sm:text-3xl">
                Bonjour Dr. {loading ? "..." : user?.name || "Médecin"} 👋
              </h2>

              <p className="mt-3 text-sm leading-7 text-teal-50 sm:text-base">
                Bienvenue dans votre espace professionnel.
                Gérez vos demandes de rendez-vous et organisez
                vos disponibilités facilement.
              </p>

              <Link
                href="/doctor/appointments"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#0F766E] transition hover:bg-[#EAF7EF]"
              >
                Voir les demandes
                <ArrowRight size={17} />
              </Link>
            </div>
          </section>

          {/* Statistics */}
          <section>
            <div className="mb-5">
              <h2 className="text-xl font-extrabold">
                Vue d'ensemble
              </h2>
              <p className="mt-1 text-sm text-[#91A39A]">
                Suivez votre activité médicale.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="rounded-2xl border border-[#E7EFE9] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                        <Icon size={23} />
                      </div>
                    </div>

                    <p className="mt-5 text-sm font-medium text-[#82958E]">
                      {stat.title}
                    </p>

                    <p className="mt-1 text-3xl font-extrabold text-[#183B35]">
                      {statsLoading ? "..." : stat.value}
                    </p>

                    <p className="mt-2 text-xs text-[#A0B0A8]">
                      {stat.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Main sections */}
          <section className="grid gap-6 xl:grid-cols-3">

            {/* Appointments */}
            <div className="rounded-2xl border border-[#E7EFE9] bg-white p-6 shadow-sm xl:col-span-2">

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold">
                    Demandes de rendez-vous
                  </h2>
                  <p className="mt-1 text-sm text-[#91A39A]">
                    Consultez et traitez les demandes de vos patients.
                  </p>
                </div>

                <Link
                  href="/doctor/appointments"
                  className="flex items-center gap-2 text-sm font-bold text-[#0F766E] hover:underline"
                >
                  Tout voir
                  <ArrowRight size={16} />
                </Link>
              </div>

              <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DCE9DF] bg-[#FAFCFA] px-5 py-12 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF7EF] text-[#0F766E]">
                  <CalendarDays size={30} />
                </div>

                <h3 className="mt-4 font-bold">
                  Vos demandes apparaîtront ici
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-[#91A39A]">
                  Vous pourrez consulter les demandes des patients,
                  puis accepter ou refuser chaque rendez-vous.
                </p>

                <Link
                  href="/doctor/appointments"
                  className="mt-5 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#115E59]"
                >
                  Consulter les demandes
                </Link>
              </div>
            </div>

            {/* Quick actions */}
            <div className="rounded-2xl border border-[#E7EFE9] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold">
                Actions rapides
              </h2>

              <p className="mt-1 text-sm text-[#91A39A]">
                Gérez votre activité.
              </p>

              <div className="mt-6 space-y-3">

                <Link
                  href="/doctor/appointments"
                  className="group flex items-center gap-4 rounded-xl border border-[#E7EFE9] p-4 transition hover:border-[#9ACDB0] hover:bg-[#F5FBF6]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF7EF] text-[#0F766E]">
                    <CalendarDays size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold">
                      Gérer les rendez-vous
                    </p>
                    <p className="mt-1 text-xs text-[#91A39A]">
                      Accepter ou refuser
                    </p>
                  </div>

                  <ArrowRight size={17} className="text-[#91A39A] transition group-hover:translate-x-1 group-hover:text-[#0F766E]" />
                </Link>

                <Link
                  href="/doctor/availability"
                  className="group flex items-center gap-4 rounded-xl border border-[#E7EFE9] p-4 transition hover:border-[#9ACDB0] hover:bg-[#F5FBF6]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Clock size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold">
                      Mes disponibilités
                    </p>
                    <p className="mt-1 text-xs text-[#91A39A]">
                      Jours et capacité par jour
                    </p>
                  </div>

                  <ArrowRight size={17} className="text-[#91A39A] transition group-hover:translate-x-1 group-hover:text-[#0F766E]" />
                </Link>

              </div>

              <div className="mt-6 rounded-xl bg-[#F0F8F2] p-4">
                <div className="flex items-center gap-2 text-[#0F766E]">
                  <Users size={19} />
                  <p className="text-sm font-bold">
                    Organisation
                  </p>
                </div>
                <p className="mt-2 text-xs leading-6 text-[#71877C]">
                  Définissez vos jours de travail et votre capacité
                  quotidienne pour organiser automatiquement les demandes.
                </p>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="border-t border-[#E5EEE8] pt-6 text-center text-xs text-[#A0B0A8]">
            © 2026 SmartMed. Espace professionnel sécurisé.
          </footer>

        </div>
      </main>
    </div>
  );
}
