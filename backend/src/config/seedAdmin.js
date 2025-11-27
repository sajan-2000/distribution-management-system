import User from "../models/User.js";

export async function seedAdmin() {
  const existingAdmin = await User.findOne({ role: "admin" });
  if (existingAdmin) return;

  await User.create({
    name: "Admin",
    email: "admin@example.com",
    password: "Admin@123",
    role: "admin"
  });

  console.log("✔ Admin account created: admin@example.com / Admin@123");
}