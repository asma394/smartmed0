
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  HeartPulse,
  ArrowLeft,
  Clock,
  CalendarDays,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Users,
  Stethoscope,
} from "lucide-react";

type DaySchedule = {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotDuration: number;
  maxPatientsPerDay: number;
  isActive: boolean;
};

const weekDays = [
  "Dimanche",
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
];

const defaultDays: DaySchedule[] = weekDays.map((_, index) => ({
  dayOfWeek: index,
  startTime: "08:00",
  endTime: "17:00",
  slotDuration: 30,
  maxPatientsPerDay: 5,
  isActive: false,
}));

export default function DoctorAvailabilityPage() {
  const [days, setDays] = useState<DaySchedule[]>(defaultDays);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const loadSchedules = async () => {
      try {
        const response = await fetch("/api/doctor/availability", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Erreur de chargement.");
        }

        const savedSchedules: DaySchedule[] = data.schedules || [];

        setDays(
          defaultDays.map((defaultDay) => {
            const savedDay = savedSchedules.find(
              (schedule) =>
                schedule.dayOfWeek === defaultDay.dayOfWeek
            );

            return savedDay
              ? {
                  ...defaultDay,
                  ...savedDay,
                  dayOfWeek: defaultDay.dayOfWeek,
                }
              : defaultDay;
          })
        );
      } catch (error) {
        console.error(error);
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Impossible de charger les disponibilités."
        );
      } finally {
        setLoading(false);
      }
    };

    loadSchedules();
  }, []);

  const updateDay = (
    dayIndex: number,
    field: keyof DaySchedule,
    value: string | number | boolean
  ) => {
    setDays((previousDays) =>
      previousDays.map((day) =>
        day.dayOfWeek === dayIndex
          ? { ...day, [field]: value }
          : day
      )
    );

    setSuccessMessage("");
    setErrorMessage("");
  };

  const handleSave = async () => {
    setSaving(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const response = await fetch("/api/doctor/availability", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ days }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur d'enregistrement.");
      }

      setSuccessMessage(
        "Vos disponibilités ont été enregistrées avec succès."
      );
    } catch (error) {
      console.error(error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible d'enregistrer vos disponibilités."
      );
    } finally {
      setSaving(false);
    }
  };

  const activeDays = days.filter((day) => day.isActive).length;

  return (
    <main className="min-h-screen bg-[#F6FAF7]">

      {/* Header */}
      <header className="border-b border-[#E5EEE8] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">

          <Link href="/doctor" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F766E] text-white">
              <HeartPulse size={25} />
            </div>

            <span className="text-2xl font-extrabold text-[#183B35]">
              Smart<span className="text-[#16A34A]">Med</span>
            </span>
          </Link>

          <Link
            href="/doctor"
            className="flex items-center gap-2 text-sm font-semibold text-[#668078] transition hover:text-[#0F766E]"
          >
            <ArrowLeft size={17} />
            Dashboard
          </Link>

        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-10">

        {/* Page title */}
        <div className="mb-8">

          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E3F5E9] text-[#0F766E]">
            <CalendarDays size={28} />
          </div>

          <h1 className="text-3xl font-extrabold text-[#183B35]">
            Mes disponibilités
          </h1>

          <p className="mt-2 max-w-2xl leading-7 text-[#82958E]">
            Organisez vos jours de travail, vos horaires de consultation
            et le nombre maximum de patients que vous pouvez recevoir.
          </p>

        </div>

        {/* Summary */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2">

          <div className="flex items-center gap-4 rounded-2xl border border-[#E5EEE8] bg-white p-5 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAF7EF] text-[#0F766E]">
              <CalendarDays size={23} />
            </div>

            <div>
              <p className="text-sm text-[#82958E]">
                Jours de travail
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#183B35]">
                {activeDays} / 7
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-[#E5EEE8] bg-white p-5 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Users size={23} />
            </div>

            <div>
              <p className="text-sm text-[#82958E]">
                Capacité quotidienne
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#183B35]">
                {days
                  .filter((day) => day.isActive)
                  .reduce(
                    (total, day) => total + day.maxPatientsPerDay,
                    0
                  )}{" "}
                <span className="text-sm font-medium text-[#82958E]">
                  patients / semaine
                </span>
              </p>
            </div>
          </div>

        </div>

        {/* Information */}
        <div className="mb-6 flex gap-3 rounded-2xl border border-[#D5EBDD] bg-[#EFF9F2] p-4">
          <Stethoscope className="mt-0.5 shrink-0 text-[#0F766E]" size={21} />
          <p className="text-sm leading-6 text-[#47735A]">
            Activez les jours où vous travaillez. Vous pouvez modifier
            vos horaires et votre capacité à tout moment.
          </p>
        </div>

        {/* Messages */}
        {successMessage && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
            <CheckCircle2 size={20} />
            {successMessage}
          </div>
        )}

        {errorMessage && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            <AlertCircle size={20} />
            {errorMessage}
          </div>
        )}

        {/* Schedule cards */}
        {loading ? (
          <div className="flex min-h-60 items-center justify-center gap-3 text-[#0F766E]">
            <Loader2 className="animate-spin" size={25} />
            Chargement des disponibilités...
          </div>
        ) : (
          <div className="space-y-4">

            {days.map((day) => (
              <section
                key={day.dayOfWeek}
                className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition ${
                  day.isActive
                    ? "border-[#B9DDC6]"
                    : "border-[#E5EEE8]"
                }`}
              >

                {/* Day header */}
                <div className="flex flex-wrap items-center justify-between gap-4 p-5">

                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                        day.isActive
                          ? "bg-[#EAF7EF] text-[#0F766E]"
                          : "bg-[#F3F6F3] text-[#9BAAA1]"
                      }`}
                    >
                      <CalendarDays size={22} />
                    </div>

                    <div>
                      <h3 className="font-bold text-[#183B35]">
                        {weekDays[day.dayOfWeek]}
                      </h3>

                      <p className="mt-1 text-xs text-[#91A39A]">
                        {day.isActive
                          ? "Jour de travail"
                          : "Jour de repos"}
                      </p>
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-center gap-3">
                    <span className={`text-sm font-semibold ${
                      day.isActive ? "text-[#0F766E]" : "text-[#91A39A]"
                    }`}>
                      {day.isActive ? "Activé" : "Désactivé"}
                    </span>

                    <input
                      type="checkbox"
                      checked={day.isActive}
                      onChange={(e) =>
                        updateDay(
                          day.dayOfWeek,
                          "isActive",
                          e.target.checked
                        )
                      }
                      className="h-5 w-5 cursor-pointer accent-[#0F766E]"
                    />
                  </label>

                </div>

                {/* Day settings */}
                {day.isActive && (
                  <div className="grid gap-5 border-t border-[#EDF2EE] bg-[#FBFDFC] p-5 sm:grid-cols-2 lg:grid-cols-4">

                    {/* Start time */}
                    <div>
                      <label className="mb-2 flex items-center gap-2 text-xs font-bold text-[#668078]">
                        <Clock size={15} />
                        Heure de début
                      </label>

                      <input
                        type="time"
                        value={day.startTime}
                        onChange={(e) =>
                          updateDay(
                            day.dayOfWeek,
                            "startTime",
                            e.target.value
                          )
                        }
                        className="w-full rounded-xl border border-[#DFEAE2] bg-white px-3 py-3 text-sm font-semibold text-[#183B35] outline-none focus:border-[#0F766E]"
                      />
                    </div>

                    {/* End time */}
                    <div>
                      <label className="mb-2 flex items-center gap-2 text-xs font-bold text-[#668078]">
                        <Clock size={15} />
                        Heure de fin
                      </label>

                      <input
                        type="time"
                        value={day.endTime}
                        onChange={(e) =>
                          updateDay(
                            day.dayOfWeek,
                            "endTime",
                            e.target.value
                          )
                        }
                        className="w-full rounded-xl border border-[#DFEAE2] bg-white px-3 py-3 text-sm font-semibold text-[#183B35] outline-none focus:border-[#0F766E]"
                      />
                    </div>

                    {/* Slot duration */}
                    <div>
                      <label className="mb-2 flex items-center gap-2 text-xs font-bold text-[#668078]">
                        <Stethoscope size={15} />
                        Durée consultation
                      </label>

                      <select
                        value={day.slotDuration}
                        onChange={(e) =>
                          updateDay(
                            day.dayOfWeek,
                            "slotDuration",
                            Number(e.target.value)
                          )
                        }
                        className="w-full rounded-xl border border-[#DFEAE2] bg-white px-3 py-3 text-sm font-semibold text-[#183B35] outline-none focus:border-[#0F766E]"
                      >
                        <option value={15}>15 minutes</option>
                        <option value={30}>30 minutes</option>
                        <option value={45}>45 minutes</option>
                        <option value={60}>60 minutes</option>
                      </select>
                    </div>

                    {/* Maximum patients */}
                    <div>
                      <label className="mb-2 flex items-center gap-2 text-xs font-bold text-[#668078]">
                        <Users size={15} />
                        Maximum patients
                      </label>

                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={day.maxPatientsPerDay}
                        onChange={(e) =>
                          updateDay(
                            day.dayOfWeek,
                            "maxPatientsPerDay",
                            Number(e.target.value)
                          )
                        }
                        className="w-full rounded-xl border border-[#DFEAE2] bg-white px-3 py-3 text-sm font-semibold text-[#183B35] outline-none focus:border-[#0F766E]"
                      />
                    </div>

                  </div>
                )}

              </section>
            ))}

          </div>
        )}

        {/* Save */}
        {!loading && (
          <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#E5EEE8] bg-white p-5 shadow-sm sm:flex-row">

            <p className="text-sm text-[#82958E]">
              <span className="font-bold text-[#183B35]">
                {activeDays} jours activés.
              </span>{" "}
              N'oubliez pas d'enregistrer vos modifications.
            </p>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-7 py-3.5 font-bold text-white transition hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {saving ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Enregistrement...
                </>
              ) : (
                <>
                  <Save size={19} />
                  Enregistrer les disponibilités
                </>
              )}
            </button>

          </div>
        )}

      </div>
    </main>
  );
}
