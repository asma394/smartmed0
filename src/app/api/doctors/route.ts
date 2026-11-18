
import { NextRequest, NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import DoctorProfile from "@/models/DoctorProfile";
import Specialty from "@/models/Specialty";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const specialty = searchParams.get("specialty")?.trim();
    const city = searchParams.get("city")?.trim();

    const filters: Record<string, unknown> = {};

    // Recherche par spécialité
    if (specialty) {
      const specialtyDoc = await Specialty.findOne({
        name: {
          $regex: `^${escapeRegex(specialty)}$`,
          $options: "i",
        },
        isActive: true,
      });

      if (!specialtyDoc) {
        return NextResponse.json({ doctors: [] });
      }

      filters.specialty = specialtyDoc._id;
    }

    // Recherche par ville
    if (city) {
      filters.city = {
        $regex: escapeRegex(city),
        $options: "i",
      };
    }

    // Récupérer les médecins
    const results = await DoctorProfile.find(filters)
      .populate({
        path: "user",
        select: "fullName role isActive",
      })
      .populate({
        path: "specialty",
        select: "name",
      });

    // Retourner uniquement les comptes médecins actifs
    const doctors = results
      .map((doctor) => {
        const user = doctor.user as unknown as {
          _id: { toString(): string };
          fullName: string;
          role: string;
          isActive: boolean;
        } | null;

        const specialtyData = doctor.specialty as unknown as {
          name: string;
        } | null;

        if (
          !user ||
          user.role !== "doctor" ||
          !user.isActive ||
          !specialtyData
        ) {
          return null;
        }

        return {
          id: doctor._id.toString(),
          fullName: user.fullName,
          specialty: specialtyData.name,
          city: doctor.city,
          address: doctor.address,
          description: doctor.description,
          consultationPrice: doctor.consultationPrice,
        };
      })
      .filter((doctor) => doctor !== null);

    return NextResponse.json({ doctors });
  } catch (error) {
    console.error("Doctors Search Error:", error);

    return NextResponse.json(
      { message: "Erreur lors de la recherche des médecins." },
      { status: 500 }
    );
  }
}
