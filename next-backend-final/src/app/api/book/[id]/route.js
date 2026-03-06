import corsHeaders from "@/lib/cors";
import { requireAuth, requireRole } from "@/lib/auth";
import { getClientPromise } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";

// Modified: implemented book detail, update, and soft delete APIs
export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: corsHeaders,
  });
}

export async function GET(req, { params }) {
  const auth = requireAuth(req);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    const client = await getClientPromise();
    const db = client.db("library_final");

    const book = await db.collection("books").findOne({ _id: new ObjectId(id) });

    if (!book) {
      return NextResponse.json(
        { message: "Book not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    if (auth.user.role !== "ADMIN" && book.status === "DELETED") {
      return NextResponse.json(
        { message: "Book not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    return NextResponse.json(book, {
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

export async function PATCH(req, { params }) {
  const auth = requireRole(req, ["ADMIN"]);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    const data = await req.json();

    const updateData = {
      ...data,
      updatedAt: new Date(),
    };

    if (updateData.quantity !== undefined) {
      updateData.quantity = Number(updateData.quantity);
    }

    const client = await getClientPromise();
    const db = client.db("library_final");

    const result = await db.collection("books").updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (!result.matchedCount) {
      return NextResponse.json(
        { message: "Book not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    return NextResponse.json(
      { message: "Book updated" },
      { status: 200, headers: corsHeaders }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.toString() },
      { status: 500, headers: corsHeaders }
    );
  }
}

export async function DELETE(req, { params }) {
  const auth = requireRole(req, ["ADMIN"]);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    const client = await getClientPromise();
    const db = client.db("library_final");

    const result = await db.collection("books").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status: "DELETED",
          updatedAt: new Date(),
          deletedAt: new Date(),
        },
      }
    );

    if (!result.matchedCount) {
      return NextResponse.json(
        { message: "Book not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    return NextResponse.json(
      { message: "Book soft deleted" },
      { status: 200, headers: corsHeaders }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.toString() },
      { status: 500, headers: corsHeaders }
    );
  }
}