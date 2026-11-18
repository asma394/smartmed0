
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  HeartPulse,
  Search,
  MapPin,
  Stethoscope,
  UserRound,
  Banknote,
  ArrowLeft,
  Loader2,
  AlertCircle,
  SlidersHorizontal,
} from "lucide-react";

type Doctor = {
  id: string;
  fullName: string;
  specialty: string;
  city: string;
  address: string;
  description?: string;
  consultationPrice?: number;
};

const specialtyOptions = [
  "Cardiologie",
  "Dermatologie",
  "Neurologie",
  "Pédiatrie",
  "Ophtalmologie",
  "Orthopédie",
  "Gynécologie",
  "Médecine générale",
];

export default function FindDoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialty, setSpecialty] = useState("");
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDoctors = async (selectedSpecialty = "", selectedCity = "") => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();

      if (selectedSpecialty) {
        params.set("specialty", selectedSpecialty);
      }

      if (selectedCity.trim()) {
        params.set("city", selectedCity.trim());
      }

      const response = await fetch(`/api/doctors?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Impossible de charger les médecins.");
      }

      setDoctors(data.doctors || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue."
      );
    } finally {
      setLoading(false);
    }
  };

useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const initialSpecialty = params.get("specialty") || "";

  setSpecialty(initialSpecialty);
  loadDoctors(initialSpecialty, "");
}, []);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    loadDoctors(specialty, city);
  };

  const resetSearch = () => {
    setSpecialty("");
    setCity("");
    loadDoctors("", "");
  };

  return (
    <main className="min-h-screen bg-[#F7FBF8]">
      <header className="border-b border-[#E3EEE6] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Link href="/patient" className="flex items-center gap-2">
            <HeartPulse size={27} className="text-[#0F766E]" />
            <span className="text-xl font-extrabold text-[#183B35]">
              Smart<span className="text-[#16A34A]">Med</span>
            </span>
          </Link>

          <Link
            href="/patient"
            className="flex items-center gap-2 text-sm font-medium text-[#668078] hover:text-[#0F766E]"
          >
            <ArrowLeft size={17} />
            Espace Patient
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:py-14">
        <div className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-[#16A34A]">
            <Stethoscope size={14} />
            Trouvez votre spécialiste
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-[#183B35] sm:text-4xl">
            Trouver un médecin
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#82958E]">
            Découvrez les médecins disponibles et trouvez le spécialiste
            qui correspond à vos besoins.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="mb-9 grid gap-4 rounded-2xl border border-[#E3EEE6] bg-white p-5 shadow-sm md:grid-cols-[1fr_1fr_auto]"
        >
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#35574D]">
              Spécialité médicale
            </label>
            <select
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="w-full rounded-xl border border-[#DDE9E0] bg-white px-4 py-3 text-sm text-[#183B35] outline-none focus:border-[#16A34A]"
            >
              <option value="">Toutes les spécialités</option>
              {specialtyOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#35574D]">
              Ville
            </label>
            <div className="relative">
              <MapPin
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AADA3]"
              />
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Ex : Tunis, Le Kef, Sousse..."
                className="w-full rounded-xl border border-[#DDE9E0] py-3 pl-11 pr-4 text-sm text-[#183B35] outline-none placeholder:text-[#A0B1A8] focus:border-[#16A34A]"
              />
            </div>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#115E59] disabled:opacity-60 md:w-auto"
            >
              <Search size={17} />
              Rechercher
            </button>
          </div>
        </form>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#183B35]">
              Médecins disponibles
            </h2>
            {!loading && (
              <p className="mt-1 text-sm text-[#82958E]">
                {doctors.length} médecin(s) trouvé(s)
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={resetSearch}
            className="flex items-center gap-2 text-sm font-medium text-[#0F766E] hover:underline"
          >
            <SlidersHorizontal size={16} />
            Réinitialiser
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-[#82958E]">
            <Loader2 size={30} className="animate-spin text-[#16A34A]" />
            <p className="text-sm">Chargement des médecins...</p>
          </div>
        ) : error ? (
          <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-5 text-sm text-red-600">
            <AlertCircle size={20} />
            {error}
          </div>
        ) : doctors.length === 0 ? (
          <div className="rounded-2xl border border-[#E3EEE6] bg-white px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-[#16A34A]">
              <Stethoscope size={30} />
            </div>
            <h3 className="text-lg font-bold text-[#183B35]">
              Aucun médecin trouvé
            </h3>
            <p className="mt-2 text-sm text-[#82958E]">
              Essayez de modifier votre spécialité ou votre ville.
            </p>
            <button
              onClick={resetSearch}
              className="mt-5 text-sm font-semibold text-[#0F766E] hover:underline"
            >
              Afficher tous les médecins
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {doctors.map((doctor) => (
              <article
                key={doctor.id}
                className="group rounded-2xl border border-[#E3EEE6] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-green-50 text-[#0F766E]">
                    <UserRound size={27} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-bold text-[#183B35]">
                      {doctor.fullName || "Médecin"}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[#16A34A]">
                      {doctor.specialty || "Spécialité non renseignée"}
                    </p>
                  </div>
                </div>

                {doctor.description && (
                  <p className="mt-5 line-clamp-2 text-sm leading-6 text-[#82958E]">
                    {doctor.description}
                  </p>
                )}

                <div className="mt-5 space-y-3 border-t border-[#EDF2EE] pt-4">
                  <div className="flex items-start gap-2 text-sm text-[#668078]">
                    <MapPin size={17} className="mt-0.5 shrink-0 text-[#16A34A]" />
                    <span>
                      {doctor.address}, {doctor.city}
                    </span>
                  </div>

                  {doctor.consultationPrice != null && (
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#35574D]">
                      <Banknote size={17} className="text-[#16A34A]" />
                      {doctor.consultationPrice} TND
                    </div>
                  )}
                </div>

                <div className="mt-6 rounded-xl bg-[#F0FDF4] px-4 py-3 text-center text-sm font-semibold text-[#0F766E]">
                  <Link
  href={`/patient/doctors/${doctor.id}`}
  className="mt-6 block rounded-xl bg-[#F0FDF4] px-4 py-3 text-center text-sm font-semibold text-[#0F766E] transition-all hover:bg-[#DCFCE7] hover:shadow-sm"
>
  Voir le profil
  <span className="ml-2 text-[#16A34A]">→</span>
</Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
