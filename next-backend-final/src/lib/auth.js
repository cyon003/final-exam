import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import corsHeaders from "@/lib/cors";

const JWT_SECRET = process.env.JWT_SECRET || "mydefaulyjwtsecret";

// Modified: verify JWT from cookie and provide role-based access control
export function getTokenFromRequest(req) {
  return req.cookies.get("token")?.value || null;
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export function getAuthUser(req) {
  const token = getTokenFromRequest(req);
  if (!token) return null;
  return verifyToken(token);
}

export function unauthorized(message = "Unauthorized") {
  return NextResponse.json(
    { message },
    { status: 401, headers: corsHeaders }
  );
}

export function forbidden(message = "Forbidden") {
  return NextResponse.json(
    { message },
    { status: 403, headers: corsHeaders }
  );
}

export function requireAuth(req) {
  const user = getAuthUser(req);
  if (!user) {
    return { ok: false, response: unauthorized("Authentication required") };
  }
  return { ok: true, user };
}

export function requireRole(req, allowedRoles = []) {
  const auth = requireAuth(req);
  if (!auth.ok) return auth;

  if (!allowedRoles.includes(auth.user.role)) {
    return { ok: false, response: forbidden("You do not have permission") };
  }

  return auth;
}