
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  HeartPulse,
  Send,
  Bot,
  User,
  ArrowLeft,
  Stethoscope,
} from "lucide-react";

type Message = {
  role: "bot" | "user";
  text: string;
  specialty?: {
    name: string;
  };
};

export default function MedicalAssistantPage() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "bot",
      text: "Bonjour ! Je suis votre assistant médical SmartMed. Décrivez vos symptômes et je vous aiderai à trouver une spécialité médicale adaptée.",
    },
  ]);

  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    // Ajouter le message du patient
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: userMessage,
      },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/chatbot/recommend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ symptoms: userMessage }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Une erreur est survenue.");
      }

      // Ajouter la réponse du chatbot
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: data.message,
          specialty: data.specialty,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text:
            error instanceof Error
              ? error.message
              : "Impossible de traiter votre demande.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6FAF7]">
      <header className="border-b border-[#E5EEE8] bg-white px-5 py-4">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Link
            href="/patient"
            className="flex items-center gap-2 text-[#0F766E]"
          >
            <ArrowLeft size={19} />
            <span className="text-sm font-semibold">Retour</span>
          </Link>

          <div className="flex items-center gap-2">
            <HeartPulse size={24} className="text-[#0F766E]" />
            <span className="text-xl font-extrabold text-[#183B35]">
              Smart<span className="text-[#16A34A]">Med</span>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-4xl flex-col px-4 py-8">
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E1F5E8] text-[#0F766E]">
            <Stethoscope size={32} />
          </div>

          <h1 className="mt-4 text-2xl font-extrabold text-[#183B35]">
            Assistant médical
          </h1>

          <p className="mt-2 text-sm text-[#91A39A]">
            Décrivez vos symptômes pour trouver une spécialité adaptée.
          </p>
        </div>

        <div className="flex min-h-[450px] flex-col rounded-3xl border border-[#E5EEE8] bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-[#EAF0EC] p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF7EF] text-[#0F766E]">
              <Bot size={24} />
            </div>

            <div>
              <h2 className="font-bold text-[#183B35]">
                SmartMed Assistant
              </h2>
              <p className="text-xs text-green-600">
                Assistant d'orientation
              </p>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
            {messages.map((item, index) => (
              <div
                key={index}
                className={`flex items-start gap-3 ${
                  item.role === "user" ? "flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    item.role === "bot"
                      ? "bg-[#EAF7EF] text-[#0F766E]"
                      : "bg-blue-50 text-blue-600"
                  }`}
                >
                  {item.role === "bot" ? (
                    <Bot size={19} />
                  ) : (
                    <User size={19} />
                  )}
                </div>

                <div
                  className={`max-w-[80%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-6 ${
                    item.role === "bot"
                      ? "bg-[#F3F8F4] text-[#183B35]"
                      : "bg-[#0F766E] text-white"
                  }`}
                >
                  {item.text}

                  {item.specialty && (
                    <Link
                      href={`/patient/doctors?specialty=${encodeURIComponent(
                        item.specialty.name
                      )}`}
                      className="mt-3 block rounded-xl bg-[#0F766E] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#115E59]"
                    >
                      Rechercher un médecin
                    </Link>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <p className="ml-12 text-sm text-[#91A39A]">
                Assistant en train de réfléchir...
              </p>
            )}
          </div>

          <div className="border-t border-[#EAF0EC] p-4">
            <div className="flex items-center gap-3 rounded-2xl border border-[#DCE9DF] bg-[#FAFCFA] p-2">
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") sendMessage();
                }}
                placeholder="Décrivez vos symptômes..."
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-[#183B35] outline-none"
                disabled={loading}
              />

              <button
                onClick={sendMessage}
                disabled={!message.trim() || loading}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F766E] text-white transition hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={19} />
              </button>
            </div>

            <p className="mt-3 text-center text-xs leading-5 text-[#A0B0A8]">
              Cet assistant ne fournit pas de diagnostic médical et ne remplace
              pas une consultation avec un professionnel de santé. En cas de
              symptômes graves, contactez les urgences.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
