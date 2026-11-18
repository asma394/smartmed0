
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import DoctorProfile from "@/models/DoctorProfile";
import DoctorSchedule from "@/models/DoctorSchedule";
import Appointment from "@/models/Appointment";

function timeToMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;
    const dateString = request.nextUrl.searchParams.get("date");

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Identifiant médecin invalide." },
        { status: 400 }
      );
    }

    if (
      !dateString ||
      !/^\d{4}-\d{2}-\d{2}$/.test(dateString)
    ) {
      return NextResponse.json(
        { message: "Date invalide." },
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
        { message: "Impossible de choisir une date passée." },
        { status: 400 }
      );
    }

    const doctor = await DoctorProfile.findOne({
      _id: id,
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
      return NextResponse.json({
        date: dateString,
        slots: [],
        message: "Le médecin ne travaille pas ce jour.",
      });
    }

    const nextDay = new Date(date);
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);

    const appointments = await Appointment.find({
      doctor: doctor._id,
      date: {
        $gte: date,
        $lt: nextDay,
      },
      status: { $in: ["pending", "confirmed"] },
    }).select("startTime endTime");

    const maxPatients = schedule.maxPatientsPerDay || 5;
    const dailyLimitReached = appointments.length >= maxPatients;

    const start = timeToMinutes(schedule.startTime);
    const end = timeToMinutes(schedule.endTime);
    const duration = schedule.slotDuration;

    const slots: string[] = [];

    if (!dailyLimitReached) {
      for (
        let current = start;
        current + duration <= end;
        current += duration
      ) {
        const slotStart =
          `${String(Math.floor(current / 60)).padStart(2, "0")}:${String(current % 60).padStart(2, "0")}`;

        const slotEndMinutes = current + duration;

        const slotEnd =
          `${String(Math.floor(slotEndMinutes / 60)).padStart(2, "0")}:${String(slotEndMinutes % 60).padStart(2, "0")}`;

        const hasConflict = appointments.some((appointment) => {
          const existingStart = timeToMinutes(appointment.startTime);
          const existingEnd = timeToMinutes(appointment.endTime);

          return current < existingEnd && slotEndMinutes > existingStart;
        });

        if (!hasConflict) {
          slots.push(slotStart);
        }
      }
    }

    return NextResponse.json({
      date: dateString,
      slots,
      dailyLimitReached,
      remainingPatients: Math.max(0, maxPatients - appointments.length),
      schedule: {
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        slotDuration: duration,
        maxPatientsPerDay: maxPatients,
      },
    });
  } catch (error) {
    console.error("Doctor availability error:", error);

    return NextResponse.json(
      { message: "Erreur lors du chargement des disponibilités." },
      { status: 500 }
    );
  }
}
