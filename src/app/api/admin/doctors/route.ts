import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";

import User from "@/models/User";
import DoctorProfile from "@/models/DoctorProfile";
import Specialty from "@/models/Specialty";

export async function POST(request: NextRequest) {
  let createdUserId: mongoose.Types.ObjectId | null = null;

  try {
    // 1. Vérifier les droits administrateur
    const session = await auth();

    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json(
        { message: "Accès non autorisé." },
        { status: 403 }
      );
    }

    await connectDB();

    // 2. Récupérer les données du formulaire
    const body = await request.json();

    const {
      fullName,
      email,
      password,
      phone,
      specialty,
      description,
      address,
      city,
      consultationPrice,
    } = body;

    // 3. Validation
    if (
      !fullName?.trim() ||
      !email?.trim() ||
      !password ||
      !specialty ||
      !address?.trim() ||
      !city?.trim()
    ) {
      return NextResponse.json(
        { message: "Veuillez remplir tous les champs obligatoires." },
        { status: 400 }
      );
    }

    if (typeof password !== "string" || password.length < 8) {
      return NextResponse.json(
        { message: "Le mot de passe doit contenir au moins 8 caractères." },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(specialty)) {
      return NextResponse.json(
        { message: "Spécialité invalide." },
        { status: 400 }
      );
    }

    const price =
      consultationPrice === "" || consultationPrice == null
        ? undefined
        : Number(consultationPrice);

    if (price !== undefined && (!Number.isFinite(price) || price < 0)) {
      return NextResponse.json(
        { message: "Prix de consultation invalide." },
        { status: 400 }
      );
    }

    // 4. Vérifier la spécialité
    const specialtyExists = await Specialty.findOne({
      _id: specialty,
      isActive: true,
    });

    if (!specialtyExists) {
      return NextResponse.json(
        { message: "Cette spécialité n'existe pas ou est inactive." },
        { status: 400 }
      );
    }

    // 5. Vérifier si l'email existe déjà
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "Cette adresse email est déjà utilisée." },
        { status: 409 }
      );
    }

    // 6. Créer le compte médecin
    const passwordHash = await bcrypt.hash(password, 12);

    const newUser = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      passwordHash,
      phone: phone?.trim() || undefined,
      role: "doctor",
      emailVerified: null,
      isActive: true,
    });

    createdUserId = newUser._id;

    // 7. Créer le profil médecin
    const doctorProfile = await DoctorProfile.create({
      user: newUser._id,
      specialty: specialtyExists._id,
      description: description?.trim() || "",
      address: address.trim(),
      city: city.trim(),
      consultationPrice: price,
      isVerified: true,
    });

    return NextResponse.json(
      {
        message: "Médecin ajouté avec succès.",
        doctor: {
          id: doctorProfile._id.toString(),
          fullName: newUser.fullName,
          email: newUser.email,
          specialty: specialtyExists.name,
          city: doctorProfile.city,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add doctor error:", error);

    // Supprimer le compte si la création du profil échoue
    if (createdUserId) {
      await User.deleteOne({ _id: createdUserId }).catch(() => null);
    }

    return NextResponse.json(
      { message: "Erreur lors de l'ajout du médecin." },
      { status: 500 }
    );
  }
}
export async function GET() {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json(
        { message: "Accès non autorisé." },
        { status: 403 }
      );
    }

    await connectDB();

    const specialties = await Specialty.find({
      isActive: true,
    })
      .select("_id name")
      .sort({ name: 1 })
      .lean();

    return NextResponse.json({ specialties });
  } catch (error) {
    console.error("Get specialties error:", error);

    return NextResponse.json(
      { message: "Erreur lors du chargement des spécialités." },
      { status: 500 }
    );
  }
}