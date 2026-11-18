
import mongoose from "mongoose";
import connectDB from "../src/lib/mongodb";
import Specialty from "../src/models/Specialty";

const specialties = [
  { name: "Cardiologie", description: "Spécialiste du cœur et du système cardiovasculaire." },
  { name: "Dermatologie", description: "Spécialiste de la peau." },
  { name: "Neurologie", description: "Spécialiste du système nerveux." },
  { name: "Pédiatrie", description: "Médecine des enfants." },
  { name: "Ophtalmologie", description: "Spécialiste des yeux et de la vision." },
  { name: "Orthopédie", description: "Spécialiste des os et des articulations." },
  { name: "Gynécologie", description: "Santé de la femme." },
  { name: "Médecine générale", description: "Soins médicaux généraux." },
];

async function seedSpecialties() {
  try {
    await connectDB();

    for (const specialty of specialties) {
      await Specialty.updateOne(
        { name: specialty.name },
        {
          $set: {
            description: specialty.description,
            isActive: true,
          },
          $setOnInsert: {
            name: specialty.name,
          },
        },
        { upsert: true }
      );
    }

    console.log("Specialties inserted successfully!");
    console.log(`${specialties.length} specialties are ready.`);
  } catch (error) {
    console.error("Error inserting specialties:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedSpecialties();
