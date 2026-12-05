
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import DoctorProfile from "@/models/DoctorProfile";
import DoctorSchedule from "@/models/DoctorSchedule";
import Appointment from "@/models/Appointment";
import "@/models/Specialty";
function timeToMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Veuillez vous connecter." },
        { status: 401 }
      );
    }

    const role = (session.user as { role?: string }).role;

    if (role !== "patient") {
      return NextResponse.json(
        { message: "Accès réservé aux patients." },
        { status: 403 }
      );
    }

    await connectDB();

    const patient = await User.findOne({
      email: session.user.email.toLowerCase(),
      role: "patient",
      isActive: true,
    });

    if (!patient) {
      return NextResponse.json(
        { message: "Patient introuvable." },
        { status: 404 }
      );
    }

    const appointments = await Appointment.find({
      patient: patient._id,
    })
      .populate({
        path: "doctor",
        select: "city address consultationPrice specialty",
        populate: [
          {
            path: "user",
            select: "fullName",
          },
          {
            path: "specialty",
            select: "name",
          },
        ],
      })
      .sort({ date: -1, startTime: 1 })
      .lean();

    return NextResponse.json({ appointments });
  } catch (error) {
    console.error("Get patient appointments error:", error);

    return NextResponse.json(
      { message: "Erreur lors du chargement des rendez-vous." },
      { status: 500 }
    );
  }
}


export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Veuillez vous connecter." },
        { status: 401 }
      );
    }

    const role = (session.user as { role?: string }).role;

    if (role !== "patient") {
      return NextResponse.json(
        { message: "Seuls les patients peuvent réserver." },
        { status: 403 }
      );
    }

    await connectDB();

    const patient = await User.findOne({
      email: session.user.email.toLowerCase(),
      role: "patient",
      isActive: true,
    });

    if (!patient) {
      return NextResponse.json(
        { message: "Patient introuvable." },
        { status: 404 }
      );
    }

    const body = await request.json();

    const { doctorId, date: dateString, startTime, reason } = body;

    if (
      typeof doctorId !== "string" ||
      !mongoose.Types.ObjectId.isValid(doctorId) ||
      typeof dateString !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(dateString) ||
      typeof startTime !== "string" ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)
    ) {
      return NextResponse.json(
        { message: "Informations de réservation invalides." },
        { status: 400 }
      );
    }

    if (
      reason !== undefined &&
      (typeof reason !== "string" || reason.length > 500)
    ) {
      return NextResponse.json(
        { message: "Motif de consultation invalide." },
        { status: 400 }
      );
    }

    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      return NextResponse.json(
        { message: "Date invalide." },
        { status: 400 }
      );
    }

    const today = new Date();
    const todayString =
      `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    if (dateString < todayString) {
      return NextResponse.json(
        { message: "Impossible de réserver une date passée." },
        { status: 400 }
      );
    }

    const doctor = await DoctorProfile.findOne({
      _id: doctorId,
      isVerified: true,
    });

    if (!doctor) {
      return NextResponse.json(
        { message: "Médecin introuvable ou non vérifié." },
        { status: 404 }
      );
    }

    const dayOfWeek = date.getUTCDay();

    const schedule = await DoctorSchedule.findOne({
      doctor: doctor._id,
      dayOfWeek,
      isActive: true,
    });

    if (!schedule) {
      return NextResponse.json(
        { message: "Le médecin ne travaille pas ce jour." },
        { status: 400 }
      );
    }

    const start = timeToMinutes(startTime);
    const duration = schedule.slotDuration;
    const end = start + duration;
    const workStart = timeToMinutes(schedule.startTime);
    const workEnd = timeToMinutes(schedule.endTime);

    if (
      start < workStart ||
      end > workEnd ||
      (start - workStart) % duration !== 0
    ) {
      return NextResponse.json(
        { message: "Horaire non disponible." },
        { status: 400 }
      );
    }

    const endTime =
      `${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`;

    const now = new Date();
    const currentDateString =
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    if (
      dateString === currentDateString &&
      start <= now.getHours() * 60 + now.getMinutes()
    ) {
      return NextResponse.json(
        { message: "Cette heure est déjà passée." },
        { status: 400 }
      );
    }

    const nextDay = new Date(date);
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);

    const existingAppointments = await Appointment.find({
      doctor: doctor._id,
      date: { $gte: date, $lt: nextDay },
      status: { $in: ["pending", "confirmed"] },
    });

    const maxPatients = schedule.maxPatientsPerDay || 5;

    if (existingAppointments.length >= maxPatients) {
      return NextResponse.json(
        { message: "Le nombre maximum de patients est atteint pour cette journée." },
        { status: 409 }
      );
    }

    const hasConflict = existingAppointments.some((appointment) => {
      const existingStart = timeToMinutes(appointment.startTime);
      const existingEnd = timeToMinutes(appointment.endTime);

      return start < existingEnd && end > existingStart;
    });

    if (hasConflict) {
      return NextResponse.json(
        { message: "Ce créneau vient d'être réservé. Veuillez choisir un autre horaire." },
        { status: 409 }
      );
    }

    const appointment = await Appointment.create({
      patient: patient._id,
      doctor: doctor._id,
      date,
      startTime,
      endTime,
      reason: typeof reason === "string" ? reason.trim() : "",
      status: "pending",
    });

    return NextResponse.json(
      {
        message: "Votre demande de rendez-vous a été envoyée avec succès.",
        appointment,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create appointment error:", error);

    return NextResponse.json(
      { message: "Erreur lors de la création du rendez-vous." },
      { status: 500 }
    );
  }
}
