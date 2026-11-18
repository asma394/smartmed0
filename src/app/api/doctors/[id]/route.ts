
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import DoctorProfile from "@/models/DoctorProfile";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Identifiant du médecin invalide." },
        { status: 400 }
      );
    }

    await connectDB();

    const doctor = await DoctorProfile.findOne({
      _id: id,
      isVerified: true,
    })
      .populate({
        path: "user",
        select: "fullName",
        match: { role: "doctor", isActive: true },
      })
      .populate({
        path: "specialty",
        select: "name",
      })
      .lean();

    if (!doctor || !doctor.user) {
      return NextResponse.json(
        { message: "Médecin introuvable." },
        { status: 404 }
      );
    }

    return NextResponse.json({ doctor });
  } catch (error) {
    console.error("Get doctor profile error:", error);

    return NextResponse.json(
      { message: "Erreur lors du chargement du profil médecin." },
      { status: 500 }
    );
  }
}
