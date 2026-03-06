import corsHeaders from "@/lib/cors";
import { getClientPromise } from "@/lib/mongodb";
import { requireAuth } from "@/lib/auth";
import { NextResponse } from "next/server";

// Modified: profile now uses JWT auth and returns current logged-in user
export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: corsHeaders,
  });
}

export async function GET(req) {
  const auth = requireAuth(req);
  if (!auth.ok) return auth.response;

  try {
    const client = await getClientPromise();
    const db = client.db("library_final");

    const profile = await db.collection("users").findOne(
      { email: auth.user.email },
      { projection: { password: 0 } }
    );

    if (!profile) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    return NextResponse.json(
      {
        isLoggedIn: true,
        email: profile.email,
        username: profile.username,
        role: profile.role,
      },
      { status: 200, headers: corsHeaders }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.toString() },
      { status: 500, headers: corsHeaders }
    );
  }
}