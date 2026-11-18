
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Clock,
  MapPin,
  Stethoscope,
  ArrowLeft,
  ClipboardList,
  RefreshCw,
} from "lucide-react";

type Appointment = {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  reason?: string;
  status: "pending" | "confirmed" | "rejected" | "cancelled" | "completed";
  doctor?: {
    user?: {
      fullName?: string;
    } | null;
    specialty?: {
      name?: string;
    } | null;
    city?: string;
    address?: string;
    consultationPrice?: number;
  } | null;
};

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

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchAppointments() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/appointments");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Impossible de charger les rendez-vous.");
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

  function formatDate(date: string) {
    const datePart = date.slice(0, 10);
    const [year, month, day] = datePart.split("-").map(Number);

    return new Date(year, month - 1, day).toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <main className="min-h-screen bg-[#F7FBF8] px-5 py-8 text-[#183B35] md:px-10">
      <div className="mx-auto max-w-5xl">

        <Link
          href="/patient"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F766E] transition hover:underline"
        >
          <ArrowLeft size={17} />
          Retour au tableau de bord
        </Link>

        <div className="mt-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#E4F5EA] p-3 text-[#0F766E]">
                <CalendarDays size={25} />
              </div>
              <h1 className="text-2xl font-bold md:text-3xl">
                Mes rendez-vous
              </h1>
            </div>

            <p className="mt-3 text-sm text-gray-500">
              Consultez et suivez toutes vos demandes de consultation.
            </p>
          </div>

          <button
            onClick={fetchAppointments}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCEBE1] bg-white px-4 py-3 text-sm font-semibold text-[#0F766E] transition hover:bg-[#F0FDF4] disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Actualiser
          </button>
        </div>

        <div className="mt-8 rounded-2xl border border-[#E7F0EA] bg-white p-5 shadow-sm md:p-7">

          {loading ? (
            <div className="flex flex-col items-center py-16 text-center">
              <RefreshCw size={30} className="animate-spin text-[#0F766E]" />
              <p className="mt-4 text-sm text-gray-500">
                Chargement de vos rendez-vous...
              </p>
            </div>
          ) : error ? (
            <div className="py-12 text-center">
              <p className="font-medium text-red-600">{error}</p>
              <button
                onClick={fetchAppointments}
                className="mt-4 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59]"
              >
                Réessayer
              </button>
            </div>
          ) : appointments.length === 0 ? (
            <div className="flex flex-col items-center py-14 text-center">
              <div className="rounded-full bg-[#E9F7EF] p-5 text-[#0F766E]">
                <ClipboardList size={35} />
              </div>

              <h2 className="mt-5 text-lg font-bold">
                Aucun rendez-vous pour le moment
              </h2>

              <p className="mt-2 max-w-md text-sm leading-6 text-gray-400">
                Vous n'avez pas encore envoyé de demande de consultation.
                Trouvez un médecin et réservez votre premier rendez-vous.
              </p>

              <Link
                href="/patient/doctors"
                className="mt-6 rounded-xl bg-[#0F766E] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#115E59]"
              >
                Trouver un médecin
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-[#EDF2EE] pb-4">
                <h2 className="font-bold">
                  Historique des rendez-vous
                </h2>
                <span className="rounded-full bg-[#E9F7EF] px-3 py-1 text-xs font-bold text-[#0F766E]">
                  {appointments.length} rendez-vous
                </span>
              </div>

              {appointments.map((appointment) => {
                const status = statusInfo[appointment.status];

                return (
                  <article
                    key={appointment._id}
                    className="rounded-2xl border border-[#E7F0EA] p-5 transition hover:border-[#B8DCC7] hover:shadow-sm"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E9F7EF] text-[#0F766E]">
                          <Stethoscope size={23} />
                        </div>

                        <div>
                          <h3 className="font-bold text-[#183B35]">
                            Dr. {appointment.doctor?.user?.fullName || "Médecin"}
                          </h3>
                          <p className="mt-1 text-sm text-[#0F766E]">
                            {appointment.doctor?.specialty?.name || "Spécialité non renseignée"}
                          </p>
                        </div>
                      </div>

                      <span className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold ${status.style}`}>
                        {status.label}
                      </span>
                    </div>

                    <div className="mt-5 grid gap-4 border-t border-[#EDF2EE] pt-5 sm:grid-cols-2">
                      <div className="flex items-center gap-3 text-sm text-gray-600">
                        <CalendarDays size={18} className="text-[#0F766E]" />
                        <span>{formatDate(appointment.date)}</span>
                      </div>

                      <div className="flex items-center gap-3 text-sm text-gray-600">
                        <Clock size={18} className="text-[#0F766E]" />
                        <span>
                          {appointment.startTime} – {appointment.endTime}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-sm text-gray-600">
                        <MapPin size={18} className="text-[#0F766E]" />
                        <span>
                          {appointment.doctor?.address || "Adresse non renseignée"}
                          {appointment.doctor?.city
                            ? `, ${appointment.doctor.city}`
                            : ""}
                        </span>
                      </div>

                      {appointment.doctor?.consultationPrice != null && (
                        <div className="flex items-center gap-3 text-sm text-gray-600">
                          <span className="font-bold text-[#0F766E]">DT</span>
                          <span>
                            {appointment.doctor.consultationPrice} DT
                          </span>
                        </div>
                      )}
                    </div>

                    {appointment.reason && (
                      <div className="mt-4 rounded-xl bg-[#F7FBF8] p-4">
                        <p className="text-xs font-semibold text-gray-400">
                          Motif de consultation
                        </p>
                        <p className="mt-1 text-sm text-gray-700">
                          {appointment.reason}
                        </p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <footer className="mt-8 border-t border-[#E7F0EA] py-5 text-center text-xs text-gray-400">
          © 2026 SmartMed. Tous droits réservés.
        </footer>
      </div>
    </main>
  );
}
