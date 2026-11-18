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
  ArrowLeft,
} from "lucide-react";

export default function AdminLogin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");
    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (!result || result.error) {
        setErrorMessage("Email ou mot de passe incorrect.");
        return;
      }

      // Vérifier que le compte connecté possède le rôle admin.
      const response = await fetch("/api/auth/session");
      const session = await response.json();

      if (session?.user?.role !== "admin") {
        await signOut({ redirect: false });
        setErrorMessage(
          "Accès refusé. Cette page est réservée aux administrateurs."
        );
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setErrorMessage("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7FBF8]">
      <div className="grid min-h-screen lg:grid-cols-2">

        {/* Left section */}
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#0F766E] to-[#064E48] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
          <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full border border-white/10" />

          <Link href="/" className="relative z-10 flex items-center gap-2">
            <HeartPulse size={30} />
            <span className="text-2xl font-extrabold">
              Smart<span className="text-[#86EFAC]">Med</span>
            </span>
          </Link>

          <div className="relative z-10 max-w-lg">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
              <ShieldCheck size={34} />
            </div>

            <h1 className="text-4xl font-extrabold leading-tight">
              Espace Administration
            </h1>

            <p className="mt-5 text-lg leading-8 text-white/75">
              Gérez votre plateforme SmartMed, les médecins,
              les patients et les activités en toute sécurité.
            </p>

            <div className="mt-10 space-y-4 text-sm text-white/80">
              <div className="flex items-center gap-3">
                <ShieldCheck size={19} className="text-[#86EFAC]" />
                Gestion sécurisée des comptes
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck size={19} className="text-[#86EFAC]" />
                Suivi des statistiques
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck size={19} className="text-[#86EFAC]" />
                Administration des médecins
              </div>
            </div>
          </div>

          <p className="relative z-10 text-sm text-white/50">
            © 2026 SmartMed. Tous droits réservés.
          </p>
        </section>

        {/* Right section */}
        <section className="flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-md">

            <Link
              href="/"
              className="mb-12 inline-flex items-center gap-2 text-sm text-[#668078] transition hover:text-[#0F766E]"
            >
              <ArrowLeft size={17} />
              Retour à l'accueil
            </Link>

            <div className="mb-8 lg:hidden">
              <div className="flex items-center gap-2">
                <HeartPulse size={28} className="text-[#0F766E]" />
                <span className="text-2xl font-extrabold text-[#183B35]">
                  Smart<span className="text-[#16A34A]">Med</span>
                </span>
              </div>
            </div>

            <div className="mb-8">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E7F5ED]">
                <ShieldCheck size={27} className="text-[#0F766E]" />
              </div>

              <p className="mb-2 text-sm font-semibold text-[#16A34A]">
                ADMINISTRATION
              </p>

              <h2 className="text-3xl font-extrabold text-[#183B35]">
                Connexion Admin
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#82958E]">
                Connectez-vous avec vos identifiants administrateur
                pour accéder à votre espace de gestion.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#294C43]">
                  Adresse e-mail
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#91A69E]"
                  />

                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@smartmed.tn"
                    className="w-full rounded-xl border border-[#DCEAE1] bg-white py-3.5 pl-12 pr-4 text-sm text-[#183B35] outline-none transition placeholder:text-[#B0BDB7] focus:border-[#0F766E] focus:ring-4 focus:ring-[#0F766E]/10"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#294C43]">
                  Mot de passe
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#91A69E]"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Votre mot de passe"
                    className="w-full rounded-xl border border-[#DCEAE1] bg-white py-3.5 pl-12 pr-12 text-sm text-[#183B35] outline-none transition placeholder:text-[#B0BDB7] focus:border-[#0F766E] focus:ring-4 focus:ring-[#0F766E]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#91A69E] hover:text-[#0F766E]"
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {errorMessage && (
                <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {errorMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] py-3.5 font-semibold text-white shadow-lg shadow-[#0F766E]/15 transition hover:bg-[#0B625B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Connexion..." : "Accéder à l'administration"}
                {!isLoading && <ArrowRight size={19} />}
              </button>
            </form>

            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-[#91A69E]">
              <ShieldCheck size={15} />
              Accès réservé au personnel autorisé
            </div>

          </div>
        </section>
      </div>
    </main>
  );
}