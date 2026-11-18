
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import DoctorProfile from "@/models/DoctorProfile";
import DoctorSchedule from "@/models/DoctorSchedule";

async function getDoctorProfile() {
  const session = await auth();

  if (!session?.user?.email) {
    return { error: "Non authentifié", status: 401 as const };
  }

  const role = (session.user as { role?: string }).role;

  if (role !== "doctor") {
    return { error: "Accès refusé", status: 403 as const };
  }

  await connectDB();

  const user = await User.findOne({
    email: session.user.email.toLowerCase(),
    role: "doctor",
    isActive: true,
  });

  if (!user) {
    return { error: "Compte médecin introuvable", status: 404 as const };
  }

  const doctor = await DoctorProfile.findOne({
    user: user._id,
  });

  if (!doctor) {
    return { error: "Profil médecin introuvable", status: 404 as const };
  }

  return { doctor, status: 200 as const };
}

// GET: récupérer les disponibilités du médecin connecté
export async function GET() {
  try {
    const result = await getDoctorProfile();

    if ("error" in result) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    const schedules = await DoctorSchedule.find({
      doctor: result.doctor._id,
    }).sort({ dayOfWeek: 1 });

    return NextResponse.json({ schedules });
  } catch (error) {
    console.error("GET doctor availability error:", error);

    return NextResponse.json(
      { message: "Erreur lors du chargement des disponibilités." },
      { status: 500 }
    );
  }
}

// PUT: enregistrer les disponibilités du médecin connecté
export async function PUT(request: NextRequest) {
  try {
    const result = await getDoctorProfile();

    if ("error" in result) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    const body = await request.json();
    const days = body.days;

    if (!Array.isArray(days) || days.length !== 7) {
      return NextResponse.json(
        { message: "Les disponibilités des 7 jours sont nécessaires." },
        { status: 400 }
      );
    }

    const seenDays = new Set<number>();

    for (const day of days) {
      if (
        !Number.isInteger(day.dayOfWeek) ||
        day.dayOfWeek < 0 ||
        day.dayOfWeek > 6 ||
        seenDays.has(day.dayOfWeek)
      ) {
        return NextResponse.json(
          { message: "Jour invalide ou dupliqué." },
          { status: 400 }
        );
      }

      seenDays.add(day.dayOfWeek);

      const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

      if (
        typeof day.startTime !== "string" ||
        !timePattern.test(day.startTime) ||
        typeof day.endTime !== "string" ||
        !timePattern.test(day.endTime)
      ) {
        return NextResponse.json(
          { message: "Format d'heure invalide." },
          { status: 400 }
        );
      }

      if (day.startTime >= day.endTime) {
        return NextResponse.json(
          { message: "L'heure de fin doit être après l'heure de début." },
          { status: 400 }
        );
      }

      if (
        ![15, 30, 45, 60].includes(day.slotDuration) ||
        !Number.isInteger(day.maxPatientsPerDay) ||
        day.maxPatientsPerDay < 1 ||
        day.maxPatientsPerDay > 50 ||
        typeof day.isActive !== "boolean"
      ) {
        return NextResponse.json(
          { message: "Durée ou nombre maximum de patients invalide." },
          { status: 400 }
        );
      }
    }

    const operations = days.map((day) => ({
      updateOne: {
        filter: {
          doctor: result.doctor._id,
          dayOfWeek: day.dayOfWeek,
        },
        update: {
          $set: {
            startTime: day.startTime,
            endTime: day.endTime,
            slotDuration: day.slotDuration,
            maxPatientsPerDay: day.maxPatientsPerDay,
            isActive: day.isActive,
          },
        },
        upsert: true,
      },
    }));

    await DoctorSchedule.bulkWrite(operations);

    const schedules = await DoctorSchedule.find({
      doctor: result.doctor._id,
    }).sort({ dayOfWeek: 1 });

    return NextResponse.json({
      message: "Disponibilités enregistrées avec succès.",
      schedules,
    });
  } catch (error) {
    console.error("PUT doctor availability error:", error);

    return NextResponse.json(
      { message: "Erreur lors de l'enregistrement des disponibilités." },
      { status: 500 }
    );
  }
}
