
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import DoctorProfile from "@/models/DoctorProfile";
import Appointment from "@/models/Appointment";

export async function GET() {
  try {
    // Vérifier la session
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Veuillez vous connecter." },
        { status: 401 }
      );
    }

    const role = (session.user as { role?: string }).role;

    if (role !== "doctor") {
      return NextResponse.json(
        { message: "Accès réservé aux médecins." },
        { status: 403 }
      );
    }

    await connectDB();

    // Récupérer le médecin connecté
    const user = await User.findOne({
      email: session.user.email.toLowerCase(),
      role: "doctor",
      isActive: true,
    });

    if (!user) {
      return NextResponse.json(
        { message: "Compte médecin introuvable." },
        { status: 404 }
      );
    }

    const doctor = await DoctorProfile.findOne({
      user: user._id,
    });

    if (!doctor) {
      return NextResponse.json(
        { message: "Profil médecin introuvable." },
        { status: 404 }
      );
    }

    // Récupérer les rendez-vous du médecin
    const appointments = await Appointment.find({
      doctor: doctor._id,
    })
      .populate({
        path: "patient",
        select: "fullName email",
      })
      .sort({ date: 1, startTime: 1 })
      .lean();

    return NextResponse.json({
      appointments,
      total: appointments.length,
      pending: appointments.filter(
        (appointment) => appointment.status === "pending"
      ).length,
      confirmed: appointments.filter(
        (appointment) => appointment.status === "confirmed"
      ).length,
    });

  } catch (error) {
    console.error("Get doctor appointments error:", error);

    return NextResponse.json(
      { message: "Erreur lors du chargement des rendez-vous." },
      { status: 500 }
    );
  }
}
