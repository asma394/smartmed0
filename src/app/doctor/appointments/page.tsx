
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Clock,
  UserRound,
  ClipboardList,
  RefreshCw,
  ArrowLeft,
  MapPin,
} from "lucide-react";

type Appointment = {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  reason?: string;
  status: "pending" | "confirmed" | "rejected" | "cancelled" | "completed";
  patient?: {
    fullName?: string;
    email?: string;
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

export default function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
const [processingId, setProcessingId] = useState("");
const [actionMessage, setActionMessage] = useState("");
const [actionError, setActionError] = useState(false);
  async function fetchAppointments() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/doctor/appointments");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur de chargement.");
      }

      setAppointments(data.appointments || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Une erreur est survenue."
      );
    } finally {
      setLoading(false);
    }
  }
  async function handleStatusChange(
  appointmentId: string,
  status: "confirmed" | "rejected"
) {
  const action = status === "confirmed" ? "confirmer" : "refuser";

  if (!window.confirm(`Voulez-vous vraiment ${action} ce rendez-vous ?`)) {
    return;
  }

  try {
    setProcessingId(appointmentId);
    setActionMessage("");
    setActionError(false);

    const response = await fetch(
      `/api/doctor/appointments/${appointmentId}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Une erreur est survenue.");
    }

    setActionMessage(data.message);
    await fetchAppointments();
  } catch (err) {
    setActionError(true);
    setActionMessage(
      err instanceof Error ? err.message : "Une erreur est survenue."
    );
  } finally {
    setProcessingId("");
  }
}

  useEffect(() => {
    fetchAppointments();
  }, []);

  function formatDate(date: string) {
    const [year, month, day] = date.slice(0, 10).split("-").map(Number);

    return new Date(year, month - 1, day).toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  const pendingCount = appointments.filter(
    (appointment) => appointment.status === "pending"
  ).length;

  const confirmedCount = appointments.filter(
    (appointment) => appointment.status === "confirmed"
  ).length;

  return (
    <main className="min-h-screen bg-[#F5F9F6] px-5 py-8 md:px-10">
      <div className="mx-auto max-w-6xl">

        <Link
          href="/doctor"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F766E] hover:underline"
        >
          <ArrowLeft size={17} />
          Retour au tableau de bord
        </Link>

        <div className="mt-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#E6F3EC] p-3 text-[#0F766E]">
                <CalendarDays size={25} />
              </div>
              <h1 className="text-2xl font-bold text-[#183B35] md:text-3xl">
                Gestion des rendez-vous
              </h1>
            </div>

            <p className="mt-3 text-sm text-gray-500">
              Consultez et gérez les demandes de consultation de vos patients.
            </p>
          </div>

          <button
            onClick={fetchAppointments}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCEBE1] bg-white px-4 py-3 text-sm font-semibold text-[#0F766E] hover:bg-[#F0FDF4] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Actualiser
          </button>
        </div>

        {/* Statistics */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E3EEE6] bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total rendez-vous</p>
            <p className="mt-2 text-3xl font-bold text-[#183B35]">
              {appointments.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E3EEE6] bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">En attente</p>
            <p className="mt-2 text-3xl font-bold text-amber-600">
              {pendingCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E3EEE6] bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Confirmés</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {confirmedCount}
            </p>
          </div>
        </div>

        {/* Appointments list */}
        <section className="mt-7 rounded-2xl border border-[#E3EEE6] bg-white p-5 shadow-sm md:p-7">
          <div className="mb-6 flex items-center gap-3 border-b border-[#EDF2EE] pb-5">
            <ClipboardList size={22} className="text-[#0F766E]" />
            <h2 className="font-bold text-[#183B35]">
              Liste des demandes
            </h2>
          </div>
          {actionMessage && (
  <div
    className={`mb-5 rounded-xl p-4 text-sm ${
      actionError
        ? "bg-red-50 text-red-600"
        : "bg-green-50 text-green-700"
    }`}
  >
    {actionMessage}
  </div>
)}
          {loading ? (
            <div className="flex flex-col items-center py-14 text-center">
              <RefreshCw
                size={30}
                className="animate-spin text-[#0F766E]"
              />
              <p className="mt-4 text-sm text-gray-500">
                Chargement des rendez-vous...
              </p>
            </div>
          ) : error ? (
            <div className="py-10 text-center">
              <p className="text-sm text-red-600">{error}</p>
              <button
                onClick={fetchAppointments}
                className="mt-4 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Réessayer
              </button>
            </div>
          ) : appointments.length === 0 ? (
            <div className="flex flex-col items-center py-14 text-center">
              <div className="rounded-full bg-[#E6F3EC] p-5 text-[#0F766E]">
                <CalendarDays size={35} />
              </div>
              <h3 className="mt-5 font-bold text-[#183B35]">
                Aucune demande de rendez-vous
              </h3>
              <p className="mt-2 text-sm text-gray-400">
                Les nouvelles demandes de vos patients apparaîtront ici.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {appointments.map((appointment) => {
                const status = statusInfo[appointment.status];

                return (
                  <article
                    key={appointment._id}
                    className="rounded-2xl border border-[#E7F0EA] p-5 transition hover:border-[#B8DCC7] hover:shadow-sm"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E6F3EC] text-[#0F766E]">
                          <UserRound size={23} />
                        </div>

                        <div>
                          <h3 className="font-bold text-[#183B35]">
                            {appointment.patient?.fullName || "Patient"}
                          </h3>
                          <p className="mt-1 text-sm text-gray-500">
                            {appointment.patient?.email || "Email non disponible"}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold ${status.style}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <div className="mt-5 grid gap-4 border-t border-[#EDF2EE] pt-5 sm:grid-cols-2">
                      <div className="flex items-center gap-3 text-sm text-gray-600">
                        <CalendarDays size={18} className="text-[#0F766E]" />
                        {formatDate(appointment.date)}
                      </div>

                      <div className="flex items-center gap-3 text-sm text-gray-600">
                        <Clock size={18} className="text-[#0F766E]" />
                        {appointment.startTime} – {appointment.endTime}
                      </div>
                    </div>

                    {appointment.reason && (
                      <div className="mt-4 rounded-xl bg-[#F5F9F6] p-4">
                        <p className="text-xs font-semibold text-gray-400">
                          Motif de consultation
                        </p>
                        <p className="mt-1 text-sm text-gray-700">
                          {appointment.reason}
                        </p>
                      </div>
                    )}
                    {appointment.status === "pending" && (
  <div className="mt-5 flex flex-col gap-3 border-t border-[#EDF2EE] pt-5 sm:flex-row">
    <button
      onClick={() =>
        handleStatusChange(appointment._id, "confirmed")
      }
      disabled={processingId === appointment._id}
      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#115E59] disabled:opacity-50"
    >
      {processingId === appointment._id
        ? "Traitement..."
        : "✓ Confirmer le rendez-vous"}
    </button>

    <button
      onClick={() =>
        handleStatusChange(appointment._id, "rejected")
      }
      disabled={processingId === appointment._id}
      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
    >
      ✕ Refuser
    </button>
  </div>
)}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="mt-8 border-t border-[#E3EEE6] py-5 text-center text-xs text-gray-400">
          © 2026 SmartMed. Tous droits réservés.
        </footer>
      </div>
    </main>
  );
}
