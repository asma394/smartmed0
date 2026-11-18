
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { fullName, email, phone, password } = body;

    // 1. Vérification des champs
    if (!fullName || !email || !phone || !password) {
      return NextResponse.json(
        { message: "Tous les champs sont obligatoires." },
        { status: 400 }
      );
    }

    // 2. Normalisation des données
    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedName = String(fullName).trim();

    // 3. Vérification de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return NextResponse.json(
        { message: "Adresse e-mail invalide." },
        { status: 400 }
      );
    }

    // 4. Vérification du mot de passe
    if (typeof password !== "string" || password.length < 8) {
      return NextResponse.json(
        { message: "Le mot de passe doit contenir au moins 8 caractères." },
        { status: 400 }
      );
    }

    if (normalizedName.length < 2) {
      return NextResponse.json(
        { message: "Le nom complet est invalide." },
        { status: 400 }
      );
    }

    // 5. Connexion à MongoDB
    await connectDB();

    // 6. Vérifier si l'email existe déjà
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "Cette adresse e-mail est déjà utilisée." },
        { status: 409 }
      );
    }

    // 7. Hash du mot de passe
    const passwordHash = await bcrypt.hash(password, 12);

    // 8. Création du compte patient
    const newUser = await User.create({
      fullName: normalizedName,
      email: normalizedEmail,
      phone: String(phone).trim(),
      passwordHash,
      role: "patient",
      emailVerified: null,
      isActive: true,
    });

    return NextResponse.json(
      {
        message: "Compte patient créé avec succès.",
        user: {
          id: newUser._id,
          fullName: newUser.fullName,
          email: newUser.email,
          role: newUser.role,
        },
      },
      { status: 201 }
    );

  } catch (error: unknown) {
    console.error("Registration Error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { message: "Cette adresse e-mail est déjà utilisée." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Une erreur est survenue lors de la création du compte." },
      { status: 500 }
    );
  }
}
