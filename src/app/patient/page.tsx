
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  HeartPulse,
  Search,
  MapPin,
  Stethoscope,
  CalendarDays,
  Clock,
  UserRound,
  Bell,
  ChevronDown,
  ArrowRight,
  CalendarCheck,
  Menu,
  X,
  LayoutDashboard,
  Settings,
  LogOut,
  ShieldCheck,
  Activity,
  Bot,
} from "lucide-react";

type Appointment = {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  reason?: string;
  status: "pending" | "confirmed" | "rejected" | "cancelled" | "completed";
  doctor?: {
    _id?: string;
    city?: string;
    address?: string;
    user?: {
      fullName?: string;
    } | null;
    specialty?: {
      name?: string;
    } | null;
  } | null;
};

export default function PatientDashboard() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Récupération des rendez-vous du patient
  async function fetchAppointments() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/appointments");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur de chargement.");
      }

      setAppointments(data.appointments || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAppointments();
  }, []);

  // Statistiques
  const pendingCount = appointments.filter(
    (appointment) => appointment.status === "pending"
  ).length;

  const consultedDoctors = new Set(
    appointments
      .filter((appointment) => appointment.status === "completed")
      .map((appointment) => appointment.doctor?._id)
      .filter(Boolean)
  );

  // Rendez-vous futurs non annulés ou refusés
  const upcomingAppointments = appointments
    .filter((appointment) => {
      if (
        appointment.status !== "pending" &&
        appointment.status !== "confirmed"
      ) {
        return false;
      }

      const appointmentDate = new Date(
        `${appointment.date.slice(0, 10)}T${appointment.startTime}:00`
      );

      return appointmentDate >= new Date();
    })
    .sort((a, b) => {
      const dateA = new Date(
        `${a.date.slice(0, 10)}T${a.startTime}:00`
      ).getTime();

      const dateB = new Date(
        `${b.date.slice(0, 10)}T${b.startTime}:00`
      ).getTime();

      return dateA - dateB;
    });

  function formatDate(date: string) {
    const [year, month, day] = date.slice(0, 10).split("-").map(Number);

    return new Date(year, month - 1, day).toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  const statusInfo = {
    pending: {
      label: "En attente",
      style: "bg-amber-50 text-amber-700",
    },
    confirmed: {
      label: "Confirmé",
      style: "bg-green-50 text-green-700",
    },
    rejected: {
      label: "Refusé",
      style: "bg-red-50 text-red-700",
    },
    cancelled: {
      label: "Annulé",
      style: "bg-gray-100 text-gray-600",
    },
    completed: {
      label: "Terminé",
      style: "bg-blue-50 text-blue-700",
    },
  };

  return (
    <div className="min-h-screen bg-[#F7FBF8] text-[#183B35]">

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-[250px] flex-col border-r border-[#E7F0EA] bg-white px-6 py-7 lg:flex">

        <Link href="/" className="mb-12 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0F766E] text-white">
            <HeartPulse size={25} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F766E]">
              SmartMed
            </h1>
            <p className="text-[10px] font-medium tracking-[2px] text-gray-400">
              YOUR HEALTH PARTNER
            </p>
          </div>
        </Link>

        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Menu principal
        </p>

        <nav className="space-y-2">
          <Link
            href="/patient"
            className="flex items-center gap-3 rounded-xl bg-[#E9F7EF] px-4 py-3 font-semibold text-[#0F766E]"
          >
            <LayoutDashboard size={19} />
            Tableau de bord
          </Link>

          <Link
            href="/patient/doctors"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-500 transition hover:bg-[#F0FDF4] hover:text-[#0F766E]"
          >
            <Stethoscope size={19} />
            Trouver un médecin
          </Link>

          <Link
            href="/patient/appointments"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-500 transition hover:bg-[#F0FDF4] hover:text-[#0F766E]"
          >
            <CalendarDays size={19} />
            Mes rendez-vous
          </Link>
        </nav>

        <div className="mt-auto space-y-2">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Préférences
          </p>

          <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-500 transition hover:bg-gray-50">
            <Settings size={19} />
            Paramètres
          </button>

          <Link
            href="/api/auth/signout"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-500 transition hover:bg-red-50"
          >
            <LogOut size={19} />
            Déconnexion
          </Link>

          <div className="mt-6 rounded-2xl bg-[#F0FDF4] p-4">
            <div className="mb-2 flex items-center gap-2 text-[#0F766E]">
              <ShieldCheck size={19} />
              <span className="text-sm font-semibold">Données protégées</span>
            </div>
            <p className="text-xs leading-5 text-gray-500">
              Vos informations personnelles sont protégées avec SmartMed.
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-black/30 lg:hidden">
          <div className="h-full w-[280px] bg-white p-6">
            <div className="mb-10 flex items-center justify-between">
              <span className="text-2xl font-bold text-[#0F766E]">
                SmartMed
              </span>
              <button onClick={() => setMenuOpen(false)}>
                <X size={24} />
              </button>
            </div>

            <nav className="space-y-4">
              <Link
                href="/patient"
                className="block py-2 font-medium"
                onClick={() => setMenuOpen(false)}
              >
                Tableau de bord
              </Link>
              <Link
                href="/patient/doctors"
                className="block py-2 font-medium"
                onClick={() => setMenuOpen(false)}
              >
                Trouver un médecin
              </Link>
              <Link
                href="/patient/appointments"
                className="block py-2 font-medium"
                onClick={() => setMenuOpen(false)}
              >
                Mes rendez-vous
              </Link>
            </nav>
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="min-h-screen lg:ml-[250px]">

        {/* Header */}
        <header className="sticky top-0 z-30 flex h-[78px] items-center justify-between border-b border-[#E7F0EA] bg-white/95 px-5 backdrop-blur-md md:px-9">

          <div className="flex items-center gap-3">
            <button
              className="lg:hidden"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={24} />
            </button>

            <div>
              <p className="text-xs text-gray-400">Espace patient</p>
              <h2 className="text-sm font-bold md:text-base">
                Tableau de bord
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative rounded-xl bg-gray-50 p-2.5 text-gray-500 hover:bg-[#F0FDF4]">
              <Bell size={20} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-green-500 ring-2 ring-white" />
            </button>

            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#DDF5E7] text-[#0F766E]">
                <UserRound size={21} />
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold">Mon compte</p>
                <p className="text-xs text-gray-400">Patient</p>
              </div>
              <ChevronDown size={16} className="hidden text-gray-400 sm:block" />
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1450px] space-y-8 p-5 md:p-9">

          {/* Welcome */}
          <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-[#0F766E] to-[#159B78] p-7 text-white md:p-10">
            <div className="relative z-10 max-w-[650px]">
              <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium">
                <Activity size={14} />
                Votre santé, notre priorité
              </span>

              <h1 className="mb-3 text-3xl font-bold leading-tight md:text-4xl">
                Prenez soin de votre santé, simplement.
              </h1>

              <p className="max-w-lg text-sm leading-7 text-white/80 md:text-base">
                Trouvez le bon médecin et prenez rendez-vous en quelques clics.
                Votre santé mérite la meilleure attention.
              </p>

              <a
                href="#recherche"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#0F766E] transition hover:bg-[#F0FDF4]"
              >
                Trouver un médecin
                <ArrowRight size={17} />
              </a>
            </div>

            <div className="absolute -right-10 -top-20 hidden h-72 w-72 rounded-full border-[35px] border-white/10 md:block" />
            <div className="absolute -bottom-32 right-32 hidden h-72 w-72 rounded-full border-[35px] border-white/10 md:block" />

            <HeartPulse
              size={180}
              className="absolute bottom-5 right-10 hidden text-white/10 md:block"
            />
          </section>

          {/* Find a doctor */}
          <section
            id="recherche"
            className="flex flex-col items-center justify-between gap-6 rounded-[24px] border border-[#E7F0EA] bg-white p-7 shadow-sm md:flex-row md:p-9"
          >
            <div className="flex items-center gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#E9F7EF] text-[#0F766E]">
                <Stethoscope size={32} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#183B35]">
                  Trouver un médecin
                </h2>

                <p className="mt-2 max-w-lg text-sm leading-6 text-gray-400">
                  Découvrez les professionnels de santé disponibles et trouvez
                  le médecin qui correspond à vos besoins.
                </p>
              </div>
            </div>

            <Link
              href="/patient/doctors"
              className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#115E59] md:w-auto"
            >
              <Search size={18} />
              Rechercher un médecin
              <ArrowRight size={17} />
            </Link>
          </section>

          {/* Medical Assistant */}
          <section className="flex flex-col items-center justify-between gap-6 rounded-[24px] border border-[#D8EEE1] bg-gradient-to-r from-[#F0FDF4] to-white p-7 shadow-sm md:flex-row md:p-9">
            <div className="flex items-center gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#DDF5E7] text-[#0F766E]">
                <Bot size={32} />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-[#183B35]">
                    Assistant médical intelligent
                  </h2>
                  <span className="rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[10px] font-bold text-[#15803D]">
                    SMART ASSISTANT
                  </span>
                </div>

                <p className="mt-2 max-w-lg text-sm leading-6 text-gray-500">
                  Vous ne savez pas quelle spécialité consulter ?
                  Décrivez vos symptômes et notre assistant vous aidera
                  à trouver une orientation médicale adaptée.
                </p>
              </div>
            </div>

            <Link
              href="/patient/assistant"
              className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#115E59] md:w-auto"
            >
              <Bot size={18} />
              Consulter l'assistant
              <ArrowRight size={17} />
            </Link>
          </section>

          {/* Statistics */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

            <div className="flex items-center gap-4 rounded-2xl border border-[#E7F0EA] bg-white p-5">
              <div className="rounded-xl bg-[#E9F7EF] p-3 text-[#0F766E]">
                <CalendarCheck size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-400">Mes rendez-vous</p>
                <h3 className="text-2xl font-bold">
                  {loading ? "..." : appointments.length}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-[#E7F0EA] bg-white p-5">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Clock size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-400">En attente</p>
                <h3 className="text-2xl font-bold">
                  {loading ? "..." : pendingCount}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-[#E7F0EA] bg-white p-5 sm:col-span-2 xl:col-span-1">
              <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                <Stethoscope size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-400">Médecins consultés</p>
                <h3 className="text-2xl font-bold">
                  {loading ? "..." : consultedDoctors.size}
                </h3>
              </div>
            </div>
          </section>

          {/* Upcoming appointments */}
          <section className="rounded-[24px] border border-[#E7F0EA] bg-white p-7 md:p-9">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Mes prochains rendez-vous</h2>
                <p className="mt-1 text-sm text-gray-400">
                  Retrouvez ici vos prochaines consultations.
                </p>
              </div>

              <Link
                href="/patient/appointments"
                className="hidden items-center gap-2 text-sm font-semibold text-[#0F766E] sm:flex"
              >
                Voir tout
                <ArrowRight size={16} />
              </Link>
            </div>

            {loading ? (
              <div className="py-12 text-center text-sm text-gray-400">
                Chargement de vos rendez-vous...
              </div>
            ) : error ? (
              <div className="rounded-2xl bg-red-50 px-5 py-8 text-center">
                <p className="text-sm text-red-600">{error}</p>
                <button
                  onClick={fetchAppointments}
                  className="mt-4 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Réessayer
                </button>
              </div>
            ) : upcomingAppointments.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl bg-[#F7FBF8] px-5 py-10 text-center">
                <div className="mb-4 rounded-full bg-[#E4F5EA] p-5 text-[#0F766E]">
                  <CalendarDays size={32} />
                </div>

                <h3 className="font-bold">
                  Aucun rendez-vous pour le moment
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-gray-400">
                  Vous n'avez pas encore de consultation programmée.
                  Trouvez un médecin pour réserver votre premier rendez-vous.
                </p>

                <Link
                  href="/patient/doctors"
                  className="mt-5 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#115E59]"
                >
                  Rechercher un médecin
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingAppointments.slice(0, 3).map((appointment) => (
                  <article
                    key={appointment._id}
                    className="rounded-2xl border border-[#E7F0EA] bg-[#FAFCFA] p-5 transition hover:border-[#B9DCCE]"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">

                      <div className="flex items-start gap-4">
                        <div className="rounded-xl bg-[#E4F5EA] p-3 text-[#0F766E]">
                          <Stethoscope size={23} />
                        </div>

                        <div>
                          <h3 className="font-bold text-[#183B35]">
                            Dr. {appointment.doctor?.user?.fullName || "Médecin"}
                          </h3>

                          <p className="mt-1 text-sm text-[#0F766E]">
                            {appointment.doctor?.specialty?.name || "Spécialité non précisée"}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500">
                            <span className="flex items-center gap-2">
                              <CalendarDays size={16} />
                              {formatDate(appointment.date)}
                            </span>

                            <span className="flex items-center gap-2">
                              <Clock size={16} />
                              {appointment.startTime} - {appointment.endTime}
                            </span>
                          </div>

                          {appointment.doctor?.city && (
                            <p className="mt-2 flex items-center gap-2 text-sm text-gray-400">
                              <MapPin size={15} />
                              {appointment.doctor.city}
                            </p>
                          )}
                        </div>
                      </div>

                      <span
                        className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
                          statusInfo[appointment.status].style
                        }`}
                      >
                        {statusInfo[appointment.status].label}
                      </span>
                    </div>

                    {appointment.reason && (
                      <div className="mt-4 rounded-xl bg-white p-3">
                        <p className="text-xs font-semibold text-gray-400">
                          Motif de consultation
                        </p>
                        <p className="mt-1 text-sm text-[#183B35]">
                          {appointment.reason}
                        </p>
                      </div>
                    )}
                  </article>
                ))}

                <div className="pt-2 text-center">
                  <Link
                    href="/patient/appointments"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#0F766E] px-5 py-3 text-sm font-semibold text-[#0F766E] transition hover:bg-[#E9F7EF]"
                  >
                    Voir tous mes rendez-vous
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            )}
          </section>

          {/* Footer */}
          <footer className="flex flex-col justify-between gap-2 border-t border-[#E7F0EA] py-5 text-xs text-gray-400 sm:flex-row">
            <p>© 2026 SmartMed. Tous droits réservés.</p>
            <p>Votre santé, notre priorité.</p>
          </footer>

        </div>
      </main>
    </div>
  );
}
