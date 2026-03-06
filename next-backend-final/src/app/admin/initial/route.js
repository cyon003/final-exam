import { ensureIndexes } from "@/lib/ensureIndexes";
import { getClientPromise } from "@/lib/mongodb";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const challenge = searchParams.get("pass") ?? false;

  if (!challenge) {
    return NextResponse.json({ message: "Invalid usage" }, { status: 400 });
  }

  const pass = process.env.ADMIN_SETUP_PASS;

  if (challenge != pass) {
    return NextResponse.json({ message: "Admin password incorrect" }, { status: 400 });
  }

  await ensureIndexes();

  const client = await getClientPromise();
  const db = client.db("library_final");
  const users = db.collection("users");

  // Modified: seed required exam accounts
  const adminEmail = "admin@test.com";
  const userEmail = "user@test.com";

  const existingAdmin = await users.findOne({ email: adminEmail });
  const existingUser = await users.findOne({ email: userEmail });

  if (!existingAdmin) {
    await users.insertOne({
      username: "admin",
      email: adminEmail,
      password: await bcrypt.hash("admin123", 10),
      role: "ADMIN",
      createdAt: new Date(),
    });
  }

  if (!existingUser) {
    await users.insertOne({
      username: "user",
      email: userEmail,
      password: await bcrypt.hash("user123", 10),
      role: "USER",
      createdAt: new Date(),
    });
  }

  return NextResponse.json({
    message: "Indexes ensured and users seeded",
    accounts: [
      { email: "admin@test.com", password: "admin123", role: "ADMIN" },
      { email: "user@test.com", password: "user123", role: "USER" },
    ],
  });
}