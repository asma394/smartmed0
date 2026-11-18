
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Specialty from "@/models/Specialty";

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export async function POST(request: NextRequest) {
  try {
    const { symptoms } = await request.json();

    if (
      typeof symptoms !== "string" ||
      !symptoms.trim() ||
      symptoms.length > 500
    ) {
      return NextResponse.json(
        { message: "Veuillez décrire vos symptômes (500 caractères maximum)." },
        { status: 400 }
      );
    }

    const text = normalize(symptoms);

    // Vérification des signes d'urgence
    const emergencyKeywords = [
      "douleur poitrine",
      "douleur thoracique",
      "difficulte a respirer",
      "essoufflement severe",
      "perte de connaissance",
      "evanouissement",
      "paralysie",
      "saignement abondant",
      "convulsions",
    ];

    if (emergencyKeywords.some((word) => text.includes(word))) {
      return NextResponse.json({
        message:
          "⚠️ Vos symptômes peuvent nécessiter une prise en charge urgente. Contactez immédiatement les services d'urgence ou rendez-vous aux urgences. N'attendez pas une consultation classique.",
      });
    }

    await connectDB();

    const specialties = await Specialty.find({ isActive: true });

    // Mots-clés pour les spécialités disponibles
    const rules = [
      {
        keywords: [
          "regles",
          "menstruation",
          "menstruel",
          "retard de regles",
          "douleur pelvienne",
          "douleur bas ventre",
          "grossesse",
          "pertes vaginales",
          "ovaire",
          "uterus",
          "vagin",
        ],
        specialty: "gynecologie",
      },
      {
        keywords: [
          "mal de tete",
          "migraine",
          "vertige",
          "etourdissement",
          "fourmillement",
          "engourdissement",
          "tremblement",
          "convulsion",
          "epilepsie",
          "nerfs",
        ],
        specialty: "neurologie",
      },
    ];

    const matchedRule = rules.find((rule) =>
      rule.keywords.some((keyword) => text.includes(keyword))
    );

    if (!matchedRule) {
      return NextResponse.json({
        message:
          "Je n'ai pas pu identifier une spécialité adaptée parmi celles disponibles. Vous pouvez consulter un médecin généraliste pour une première orientation.",
      });
    }

    const specialty = specialties.find(
      (item) => normalize(item.name) === matchedRule.specialty
    );

    if (!specialty) {
      return NextResponse.json({
        message:
          "La spécialité correspondant à vos symptômes n'est pas disponible actuellement. Veuillez contacter un médecin généraliste.",
      });
    }

    return NextResponse.json({
      message: `D'après les symptômes décrits, la spécialité « ${specialty.name} » pourrait être une orientation à envisager. Cette suggestion ne constitue pas un diagnostic médical.`,
      specialty: {
        _id: specialty._id.toString(),
        name: specialty.name,
      },
    });
  } catch (error) {
    console.error("Chatbot error:", error);

    return NextResponse.json(
      { message: "Une erreur est survenue. Veuillez réessayer." },
      { status: 500 }
    );
  }
}
