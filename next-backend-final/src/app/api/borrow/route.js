import corsHeaders from "@/lib/cors";
import { requireAuth, requireRole } from "@/lib/auth";
import { getClientPromise } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";

// Modified: implemented borrow list and create request APIs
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

    const query = auth.user.role === "ADMIN"
      ? {}
      : { userEmail: auth.user.email };

    const requests = await db.collection("borrows").find(query).sort({ createdAt: -1 }).toArray();

    return NextResponse.json(requests, {
      status: 200,
      headers: corsHeaders,
    });
  } catch (error) {
    return NextResponse.json(
      { message: error.toString() },
      { status: 500, headers: corsHeaders }
    );
  }
}

export async function POST(req) {
  const auth = requireRole(req, ["USER"]);
  if (!auth.ok) return auth.response;

  try {
    const data = await req.json();
    const { bookId, targetDate } = data;

    if (!bookId || !targetDate) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400, headers: corsHeaders }
      );
    }

    const client = await getClientPromise();
    const db = client.db("library_final");

    const book = await db.collection("books").findOne({
      _id: new ObjectId(bookId),
      status: { $ne: "DELETED" },
    });

    if (!book) {
      return NextResponse.json(
        { message: "Book not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    const requestStatus =
      book.quantity > 0 ? "INIT" : "CLOSE-NO-AVAILABLE-BOOK";

    const borrow = {
      bookId,
      bookTitle: book.title,
      userEmail: auth.user.email,
      targetDate,
      requestStatus,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("borrows").insertOne(borrow);

    return NextResponse.json(
      {
        message: "Borrow request created",
        insertedId: result.insertedId,
        borrow,
      },
      { status: 201, headers: corsHeaders }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.toString() },
      { status: 500, headers: corsHeaders }
    );
  }
}