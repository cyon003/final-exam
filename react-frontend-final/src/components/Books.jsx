// export default function Books () {
//   //TODO: Implement your Book list and create here, be careful about user's role.
// }

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useUser } from "../contexts/UserProvider";

const API_URL = import.meta.env.VITE_API_URL;

export default function Books() {
  const { user } = useUser();
  const [books, setBooks] = useState([]);
  const [titleSearch, setTitleSearch] = useState("");
  const [authorSearch, setAuthorSearch] = useState("");
  const [form, setForm] = useState({
    title: "",
    author: "",
    quantity: "",
    location: "",
  });

  async function fetchBooks() {
    let url = `${API_URL}/api/books`;
    const params = new URLSearchParams();

    if (titleSearch) params.append("title", titleSearch);
    if (authorSearch) params.append("author", authorSearch);
    if (params.toString()) url += `?${params.toString()}`;

    const res = await fetch(url, { credentials: "include" });
    const data = await res.json();
    setBooks(Array.isArray(data) ? data : []);
  }

  useEffect(() => {
    async function loadInitialBooks() {
      const res = await fetch(`${API_URL}/api/books`, {
        credentials: "include",
      });
      const data = await res.json();
      setBooks(Array.isArray(data) ? data : []);
    }

    loadInitialBooks();
  }, []);

  async function createBook() {
    const res = await fetch(`${API_URL}/api/books`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      setForm({ title: "", author: "", quantity: "", location: "" });
      fetchBooks();
    } else {
      alert("Create failed");
    }
  }

  return (
    <div style={{ padding: "20px" }}>
      <h2>Books</h2>

      <div style={{ marginBottom: "16px" }}>
        <input
          placeholder="Search title"
          value={titleSearch}
          onChange={(e) => setTitleSearch(e.target.value)}
        />
        <input
          placeholder="Search author"
          value={authorSearch}
          onChange={(e) => setAuthorSearch(e.target.value)}
          style={{ marginLeft: "8px" }}
        />
        <button onClick={fetchBooks} style={{ marginLeft: "8px" }}>
          Search
        </button>
        <Link to="/profile" style={{ marginLeft: "12px" }}>
          Back
        </Link>
      </div>

      {user.role === "ADMIN" && (
        <div
          style={{
            marginBottom: "20px",
            border: "1px solid #ccc",
            padding: "12px",
          }}
        >
          <h3>Create Book</h3>
          <input
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <input
            placeholder="Author"
            value={form.author}
            onChange={(e) => setForm({ ...form, author: e.target.value })}
            style={{ marginLeft: "8px" }}
          />
          <input
            placeholder="Quantity"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            style={{ marginLeft: "8px" }}
          />
          <input
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            style={{ marginLeft: "8px" }}
          />
          <button onClick={createBook} style={{ marginLeft: "8px" }}>
            Create
          </button>
        </div>
      )}

      <table border="1" cellPadding="8">
        <thead>
          <tr>
            <th>Title</th>
            <th>Author</th>
            <th>Quantity</th>
            <th>Location</th>
            <th>Status</th>
            <th>Detail</th>
          </tr>
        </thead>
        <tbody>
          {books.map((book) => (
            <tr key={book._id}>
              <td>{book.title}</td>
              <td>{book.author}</td>
              <td>{book.quantity}</td>
              <td>{book.location}</td>
              <td>{book.status}</td>
              <td>
                <Link to={`/books/${book._id}`}>Open</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}