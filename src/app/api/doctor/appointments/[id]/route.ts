
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import DoctorProfile from "@/models/DoctorProfile";
import Appointment from "@/models/Appointment";

function timeToMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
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

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Identifiant rendez-vous invalide." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { status } = body;

    if (!["confirmed", "rejected"].includes(status)) {
      return NextResponse.json(
        { message: "Action invalide." },
        { status: 400 }
      );
    }

    const appointment = await Appointment.findOne({
      _id: id,
      doctor: doctor._id,
    });

    if (!appointment) {
      return NextResponse.json(
        { message: "Rendez-vous introuvable." },
        { status: 404 }
      );
    }

    if (appointment.status !== "pending") {
      return NextResponse.json(
        { message: "Ce rendez-vous a déjà été traité." },
        { status: 409 }
      );
    }

    // Vérifier les conflits avant confirmation
    if (status === "confirmed") {
      const nextDay = new Date(appointment.date);
      nextDay.setUTCDate(nextDay.getUTCDate() + 1);

      const otherAppointments = await Appointment.find({
        _id: { $ne: appointment._id },
        doctor: doctor._id,
        date: {
          $gte: appointment.date,
          $lt: nextDay,
        },
        status: "confirmed",
      }).select("startTime endTime");

      const start = timeToMinutes(appointment.startTime);
      const end = timeToMinutes(appointment.endTime);

      const hasConflict = otherAppointments.some((other) => {
        const otherStart = timeToMinutes(other.startTime);
        const otherEnd = timeToMinutes(other.endTime);

        return start < otherEnd && end > otherStart;
      });

      if (hasConflict) {
        return NextResponse.json(
          {
            message:
              "Impossible de confirmer ce rendez-vous : un autre rendez-vous est déjà confirmé sur ce créneau.",
          },
          { status: 409 }
        );
      }
    }

    appointment.status = status;
    await appointment.save();

    return NextResponse.json({
      message:
        status === "confirmed"
          ? "Rendez-vous confirmé avec succès."
          : "Rendez-vous refusé avec succès.",
      appointment,
    });
  } catch (error) {
    console.error("Update appointment status error:", error);

    return NextResponse.json(
      { message: "Erreur lors du traitement du rendez-vous." },
      { status: 500 }
    );
  }
}
