import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import connectDB from "../src/lib/mongodb";
import User from "../src/models/User";

async function createAdmin() {
  try {
    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
      throw new Error("Missing ADMIN_NAME, ADMIN_EMAIL or ADMIN_PASSWORD.");
    }

    if (password === "CHANGE_THIS_TO_A_STRONG_PASSWORD") {
      throw new Error("Please set a strong ADMIN_PASSWORD in .env.local.");
    }

    await connectDB();

    const existingAdmin = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingAdmin) {
      console.log("An account with this email already exists.");
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await User.create({
      fullName: name,
      email: email.trim().toLowerCase(),
      passwordHash,
      role: "admin",
      emailVerified: null,
      isActive: true,
    });

    console.log("Admin account created successfully!");
    console.log(`Admin email: ${email}`);
  } catch (error) {
    console.error("Admin creation failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();