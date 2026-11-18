
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/mongodb";
import DoctorProfile from "@/models/DoctorProfile";
import DoctorSchedule from "@/models/DoctorSchedule";
import Appointment from "@/models/Appointment";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;
    const date = request.nextUrl.searchParams.get("date");

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Médecin invalide." },
        { status: 400 }
      );
    }

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { message: "Date invalide." },
        { status: 400 }
      );
    }

    const selectedDate = new Date(`${date}T12:00:00.000Z`);

    if (
      Number.isNaN(selectedDate.getTime()) ||
      selectedDate.toISOString().slice(0, 10) !== date
    ) {
      return NextResponse.json(
        { message: "Date invalide." },
        { status: 400 }
      );
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const dateStart = new Date(`${date}T00:00:00.000Z`);

    if (dateStart < today) {
      return NextResponse.json({
        slots: [],
        message: "Cette date est déjà passée.",
      });
    }

    const doctor = await DoctorProfile.findOne({
      _id: id,
      isVerified: true,
    });

    if (!doctor) {
      return NextResponse.json(
        { message: "Médecin introuvable." },
        { status: 404 }
      );
    }

    const dayOfWeek = selectedDate.getUTCDay();

    const schedule = await DoctorSchedule.findOne({
      doctor: doctor._id,
      dayOfWeek,
      isActive: true,
    });

    if (!schedule) {
      return NextResponse.json({
        slots: [],
        message: "Le médecin ne travaille pas ce jour.",
      });
    }

    const dateEnd = new Date(dateStart);
    dateEnd.setUTCDate(dateEnd.getUTCDate() + 1);

    const appointments = await Appointment.find({
      doctor: doctor._id,
      date: {
        $gte: dateStart,
        $lt: dateEnd,
      },
      status: {
        $in: ["pending", "confirmed"],
      },
    }).select("startTime endTime");

    const maxPatients = schedule.maxPatientsPerDay || 5;

    if (appointments.length >= maxPatients) {
      return NextResponse.json({
        slots: [],
        message: "La capacité maximale de cette journée est atteinte.",
        maxPatients,
        bookedPatients: appointments.length,
      });
    }

    const occupiedSlots = new Set(
      appointments.map((appointment) => appointment.startTime)
    );

    const [startHour, startMinute] = schedule.startTime
      .split(":")
      .map(Number);

    const [endHour, endMinute] = schedule.endTime
      .split(":")
      .map(Number);

    const startMinutes = startHour * 60 + startMinute;
    const endMinutes = endHour * 60 + endMinute;

    const duration = schedule.slotDuration;
    const slots: string[] = [];

    for (
      let current = startMinutes;
      current + duration <= endMinutes;
      current += duration
    ) {
      const hour = Math.floor(current / 60)
        .toString()
        .padStart(2, "0");

      const minute = (current % 60)
        .toString()
        .padStart(2, "0");

      const time = `${hour}:${minute}`;

      if (!occupiedSlots.has(time)) {
        slots.push(time);
      }
    }

    return NextResponse.json({
      slots,
      maxPatients,
      bookedPatients: appointments.length,
      remainingCapacity: Math.max(
        0,
        maxPatients - appointments.length
      ),
    });
  } catch (error) {
    console.error("Doctor available slots error:", error);

    return NextResponse.json(
      { message: "Erreur lors du chargement des créneaux." },
      { status: 500 }
    );
  }
}
