import corsHeaders from "@/lib/cors";
import { requireAuth, requireRole } from "@/lib/auth";
import { getClientPromise } from "@/lib/mongodb";
import { NextResponse } from "next/server";

// Modified: implemented book list and create APIs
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
    const { searchParams } = new URL(req.url);
    const title = searchParams.get("title");
    const author = searchParams.get("author");

    const client = await getClientPromise();
    const db = client.db("library_final");

    const query = {};

    if (title) {
      query.title = { $regex: title, $options: "i" };
    }

    if (author) {
      query.author = { $regex: author, $options: "i" };
    }

    if (auth.user.role !== "ADMIN") {
      query.status = { $ne: "DELETED" };
    }

    const books = await db
      .collection("books")
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json(books, {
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
  const auth = requireRole(req, ["ADMIN"]);
  if (!auth.ok) return auth.response;

  try {
    const data = await req.json();
    const { title, author, quantity, location } = data;

    if (!title || !author || quantity === undefined || !location) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400, headers: corsHeaders }
      );
    }

    const client = await getClientPromise();
    const db = client.db("library_final");

    const newBook = {
      title,
      author,
      quantity: Number(quantity),
      location,
      status: "ACTIVE",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("books").insertOne(newBook);

    return NextResponse.json(
      { message: "Book created", insertedId: result.insertedId, book: newBook },
      { status: 201, headers: corsHeaders }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.toString() },
      { status: 500, headers: corsHeaders }
    );
  }
}