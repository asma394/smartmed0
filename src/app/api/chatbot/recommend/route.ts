
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Specialty from "@/models/Specialty";

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[.,!?;:]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Signes pouvant nécessiter une prise en charge urgente
const emergencyKeywords = [
  "douleur poitrine",
  "douleur thoracique",
  "oppression poitrine",
  "difficulte a respirer",
  "respiration difficile",
  "essoufflement severe",
  "perte de connaissance",
  "evanouissement",
  "paralysie soudaine",
  "visage paralyse",
  "saignement abondant",
  "convulsions",
  "crise convulsive",
  "douleur tete brutale intense",
  "vision perdue soudainement",
];

// Spécialités et symptômes associés
const rules = [
  {
    specialty: "cardiologie",
    keywords: [
      "palpitations",
      "coeur bat vite",
      "coeur bat fort",
      "battements irreguliers",
      "rythme cardiaque",
      "hypertension",
      "tension arterielle",
      "douleur au coeur",
      "douleur poitrine",
      "essoufflement a l effort",
      "jambes gonflees",
      
    ],
  },
  {
    specialty: "dermatologie",
    keywords: [
      "boutons",
      "acne",
      "demangeaisons",
      "irritation peau",
      "rougeurs",
      "eczema",
      "psoriasis",
      "taches sur la peau",
      "allergie cutanee",
      "chute de cheveux",
      "pellicules",
      "grain de beaute",
      "verrue",
      "mycose de la peau",
    ],
  },
  {
    specialty: "gynecologie",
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
      "douleur pendant les regles",
      "cycle menstruel",
      "saignement vaginal",
    ],
  },
  {
    specialty: "neurologie",
    keywords: [
      "mal de tete",
      "migraine",
      "vertige",
      "etourdissement",
      "fourmillement",
      "engourdissement",
      "tremblement",
      "epilepsie",
      "trouble de memoire",
      "perte de sensibilite",
      "douleur nerveuse",
      "trouble de l equilibre",
      "faiblesse musculaire",
    ],
  },
  {
    specialty: "ophtalmologie",
    keywords: [
      "yeux",
      "oeil",
      "douleur oculaire",
      "vision floue",
      "vue floue",
      "vision trouble",
      "yeux rouges",
      "yeux qui piquent",
      "larmoiement",
      "sensibilite a la lumiere",
      "difficulte a voir",
      "vision double",
      "paupiere",
    ],
  },
  {
    specialty: "orthopedie",
    keywords: [
      "douleur au dos",
      "mal au dos",
      "douleur lombaire",
      "mal au genou",
      "douleur genou",
      "douleur epaule",
      "douleur articulaire",
      "articulation",
      "fracture",
      "entorse",
      "douleur osseuse",
      "mal au poignet",
      "douleur musculaire",
      "difficulte a marcher",
      "douleur au pied",
    ],
  },
  {
    specialty: "medecine generale",
    keywords: [
      "fievre",
      "toux",
      "rhume",
      "grippe",
      "mal de gorge",
      "fatigue",
      "fatigue generale",
      "nausee",
      "vomissement",
      "diarrhee",
      "constipation",
      "douleur abdominale",
      "mal au ventre",
      "perte d appetit",
      "infection",
      "douleur generale",
    ],
  },
];

export async function POST(request: NextRequest) {
  try {
    const { symptoms } = await request.json();

    // Vérification des données
    if (
      typeof symptoms !== "string" ||
      !symptoms.trim() ||
      symptoms.length > 500
    ) {
      return NextResponse.json(
        {
          message:
            "Veuillez décrire vos symptômes (500 caractères maximum).",
        },
        { status: 400 }
      );
    }

    const text = normalize(symptoms);

    // 1. Vérification des signes d'urgence
    const isEmergency = emergencyKeywords.some((keyword) =>
      text.includes(normalize(keyword))
    );

    if (isEmergency) {
      return NextResponse.json({
        emergency: true,
        message:
          "⚠️ Certains symptômes que vous décrivez peuvent indiquer une situation urgente. Contactez immédiatement les services d'urgence ou rendez-vous aux urgences. N'attendez pas une consultation classique.",
      });
    }

    // 2. Calcul du score pour chaque spécialité
    const results = rules.map((rule) => {
      const matchedKeywords = rule.keywords.filter((keyword) =>
        text.includes(normalize(keyword))
      );

      return {
        specialty: rule.specialty,
        score: matchedKeywords.length,
        matchedKeywords,
      };
    });

    // Trier les spécialités selon leur score
    results.sort((a, b) => b.score - a.score);

    const bestMatch = results[0];

    // 3. Aucun symptôme reconnu
    if (!bestMatch || bestMatch.score === 0) {
      const generalSpecialty = rules.find(
        (rule) => rule.specialty === "medecine generale"
      );

      if (!generalSpecialty) {
        return NextResponse.json({
          message:
            "Je n'ai pas pu identifier une spécialité adaptée. Veuillez consulter un médecin pour obtenir une orientation.",
        });
      }

      await connectDB();

      const general = await Specialty.findOne({ isActive: true }).lean();

      // Recherche exacte de la médecine générale
      const allSpecialties = await Specialty.find({ isActive: true });

      const doctor = allSpecialties.find(
        (item) =>
          normalize(item.name) === "medecine generale" ||
          normalize(item.name) === "medecine general"
      );

      return NextResponse.json({
        message:
          "Je ne reconnais pas précisément les symptômes décrits. Une consultation auprès d'un médecin généraliste peut être un bon point de départ.",
        specialty: doctor
          ? {
              _id: doctor._id.toString(),
              name: doctor.name,
            }
          : null,
      });
    }

    // 4. Récupération de la spécialité depuis MongoDB
    await connectDB();

    const allSpecialties = await Specialty.find({ isActive: true });

    const specialty = allSpecialties.find(
      (item) => normalize(item.name) === bestMatch.specialty
    );

    if (!specialty) {
      return NextResponse.json({
        message:
          "La spécialité correspondante n'est pas disponible actuellement. Veuillez consulter un médecin généraliste.",
      });
    }

    // 5. Réponse du chatbot
    return NextResponse.json({
      emergency: false,
      message: `D'après les symptômes décrits, la spécialité « ${specialty.name} » pourrait être une orientation à envisager. Cette suggestion ne constitue pas un diagnostic médical.`,
      specialty: {
        _id: specialty._id.toString(),
        name: specialty.name,
      },
    });
  } catch (error) {
    console.error("Chatbot error:", error);

    return NextResponse.json(
      {
        message: "Une erreur est survenue. Veuillez réessayer.",
      },
      { status: 500 }
    );
  }
}
