import corsHeaders from "@/lib/cors";
import { requireAuth, requireRole } from "@/lib/auth";
import { getClientPromise } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";

// Modified: added borrow request status update endpoint
export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: corsHeaders,
  });
}

export async function PATCH(req, { params }) {
  const authOnly = requireAuth(req);
  if (!authOnly.ok) return authOnly.response;

  try {
    const { id } = await params;
    const data = await req.json();
    const { requestStatus } = data;

    const allowedStatuses = [
      "INIT",
      "ACCEPTED",
      "CANCEL-USER",
      "CANCEL-ADMIN",
      "CLOSE-NO-AVAILABLE-BOOK",
    ];

    if (!allowedStatuses.includes(requestStatus)) {
      return NextResponse.json(
        { message: "Invalid request status" },
        { status: 400, headers: corsHeaders }
      );
    }

    const client = await getClientPromise();
    const db = client.db("library_final");

    const borrow = await db.collection("borrows").findOne({ _id: new ObjectId(id) });

    if (!borrow) {
      return NextResponse.json(
        { message: "Borrow request not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    // USER can only cancel their own request
    if (authOnly.user.role === "USER") {
      if (borrow.userEmail !== authOnly.user.email) {
        return NextResponse.json(
          { message: "Forbidden" },
          { status: 403, headers: corsHeaders }
        );
      }

      if (requestStatus !== "CANCEL-USER") {
        return NextResponse.json(
          { message: "User can only cancel request" },
          { status: 403, headers: corsHeaders }
        );
      }
    }

    // ADMIN can update all statuses
    if (authOnly.user.role === "ADMIN" && requestStatus === "ACCEPTED") {
      const book = await db.collection("books").findOne({
        _id: new ObjectId(borrow.bookId),
      });

      if (!book || book.quantity <= 0) {
        await db.collection("borrows").updateOne(
          { _id: new ObjectId(id) },
          {
            $set: {
              requestStatus: "CLOSE-NO-AVAILABLE-BOOK",
              updatedAt: new Date(),
            },
          }
        );

        return NextResponse.json(
          { message: "No available book, request closed" },
          { status: 200, headers: corsHeaders }
        );
      }

      await db.collection("books").updateOne(
        { _id: new ObjectId(borrow.bookId) },
        { $set: { quantity: book.quantity - 1, updatedAt: new Date() } }
      );
    }

    if (authOnly.user.role !== "ADMIN" && authOnly.user.role !== "USER") {
      return NextResponse.json(
        { message: "Forbidden" },
        { status: 403, headers: corsHeaders }
      );
    }

    await db.collection("borrows").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          requestStatus,
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json(
      { message: "Borrow request updated" },
      { status: 200, headers: corsHeaders }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.toString() },
      { status: 500, headers: corsHeaders }
    );
  }
}