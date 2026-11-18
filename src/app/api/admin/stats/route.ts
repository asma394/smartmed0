import { NextResponse } from "next/server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import Appointment from "@/models/Appointment";

export async function GET() {
  try {
    // Vérification des droits administrateur
    const session = await auth();

    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json(
        { message: "Accès non autorisé." },
        { status: 403 }
      );
    }

    await connectDB();

    // Statistiques générales
    const [totalPatients, totalDoctors, totalAppointments] =
      await Promise.all([
        User.countDocuments({ role: "patient", isActive: true }),
        User.countDocuments({ role: "doctor", isActive: true }),
        Appointment.countDocuments(),
      ]);

    // Début de la période : les 6 derniers mois
    const now = new Date();
    const startDate = new Date(
      now.getFullYear(),
      now.getMonth() - 5,
      1
    );

    // Nombre de nouveaux patients par mois
    const monthlyData = await User.aggregate([
      {
        $match: {
          role: "patient",
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
    ]);

    // Compléter les mois sans inscriptions avec zéro
    const registrations = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - 5 + index,
        1
      );

      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      const found = monthlyData.find(
        (item) =>
          item._id.year === year && item._id.month === month
      );

      const monthLabel = new Intl.DateTimeFormat("fr-FR", {
        month: "short",
      }).format(date);

      return {
        month: monthLabel,
        patients: found ? found.count : 0,
      };
    });

    return NextResponse.json({
      totalPatients,
      totalDoctors,
      totalAppointments,
      registrations,
    });
  } catch (error) {
    console.error("Admin statistics error:", error);

    return NextResponse.json(
      { message: "Erreur lors du chargement des statistiques." },
      { status: 500 }
    );
  }
}