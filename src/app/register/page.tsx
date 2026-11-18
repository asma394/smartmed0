
"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import {
  Stethoscope,
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  HeartPulse,
} from "lucide-react";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
const [isLoading, setIsLoading] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage("");
  };

const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  setMessage("");

  if (form.password.length < 8) {
    setMessage("Le mot de passe doit contenir au moins 8 caractères.");
    return;
  }

  if (form.password !== form.confirmPassword) {
    setMessage("Les mots de passe ne correspondent pas.");
    return;
  }

  if (!acceptedTerms) {
    setMessage("Veuillez accepter les conditions d'utilisation.");
    return;
  }

  try {
    setIsLoading(true);

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        password: form.password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      setMessage(data.message || "Une erreur est survenue.");
      return;
    }

    router.push("/login?registered=1");

  } catch (error) {
    console.error("Registration error:", error);
    setMessage("Impossible de contacter le serveur. Réessayez.");
  } finally {
    setIsLoading(false);
  }
};
  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10";

  return (
    <main className="min-h-screen bg-[#F7FBF8] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Logo */}
        <Link href="/" className="mb-8 inline-flex items-center gap-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F766E] text-white shadow-md">
            <Stethoscope size={23} />
          </div>
          <span className="text-2xl font-bold tracking-tight text-[#183B35]">
            Smart<span className="text-[#0F766E]">Med</span>
          </span>
        </Link>

        <div className="grid overflow-hidden rounded-3xl bg-white shadow-xl shadow-emerald-900/5 lg:grid-cols-2">

          {/* Left panel */}
          <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#0F766E] to-[#064E49] p-12 text-white lg:flex lg:flex-col lg:justify-between">
            <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
            <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full border border-white/10" />

            <div className="relative z-10">
              <div className="mb-12 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                <HeartPulse size={34} />
              </div>

              <h1 className="mb-6 text-4xl font-bold leading-tight">
                Prenez soin de votre santé avec SmartMed.
              </h1>

              <p className="max-w-md text-base leading-8 text-emerald-50/90">
                Créez votre compte patient et profitez d'une expérience
                simple pour rechercher des médecins et gérer vos rendez-vous.
              </p>
            </div>

            <div className="relative z-10 space-y-5">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <p className="font-semibold">Données protégées</p>
                  <p className="text-sm text-emerald-100/80">
                    Votre confidentialité est importante.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                  <CheckCircle2 size={22} />
                </div>
                <div>
                  <p className="font-semibold">Gestion simplifiée</p>
                  <p className="text-sm text-emerald-100/80">
                    Vos rendez-vous au même endroit.
                  </p>
                </div>
              </div>
            </div>

            <p className="relative z-10 text-xs text-emerald-100/70">
              © 2026 SmartMed. Tous droits réservés.
            </p>
          </div>

          {/* Registration form */}
          <div className="px-6 py-10 sm:px-10 lg:px-12 lg:py-12">
            <div className="mx-auto max-w-md">

              <div className="mb-8">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#0F766E]">
                  <UserRound size={14} />
                  Espace patient
                </div>

                <h2 className="text-3xl font-bold text-[#183B35]">
                  Créer un compte
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Rejoignez SmartMed et simplifiez votre parcours de santé.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">

                {/* Full name */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Nom et prénom
                  </label>
                  <div className="relative">
                    <UserRound className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      name="fullName"
                      value={form.fullName}
                      onChange={handleChange}
                      placeholder="Votre nom complet"
                      className={inputClass}
                      autoComplete="name"
                      required
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Adresse e-mail
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="exemple@email.com"
                      className={inputClass}
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Numéro de téléphone
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="Ex. : 20 123 456"
                      className={inputClass}
                      autoComplete="tel"
                      required
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Mot de passe
                  </label>
                  <div className="relative">
                    <LockKeyhole className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Minimum 8 caractères"
                      className={`${inputClass} pr-12`}
                      autoComplete="new-password"
                      minLength={8}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#0F766E]"
                      aria-label="Afficher ou masquer le mot de passe"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Confirm password */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Confirmer le mot de passe
                  </label>
                  <div className="relative">
                    <LockKeyhole className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      placeholder="Retapez votre mot de passe"
                      className={`${inputClass} pr-12`}
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#0F766E]"
                      aria-label="Afficher ou masquer la confirmation"
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Terms */}
                <label className="flex cursor-pointer items-start gap-3 pt-1 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#0F766E]"
                  />
                  <span>
                    J'accepte les{" "}
                    <Link href="/terms" className="font-semibold text-[#0F766E] hover:underline">
                      conditions d'utilisation
                    </Link>{" "}
                    et la politique de confidentialité.
                  </span>
                </label>

                {/* Feedback */}
                {message && (
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm leading-6 text-[#0F766E]">
                    {message}
                  </div>
                )}

                {/* Submit */}
               <button
  type="submit"
  disabled={isLoading}
  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] py-3.5 text-sm font-semibold text-white shadow-lg shadow-teal-900/15 transition hover:-translate-y-0.5 hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-60"
>
  {isLoading ? "Création en cours..." : "Créer mon compte"}
  {!isLoading && <ArrowRight size={18} />}
</button>
              </form>

              <div className="my-7 flex items-center gap-4">
                <div className="h-px flex-1 bg-gray-200" />
                <span className="text-xs text-gray-400">DÉJÀ INSCRIT ?</span>
                <div className="h-px flex-1 bg-gray-200" />
              </div>

              <p className="text-center text-sm text-gray-600">
                Vous avez déjà un compte ?{" "}
                <Link
                  href="/login"
                  className="font-bold text-[#0F766E] hover:underline"
                >
                  Se connecter
                </Link>
              </p>

              <Link
                href="/"
                className="mt-6 block text-center text-sm text-gray-400 transition hover:text-[#0F766E]"
              >
                ← Retour à l'accueil
              </Link>

            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
