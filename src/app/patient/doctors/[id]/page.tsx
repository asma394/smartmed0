
"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  MapPin,
  Stethoscope,
  ArrowLeft,
  Send,
  Loader2,
  CheckCircle2,
} from "lucide-react";

type Doctor = {
  _id: string;
  user?: {
    fullName: string;
  } | null;
  specialty?: {
    name: string;
  } | null;
  city: string;
  address: string;
  description?: string;
  consultationPrice?: number;
};

function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function DoctorProfilePage() {
  const params = useParams();
  const id = params.id as string;

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [date, setDate] = useState(getTodayDate());
  const [slots, setSlots] = useState<string[]>([]);
  const [selectedTime, setSelectedTime] = useState("");
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityMessage, setAvailabilityMessage] = useState("");

  const [reason, setReason] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    async function fetchDoctor() {
      try {
        const response = await fetch(`/api/doctors/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Impossible de charger le médecin.");
        }

        setDoctor(data.doctor);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Une erreur est survenue."
        );
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchDoctor();
  }, [id]);

  useEffect(() => {
    async function fetchAvailability() {
      if (!id || !date) return;

      try {
        setAvailabilityLoading(true);
        setAvailabilityMessage("");
        setSlots([]);
        setSelectedTime("");

        const response = await fetch(
          `/api/doctors/${id}/availability?date=${date}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Erreur de chargement des horaires.");
        }

        setSlots(data.slots || []);

        if (data.message) {
          setAvailabilityMessage(data.message);
        } else if (!data.slots?.length) {
          setAvailabilityMessage("Aucun créneau disponible pour cette date.");
        }
      } catch (err) {
        setAvailabilityMessage(
          err instanceof Error
            ? err.message
            : "Impossible de charger les disponibilités."
        );
      } finally {
        setAvailabilityLoading(false);
      }
    }

    fetchAvailability();
  }, [id, date]);

  async function handleBooking(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!selectedTime) {
      setBookingMessage("Veuillez choisir un horaire.");
      return;
    }

    try {
      setBookingLoading(true);
      setBookingMessage("");
      setBookingSuccess(false);

      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          doctorId: id,
          date,
          startTime: selectedTime,
          reason,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Impossible d'envoyer la réservation.");
      }

      setBookingSuccess(true);
      setBookingMessage(
        "Votre demande de rendez-vous a été envoyée avec succès !"
      );

      setSelectedTime("");
      setReason("");

      // Actualiser les créneaux après la réservation
      const availabilityResponse = await fetch(
        `/api/doctors/${id}/availability?date=${date}`
      );

      const availabilityData = await availabilityResponse.json();

      if (availabilityResponse.ok) {
        setSlots(availabilityData.slots || []);
        setAvailabilityMessage(
          availabilityData.message ||
            (!availabilityData.slots?.length
              ? "Aucun créneau disponible pour cette date."
              : "")
        );
      }
    } catch (err) {
      setBookingSuccess(false);
      setBookingMessage(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue."
      );
    } finally {
      setBookingLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center text-[#0F766E]">
        Chargement...
      </main>
    );
  }

  if (error || !doctor) {
    return (
      <main className="flex min-h-screen items-center justify-center text-red-600">
        {error || "Médecin introuvable."}
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F9F6] p-6">
      <div className="mx-auto max-w-4xl">

        <a
          href="/patient/doctors"
          className="inline-flex items-center gap-2 text-[#0F766E] hover:underline"
        >
          <ArrowLeft size={17} />
          Retour aux médecins
        </a>

        {/* Doctor information */}
        <section className="mt-6 rounded-2xl border border-[#E3EEE6] bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#E6F3EC] text-3xl font-bold text-[#0F766E]">
              {doctor.user?.fullName?.charAt(0) || "M"}
            </div>

            <div>
              <h1 className="text-2xl font-bold text-[#183B35]">
                Dr. {doctor.user?.fullName || "Médecin"}
              </h1>

              <p className="mt-1 text-[#0F766E]">
                {doctor.specialty?.name || "Spécialité non renseignée"}
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div className="rounded-xl bg-[#F5F9F6] p-4">
              <p className="text-sm text-gray-500">Ville</p>
              <p className="mt-1 font-semibold text-[#183B35]">
                {doctor.city}
              </p>
            </div>

            <div className="rounded-xl bg-[#F5F9F6] p-4">
              <p className="text-sm text-gray-500">Adresse</p>
              <p className="mt-1 font-semibold text-[#183B35]">
                {doctor.address}
              </p>
            </div>

            <div className="rounded-xl bg-[#F5F9F6] p-4">
              <p className="text-sm text-gray-500">
                Prix de consultation
              </p>
              <p className="mt-1 font-semibold text-[#183B35]">
                {doctor.consultationPrice != null
                  ? `${doctor.consultationPrice} DT`
                  : "Non renseigné"}
              </p>
            </div>
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-bold text-[#183B35]">
              À propos du médecin
            </h2>
            <p className="mt-2 leading-7 text-gray-600">
              {doctor.description ||
                "Aucune description disponible pour le moment."}
            </p>
          </div>
        </section>

        {/* Booking form */}
        <section className="mt-7 rounded-2xl border border-[#E3EEE6] bg-white p-8 shadow-sm">
          <div className="mb-7">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#E6F3EC] p-3 text-[#0F766E]">
                <CalendarDays size={24} />
              </div>

              <h2 className="text-xl font-bold text-[#183B35]">
                Prendre un rendez-vous
              </h2>
            </div>

            <p className="mt-3 text-sm text-gray-500">
              Choisissez une date et un horaire parmi les disponibilités du médecin.
            </p>
          </div>

          <form onSubmit={handleBooking} className="space-y-7">

            {/* Date */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#183B35]">
                Date de consultation
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 focus-within:border-[#0F766E]">
                <CalendarDays size={19} className="text-[#0F766E]" />

                <input
                  type="date"
                  value={date}
                  min={getTodayDate()}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setBookingMessage("");
                    setBookingSuccess(false);
                  }}
                  required
                  className="h-12 w-full bg-transparent text-sm outline-none"
                />
              </div>
            </div>

            {/* Available slots */}
            <div>
              <label className="mb-3 block text-sm font-semibold text-[#183B35]">
                <span className="inline-flex items-center gap-2">
                  <Clock size={18} className="text-[#0F766E]" />
                  Horaires disponibles
                </span>
              </label>

              {availabilityLoading ? (
                <div className="flex items-center gap-2 py-5 text-sm text-gray-500">
                  <Loader2 size={18} className="animate-spin text-[#0F766E]" />
                  Chargement des disponibilités...
                </div>
              ) : slots.length > 0 ? (
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {slots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => {
                        setSelectedTime(slot);
                        setBookingMessage("");
                        setBookingSuccess(false);
                      }}
                      className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                        selectedTime === slot
                          ? "border-[#0F766E] bg-[#0F766E] text-white"
                          : "border-[#DCEBE1] bg-[#F7FBF8] text-[#183B35] hover:border-[#0F766E] hover:text-[#0F766E]"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl bg-[#F7FBF8] px-4 py-5 text-sm text-gray-500">
                  {availabilityMessage || "Aucun créneau disponible."}
                </div>
              )}
            </div>

            {/* Reason */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#183B35]">
                Motif de consultation
                <span className="font-normal text-gray-400"> (facultatif)</span>
              </label>

              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={500}
                rows={4}
                placeholder="Décrivez brièvement le motif de votre consultation..."
                className="w-full rounded-xl border border-gray-200 p-4 text-sm outline-none transition focus:border-[#0F766E]"
              />

              <p className="mt-1 text-right text-xs text-gray-400">
                {reason.length}/500
              </p>
            </div>

            {/* Feedback */}
            {bookingMessage && (
              <div
                className={`flex items-start gap-2 rounded-xl p-4 text-sm ${
                  bookingSuccess
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {bookingSuccess && <CheckCircle2 size={19} className="shrink-0" />}
                {bookingMessage}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={
                bookingLoading ||
                availabilityLoading ||
                !selectedTime
              }
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {bookingLoading ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Envoi en cours...
                </>
              ) : (
                <>
                  <Send size={18} />
                  Confirmer ma demande de rendez-vous
                </>
              )}
            </button>

            <p className="text-center text-xs text-gray-400">
              Votre demande sera envoyée au médecin pour confirmation.
            </p>
          </form>
        </section>

        <div className="mt-6 flex items-center gap-2 text-xs text-gray-400">
          <MapPin size={15} />
          SmartMed — Votre santé, notre priorité.
        </div>
      </div>
    </main>
  );
}
