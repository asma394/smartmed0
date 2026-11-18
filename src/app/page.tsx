
import {
  HeartPulse,
  Search,
  MapPin,
  CalendarDays,
  Stethoscope,
  Brain,
  Baby,
  Eye,
  Bone,
  ArrowRight,
  ShieldCheck,
  Clock3,
  UserRound,
  Menu,
  Star,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
const specialties = [
  { name: "Cardiologie", icon: HeartPulse, count: "120+ médecins" },
  { name: "Dermatologie", icon: Stethoscope, count: "85+ médecins" },
  { name: "Neurologie", icon: Brain, count: "60+ médecins" },
  { name: "Pédiatrie", icon: Baby, count: "95+ médecins" },
  { name: "Ophtalmologie", icon: Eye, count: "70+ médecins" },
  { name: "Orthopédie", icon: Bone, count: "55+ médecins" },
];

const advantages = [
  {
    icon: Search,
    title: "Recherche simplifiée",
    description:
      "Trouvez rapidement un médecin selon votre spécialité et votre région.",
  },
  {
    icon: CalendarDays,
    title: "Réservation facile",
    description:
      "Choisissez le créneau qui vous convient et réservez en quelques clics.",
  },
  {
    icon: ShieldCheck,
    title: "Médecins vérifiés",
    description:
      "Consultez des profils de médecins vérifiés par notre équipe.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#F7FBF8] text-[#183B35]">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-[#E6F0E9] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="#" className="flex items-center gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0F766E] text-white">
              <HeartPulse size={25} />
            </div>
            <span className="text-2xl font-extrabold tracking-tight">
              Smart<span className="text-[#16A34A]">Med</span>
            </span>
          </a>

          <nav className="hidden items-center gap-8 text-sm font-medium text-[#56716A] md:flex">
            <a href="#" className="text-[#0F766E]">Accueil</a>
            <a href="#specialites" className="transition hover:text-[#0F766E]">
              Spécialités
            </a>
            <a href="#avantages" className="transition hover:text-[#0F766E]">
              Nos avantages
            </a>
            <a href="#apropos" className="transition hover:text-[#0F766E]">
              À propos
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
  href="/login"
  className="rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#115E59]"
>
  Se connecter
</Link>
            <Link href="/register">
  Créer un compte
</Link>
          </div>

          <button className="rounded-xl p-2 text-[#0F766E] md:hidden" aria-label="Menu">
            <Menu size={25} />
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-40 -top-32 h-96 w-96 rounded-full bg-[#DDF5E5] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-[#E6F5EF] blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#CDEBDD] bg-white px-4 py-2 text-sm font-semibold text-[#16805C] shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
              Votre santé mérite le meilleur
            </div>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
              Prenez soin de votre santé,
              <span className="text-[#16A34A]"> simplement.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-[#668078] sm:text-lg">
              Trouvez le bon médecin, découvrez les spécialités médicales
              et prenez rendez-vous facilement, où que vous soyez.
            </p>

            {/* Search card */}
            <div className="mt-9 rounded-3xl border border-[#E4EEE7] bg-white p-4 shadow-xl shadow-[#174E3510] sm:p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-2xl bg-[#F7FBF8] px-4 py-3">
                  <Stethoscope className="shrink-0 text-[#16A34A]" size={21} />
                  <div className="min-w-0 flex-1">
                    <label className="block text-xs font-semibold text-[#82958E]">
                      Spécialité
                    </label>
                    <select className="w-full bg-transparent text-sm font-semibold text-[#254A3F] outline-none">
                      <option>Toutes les spécialités</option>
                      <option>Cardiologie</option>
                      <option>Dermatologie</option>
                      <option>Pédiatrie</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl bg-[#F7FBF8] px-4 py-3">
                  <MapPin className="shrink-0 text-[#16A34A]" size={21} />
                  <div className="min-w-0 flex-1">
                    <label className="block text-xs font-semibold text-[#82958E]">
                      Région
                    </label>
                    <select className="w-full bg-transparent text-sm font-semibold text-[#254A3F] outline-none">
                      <option>Toute la Tunisie</option>
                      <option>Tunis</option>
                      <option>Le Kef</option>
                      <option>Sousse</option>
                      <option>Sfax</option>
                    </select>
                  </div>
                </div>
              </div>

              <a
                href="#specialites"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0F766E] py-4 font-bold text-white transition hover:bg-[#115E59]"
              >
                <Search size={19} />
                Trouver un médecin
              </a>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#668078]">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-[#16A34A]" />
                Simple et rapide
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-[#16A34A]" />
                Profils vérifiés
              </span>
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -right-5 top-12 h-72 w-72 rounded-full bg-[#DDF5E5]" />
            <div className="absolute -bottom-6 -left-5 h-40 w-40 rounded-full bg-[#C8EBDD]" />

            <div className="relative rounded-[2.5rem] border border-white bg-gradient-to-br from-[#DFF5E8] to-[#B9E6D0] p-5 shadow-2xl shadow-[#164D351A] sm:p-8">
              <div className="flex min-h-[360px] flex-col items-center justify-center rounded-[2rem] border border-white/70 bg-white/50 p-7 text-center backdrop-blur-sm">
                <div className="mb-6 flex h-32 w-32 items-center justify-center rounded-full bg-white shadow-xl shadow-[#164D3515]">
                  <HeartPulse size={76} strokeWidth={1.4} className="text-[#0F766E]" />
                </div>
                <div className="text-2xl font-extrabold text-[#145C4D]">
                  Votre santé,
                  <br /> en toute confiance.
                </div>
                <p className="mt-3 max-w-xs text-sm leading-6 text-[#52776B]">
                  Un accès plus simple aux professionnels de santé.
                </p>
                <div className="mt-7 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#16805C] shadow-sm">
                  <ShieldCheck size={17} />
                  La santé en toute simplicité
                </div>
              </div>
            </div>

            <div className="absolute -left-5 top-10 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-xl sm:-left-10">
              <div className="rounded-xl bg-[#E8F8EE] p-3 text-[#16A34A]">
                <CalendarDays size={22} />
              </div>
              <div>
                <p className="text-xs text-[#82958E]">Rendez-vous</p>
                <p className="text-sm font-bold text-[#183B35]">En quelques clics</p>
              </div>
            </div>

            <div className="absolute -right-3 bottom-10 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-xl sm:-right-8">
              <div className="rounded-xl bg-[#E8F8EE] p-3 text-[#16A34A]">
                <UserRound size={22} />
              </div>
              <div>
                <p className="text-xs text-[#82958E]">Espace santé</p>
                <p className="text-sm font-bold text-[#183B35]">Simple et sécurisé</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specialties */}
      <section id="specialites" className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#16A34A]">
                Nos spécialités
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Trouvez le spécialiste qu'il vous faut
              </h2>
              <p className="mt-3 max-w-xl leading-7 text-[#71867E]">
                Découvrez différentes spécialités médicales et trouvez
                le professionnel adapté à vos besoins.
              </p>
            </div>
            <a href="#avantages" className="inline-flex items-center gap-2 text-sm font-bold text-[#0F766E]">
              En savoir plus <ArrowRight size={17} />
            </a>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {specialties.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.name}
                  className="group rounded-3xl border border-[#E8F0EA] bg-[#FAFCFA] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#B8E4CA] hover:bg-[#F0FDF4] hover:shadow-xl hover:shadow-[#164D350D]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5F6EB] text-[#16805C] transition group-hover:bg-[#0F766E] group-hover:text-white">
                      <Icon size={27} />
                    </div>
                    <ArrowRight size={20} className="text-[#A8BDB2] transition group-hover:translate-x-1 group-hover:text-[#0F766E]" />
                  </div>
                  <h3 className="mt-6 text-lg font-bold">{item.name}</h3>
                  <p className="mt-2 text-sm text-[#82958E]">{item.count}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Advantages */}
      <section id="avantages" className="py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#16A34A]">
              Pourquoi SmartMed ?
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Une meilleure expérience de santé
            </h2>
            <p className="mt-4 leading-7 text-[#71867E]">
              Nous simplifions votre parcours de soins grâce à une plateforme
              pensée pour les patients et les professionnels de santé.
            </p>
          </div>

          <div className="mt-12 grid gap-7 md:grid-cols-3">
            {advantages.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-[#E8F0EA]">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F8EE] text-[#16805C]">
                    <Icon size={27} />
                  </div>
                  <h3 className="mt-6 text-xl font-bold">{item.title}</h3>
                  <p className="mt-3 leading-7 text-[#71867E]">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="apropos" className="px-5 pb-20 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 rounded-[2rem] bg-[#0F766E] px-8 py-12 text-center text-white sm:px-14 lg:flex-row lg:text-left">
          <div>
            <h2 className="text-3xl font-extrabold">
              Prenez votre santé en main.
            </h2>
            <p className="mt-3 max-w-xl leading-7 text-teal-50">
              Commencez votre expérience SmartMed et simplifiez
              votre recherche de professionnels de santé.
            </p>
          </div>
          <a
            href="#specialites"
            className="inline-flex shrink-0 items-center gap-3 rounded-xl bg-white px-6 py-4 font-bold text-[#0F766E] transition hover:bg-[#E8F8EE]"
          >
            Découvrir SmartMed <ArrowRight size={19} />
          </a>
        </div>
      </section>

      {/* Footer */}

<footer className="border-t border-[#E3EEE6] bg-white">
  <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 py-8 text-center sm:flex-row sm:text-left lg:px-8">

    <div className="flex items-center gap-2">
      <HeartPulse size={22} className="text-[#0F766E]" />
      <span className="font-extrabold">
        Smart<span className="text-[#16A34A]">Med</span>
      </span>
    </div>

    <p className="text-sm text-[#82958E]">
      © 2026 SmartMed. Tous droits réservés.
    </p>

    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2 text-sm text-[#668078]">
        <Clock3 size={16} className="text-[#16A34A]" />
        Votre santé, notre priorité.
      </div>

      <Link
        href="/admin/login"
        className="text-[11px] text-gray-400 transition hover:text-[#0F766E]"
      >
        Administration
      </Link>
    </div>

  </div>
</footer>

    </main>
  );
}
