
"use client";

import { useState } from "react";
import { signIn, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  HeartPulse,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  UserRound,
  Stethoscope,
} from "lucide-react";

export default function PatientLogin() {
  const router = useRouter();

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accountType, setAccountType] = useState<"patient" | "doctor">("patient");

  // UI states
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Login function
  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");

    try {
      setIsLoading(true);

      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (result?.error) {
        setErrorMessage("Email ou mot de passe incorrect.");
        return;
      }

      // Récupérer le rôle réel de l'utilisateur
      const sessionResponse = await fetch("/api/auth/session", {
        cache: "no-store",
      });

      if (!sessionResponse.ok) {
        await signOut({ redirect: false });
        setErrorMessage("Impossible de vérifier votre compte. Réessayez.");
        return;
      }

      const session = await sessionResponse.json();
      const actualRole = session?.user?.role;

      // Vérifier le rôle réel
      if (actualRole !== accountType) {
        await signOut({ redirect: false });

        if (actualRole === "doctor" && accountType === "patient") {
          setErrorMessage(
            "Ce compte est un compte médecin. Sélectionnez Médecin."
          );
        } else if (actualRole === "patient" && accountType === "doctor") {
          setErrorMessage(
            "Ce compte est un compte patient. Sélectionnez Patient."
          );
        } else {
          setErrorMessage(
            "Impossible de vérifier votre rôle. Contactez l'administration."
          );
        }

        return;
      }

      // Redirection selon le rôle
      router.push(actualRole === "doctor" ? "/doctor" : "/patient");
      router.refresh();

    } catch (error) {
      console.error("Login error:", error);
      setErrorMessage("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7FBF8]">

      {/* Header */}
      <header className="border-b border-[#E6F0E9] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0F766E] text-white">
              <HeartPulse size={25} />
            </div>

            <span className="text-2xl font-extrabold text-[#183B35]">
              Smart<span className="text-[#16A34A]">Med</span>
            </span>
          </Link>

          <Link
            href="/"
            className="text-sm font-semibold text-[#668078] transition hover:text-[#0F766E]"
          >
            Retour à l'accueil
          </Link>

        </div>
      </header>

      {/* Login content */}
      <section className="relative flex min-h-[calc(100vh-77px)] items-center justify-center overflow-hidden px-5 py-12">

        <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-[#DDF5E5] blur-3xl" />

        <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#DDF5E5] blur-3xl" />

        <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-[#E6F0E9] bg-white shadow-2xl shadow-[#164D3510] lg:grid-cols-2">

          {/* Left side */}
          <div className="relative hidden flex-col justify-between overflow-hidden bg-[#0F766E] p-12 text-white lg:flex">

            <div className="absolute -right-24 -top-20 h-72 w-72 rounded-full border-[45px] border-white/10" />

            <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full border-[55px] border-white/10" />

            <div className="relative">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
                <HeartPulse size={38} />
              </div>

              <h1 className="mt-10 text-4xl font-extrabold leading-tight">
                Bienvenue dans votre espace santé.
              </h1>

              <p className="mt-5 max-w-sm leading-8 text-teal-50">
                Prenez le contrôle de votre parcours médical.
                Retrouvez vos rendez-vous et accédez facilement
                aux professionnels de santé.
              </p>
            </div>

            <div className="relative mt-12 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm">

              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-white/15 p-3">
                  <ShieldCheck size={25} />
                </div>

                <div>
                  <p className="font-bold">
                    Votre espace personnel
                  </p>

                  <p className="mt-1 text-sm text-teal-50">
                    Une expérience simple et sécurisée.
                  </p>
                </div>

              </div>
            </div>
          </div>

          {/* Right side */}
          <div className="p-7 sm:p-12 lg:p-14">

            {/* Mobile logo */}
            <div className="mb-8 flex items-center gap-2 lg:hidden">

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8F8EE] text-[#0F766E]">
                {accountType === "patient" ? (
                  <UserRound size={23} />
                ) : (
                  <Stethoscope size={23} />
                )}
              </div>

              <span className="text-sm font-bold text-[#16805C]">
                {accountType === "patient"
                  ? "Espace Patient"
                  : "Espace Médecin"}
              </span>

            </div>

            {/* Title */}
            <div className="mb-9">

              <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#16A34A]">
                {accountType === "patient"
                  ? "Espace Patient"
                  : "Espace Médecin"}
              </p>

              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#183B35] sm:text-4xl">
                Bon retour !
              </h2>

              <p className="mt-3 leading-7 text-[#82958E]">
                {accountType === "patient"
                  ? "Connectez-vous à votre compte pour gérer vos rendez-vous."
                  : "Connectez-vous à votre espace professionnel pour gérer vos consultations."}
              </p>

            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-5">

              {/* Account Type */}
              <div>
                <label className="mb-3 block text-sm font-semibold text-[#36584D]">
                  Se connecter en tant que
                </label>

                <div className="grid grid-cols-2 gap-3">

                  <button
                    type="button"
                    onClick={() => {
                      setAccountType("patient");
                      setErrorMessage("");
                    }}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-4 text-sm font-bold transition ${
                      accountType === "patient"
                        ? "border-[#0F766E] bg-[#E8F7F0] text-[#0F766E] ring-2 ring-[#0F766E]/10"
                        : "border-[#DFEAE2] bg-white text-[#668078] hover:border-[#0F766E]"
                    }`}
                  >
                    <UserRound size={19} />
                    Patient
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAccountType("doctor");
                      setErrorMessage("");
                    }}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-4 text-sm font-bold transition ${
                      accountType === "doctor"
                        ? "border-[#0F766E] bg-[#E8F7F0] text-[#0F766E] ring-2 ring-[#0F766E]/10"
                        : "border-[#DFEAE2] bg-white text-[#668078] hover:border-[#0F766E]"
                    }`}
                  >
                    <Stethoscope size={19} />
                    Médecin
                  </button>

                </div>
              </div>

              {/* Email */}
              <div>

                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-[#36584D]"
                >
                  Adresse e-mail
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-[#DFEAE2] bg-[#FAFCFA] px-4 transition focus-within:border-[#16A34A] focus-within:ring-4 focus-within:ring-[#16A34A]/10">

                  <Mail
                    size={19}
                    className="shrink-0 text-[#16A34A]"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="exemple@email.com"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrorMessage("");
                    }}
                    required
                    className="w-full bg-transparent py-4 text-sm text-[#183B35] outline-none placeholder:text-[#A3B5AC]"
                  />

                </div>
              </div>

              {/* Password */}
              <div>

                <div className="mb-2 flex items-center justify-between">

                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-[#36584D]"
                  >
                    Mot de passe
                  </label>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-[#16805C] hover:underline"
                  >
                    Mot de passe oublié ?
                  </Link>

                </div>

                <div className="flex items-center gap-3 rounded-xl border border-[#DFEAE2] bg-[#FAFCFA] px-4 transition focus-within:border-[#16A34A] focus-within:ring-4 focus-within:ring-[#16A34A]/10">

                  <LockKeyhole
                    size={19}
                    className="shrink-0 text-[#16A34A]"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Entrez votre mot de passe"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMessage("");
                    }}
                    required
                    className="w-full bg-transparent py-4 text-sm text-[#183B35] outline-none placeholder:text-[#A3B5AC]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[#82958E] transition hover:text-[#0F766E]"
                    aria-label={
                      showPassword
                        ? "Masquer le mot de passe"
                        : "Afficher le mot de passe"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>

                </div>
              </div>

              {/* Remember me */}
              <label className="flex cursor-pointer items-center gap-2 text-sm text-[#668078]">

                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 accent-[#0F766E]"
                />

                Se souvenir de moi

              </label>

              {/* Error message */}
              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600"
                >
                  {errorMessage}
                </div>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] py-4 font-bold text-white transition hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading
                  ? "Connexion en cours..."
                  : "Se connecter"}

                {!isLoading && <ArrowRight size={19} />}
              </button>

            </form>

            {/* Patient registration */}
            {accountType === "patient" ? (
              <>
                <div className="my-7 flex items-center gap-4">

                  <div className="h-px flex-1 bg-[#E8F0EA]" />

                  <span className="text-xs font-medium text-[#A0B0A8]">
                    Nouveau sur SmartMed ?
                  </span>

                  <div className="h-px flex-1 bg-[#E8F0EA]" />

                </div>

                <Link
                  href="/register"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#B9DDC6] bg-[#F0FDF4] py-4 font-bold text-[#16805C] transition hover:bg-[#E3F7EA]"
                >
                  Créer un compte patient
                  <ArrowRight size={18} />
                </Link>
              </>
            ) : (
              <div className="mt-7 rounded-xl border border-[#DFEAE2] bg-[#F7FBF8] p-4 text-center text-sm leading-6 text-[#668078]">
                Les comptes médecins sont créés par l'administration de SmartMed.
                Utilisez les identifiants qui vous ont été fournis.
              </div>
            )}

            {/* Security */}
            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-[#A0B0A8]">

              <ShieldCheck
                size={15}
                className="text-[#16A34A]"
              />

              Votre confidentialité est importante pour nous.

            </div>

          </div>
        </div>
      </section>
    </main>
  );
}
