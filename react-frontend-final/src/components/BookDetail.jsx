// export function BookDetail () {
//   //TODO: Implement your Book management in detail here, i.e. Update or Delete
// }

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useUser } from "../contexts/UserProvider";

const API_URL = import.meta.env.VITE_API_URL;

export default function BookDetail() {
  const { id } = useParams();
  const { user } = useUser();
  const [form, setForm] = useState(null);

  async function loadBook() {
    const res = await fetch(`${API_URL}/api/books/${id}`, {
      credentials: "include",
    });

    const data = await res.json();
    setForm(data);
  }

  useEffect(() => {
    loadBook();
  }, [id]);

  async function updateBook() {
    const res = await fetch(`${API_URL}/api/books/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        author: form.author,
        quantity: form.quantity,
        location: form.location,
        status: form.status,
      }),
    });

    if (res.ok) {
      alert("Updated");
      loadBook();
    } else {
      alert("Update failed");
    }
  }

  async function deleteBook() {
    const res = await fetch(`${API_URL}/api/books/${id}`, {
      method: "DELETE",
      credentials: "include",
    });

    if (res.ok) {
      alert("Deleted");
      window.location.href = "/books";
    } else {
      alert("Delete failed");
    }
  }

  if (!form) return <div style={{ padding: "20px" }}>Loading...</div>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Book Detail</h2>
      <Link to="/books">Back</Link>

      <div style={{ marginTop: "16px" }}>
        <div>
          Title:{" "}
          <input
            value={form.title || ""}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>
        <div>
          Author:{" "}
          <input
            value={form.author || ""}
            onChange={(e) => setForm({ ...form, author: e.target.value })}
          />
        </div>
        <div>
          Quantity:{" "}
          <input
            value={form.quantity || ""}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          />
        </div>
        <div>
          Location:{" "}
          <input
            value={form.location || ""}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
        </div>
        <div>
          Status:{" "}
          <input
            value={form.status || ""}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          />
        </div>
      </div>

      {user.role === "ADMIN" ? (
        <div style={{ marginTop: "16px" }}>
          <button onClick={updateBook}>Update</button>
          <button onClick={deleteBook} style={{ marginLeft: "8px" }}>
            Soft Delete
          </button>
        </div>
      ) : (
        <div style={{ marginTop: "16px" }}>
          <Link to="/borrow">Go to Borrow Page</Link>
        </div>
      )}
    </div>
  );
}