import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import dotenv from "dotenv";
import User from "../models/User.js";

dotenv.config();

const rl = readline.createInterface({ input, output });

try {
  const name = (await rl.question("Agency owner's name: ")).trim();
  const email = (await rl.question("Agency owner's email: ")).trim().toLowerCase();
  const password = await rl.question("Create admin password (minimum 8 characters): ");

  if (!name || !email || !email.includes("@") || password.length < 8) {
    throw new Error("Please enter a valid name, email and password of at least 8 characters.");
  }

  await mongoose.connect(process.env.MONGODB_URI);

  const existing = await User.findOne({ email }).select("+password");

  if (existing && existing.role === "super_admin") {
    throw new Error("This email already belongs to a super admin.");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  if (existing) {
    existing.name = name;
    existing.password = hashedPassword;
    existing.role = "agency_admin";
    existing.isActive = true;
    await existing.save();
    console.log("Existing account updated to agency_admin.");
  } else {
    await User.create({
      name,
      email,
      password: hashedPassword,
      role: "agency_admin",
      isActive: true
    });
    console.log("New agency admin account created.");
  }

  console.log("Admin account setup successful.");
  console.log("Role: agency_admin");
  console.log("Email:", email);
  console.log("Password: hidden");
} catch (error) {
  console.error("Admin setup failed:", error.message);
  process.exitCode = 1;
} finally {
  rl.close();
  await mongoose.disconnect().catch(() => {});
}