
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  HeartPulse,
  ArrowLeft,
  UserRound,
  Mail,
  LockKeyhole,
  Phone,
  Stethoscope,
  MapPin,
  FileText,
  Banknote,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

type Specialty = {
  _id: string;
  name: string;
};

export default function AddDoctorForm() {
  const router = useRouter();

  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [loadingSpecialties, setLoadingSpecialties] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    specialty: "",
    description: "",
    address: "",
    city: "",
    consultationPrice: "",
  });

  useEffect(() => {
    const loadSpecialties = async () => {
      try {
        const response = await fetch("/api/admin/doctors");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Erreur de chargement.");
        }

        setSpecialties(data.specialties || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de charger les spécialités."
        );
      } finally {
        setLoadingSpecialties(false);
      }
    };

    loadSpecialties();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/admin/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Une erreur est survenue.");
      }

      setSuccess("Médecin ajouté avec succès !");

      setTimeout(() => {
        router.push("/admin/dashboard");
        router.refresh();
      }, 1200);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Erreur lors de l'ajout du médecin."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#DDE9E0] bg-white px-4 py-3 text-sm text-[#183B35] outline-none transition placeholder:text-[#A0B1A8] focus:border-[#16A34A] focus:ring-4 focus:ring-green-50";

  return (
    <main className="min-h-screen bg-[#F7FBF8]">
      <header className="border-b border-[#E3EEE6] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <HeartPulse size={27} className="text-[#0F766E]" />
            <span className="text-xl font-extrabold text-[#183B35]">
              Smart<span className="text-[#16A34A]">Med</span>
            </span>
          </Link>

          <Link
            href="/admin/dashboard"
            className="flex items-center gap-2 text-sm font-medium text-[#668078] transition hover:text-[#0F766E]"
          >
            <ArrowLeft size={17} />
            Retour au dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-5 py-10 sm:py-14">
        <div className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-[#16A34A]">
            <Stethoscope size={14} />
            Administration
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-[#183B35]">
            Ajouter un médecin
          </h1>

          <p className="mt-2 text-sm text-[#82958E]">
            Créez un compte médecin et renseignez ses informations
            professionnelles.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-8 rounded-3xl border border-[#E3EEE6] bg-white p-6 shadow-sm sm:p-9"
        >
          <div>
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-2.5 text-[#16A34A]">
                <UserRound size={20} />
              </div>
              <div>
                <h2 className="font-bold text-[#183B35]">
                  Informations personnelles
                </h2>
                <p className="text-xs text-[#82958E]">
                  Informations de connexion du médecin
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#35574D]">
                  Nom complet *
                </label>
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                  placeholder="Dr. Nom Prénom"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#35574D]">
                  Adresse email *
                </label>
                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AADA3]"
                  />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    placeholder="medecin@email.com"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#35574D]">
                  Mot de passe temporaire *
                </label>
                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AADA3]"
                  />
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    placeholder="Minimum 8 caractères"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#35574D]">
                  Téléphone
                </label>
                <div className="relative">
                  <Phone
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AADA3]"
                  />
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+216 XX XXX XXX"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-[#EDF2EE] pt-7">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-2.5 text-[#16A34A]">
                <Stethoscope size={20} />
              </div>
              <div>
                <h2 className="font-bold text-[#183B35]">
                  Informations professionnelles
                </h2>
                <p className="text-xs text-[#82958E]">
                  Spécialité et lieu d'exercice
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#35574D]">
                  Spécialité *
                </label>
                <select
                  name="specialty"
                  value={form.specialty}
                  onChange={handleChange}
                  required
                  disabled={loadingSpecialties || specialties.length === 0}
                  className={inputClass}
                >
                  <option value="">
                    {loadingSpecialties
                      ? "Chargement..."
                      : specialties.length === 0
                        ? "Aucune spécialité disponible"
                        : "Sélectionner une spécialité"}
                  </option>
                  {specialties.map((specialty) => (
                    <option key={specialty._id} value={specialty._id}>
                      {specialty.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#35574D]">
                  Ville *
                </label>
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  required
                  placeholder="Ex : Tunis, Le Kef..."
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-[#35574D]">
                  Adresse du cabinet *
                </label>
                <div className="relative">
                  <MapPin
                    size={17}
                    className="absolute left-4 top-4 text-[#9AADA3]"
                  />
                  <input
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    required
                    placeholder="Adresse complète du cabinet"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-[#35574D]">
                  Description / Présentation
                </label>
                <div className="relative">
                  <FileText
                    size={17}
                    className="absolute left-4 top-4 text-[#9AADA3]"
                  />
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Présentez le médecin, son expérience et ses qualifications..."
                    className={`${inputClass} resize-none pl-11`}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#35574D]">
                  Prix de consultation (TND)
                </label>
                <div className="relative">
                  <Banknote
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AADA3]"
                  />
                  <input
                    type="number"
                    name="consultationPrice"
                    value={form.consultationPrice}
                    onChange={handleChange}
                    min="0"
                    step="0.001"
                    placeholder="Ex : 50"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-3 rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
              <CheckCircle2 size={19} />
              {success}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-[#EDF2EE] pt-6 sm:flex-row sm:justify-end">
            <Link
              href="/admin/dashboard"
              className="rounded-xl border border-[#DDE9E0] px-6 py-3 text-center text-sm font-semibold text-[#668078] transition hover:bg-[#F7FBF8]"
            >
              Annuler
            </Link>

            <button
              type="submit"
              disabled={submitting || loadingSpecialties || specialties.length === 0}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Enregistrement...
                </>
              ) : (
                <>
                  <Stethoscope size={18} />
                  Ajouter le médecin
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
