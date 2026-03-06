import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useUser } from "../contexts/UserProvider";

const API_URL = import.meta.env.VITE_API_URL;

export default function BookBorrow() {
  const { user } = useUser();
  const [books, setBooks] = useState([]);
  const [borrows, setBorrows] = useState([]);
  const [bookId, setBookId] = useState("");
  const [targetDate, setTargetDate] = useState("");

  async function loadBooks() {
    const res = await fetch(`${API_URL}/api/books`, {
      credentials: "include",
    });
    const data = await res.json();
    setBooks(Array.isArray(data) ? data : []);
  }

  async function loadBorrows() {
    const res = await fetch(`${API_URL}/api/borrow`, {
      credentials: "include",
    });
    const data = await res.json();
    setBorrows(Array.isArray(data) ? data : []);
  }

  useEffect(() => {
    loadBooks();
    loadBorrows();
  }, []);

  async function createBorrow() {
    const res = await fetch(`${API_URL}/api/borrow`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookId, targetDate }),
    });

    if (res.ok) {
      alert("Borrow request created");
      setBookId("");
      setTargetDate("");
      loadBorrows();
    } else {
      alert("Borrow failed");
    }
  }

  async function updateBorrow(id, requestStatus) {
    const res = await fetch(`${API_URL}/api/borrow/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestStatus }),
    });

    if (res.ok) {
      loadBorrows();
      loadBooks();
    } else {
      alert("Update failed");
    }
  }

  return (
    <div style={{ padding: "20px" }}>
      <h2>Borrow</h2>
      <Link to="/profile">Back</Link>

      {user.role === "USER" && (
        <div style={{ marginTop: "20px", marginBottom: "20px" }}>
          <select value={bookId} onChange={(e) => setBookId(e.target.value)}>
            <option value="">Select Book</option>
            {books.map((book) => (
              <option key={book._id} value={book._id}>
                {book.title} ({book.quantity})
              </option>
            ))}
          </select>

          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            style={{ marginLeft: "8px" }}
          />

          <button onClick={createBorrow} style={{ marginLeft: "8px" }}>
            Request Borrow
          </button>
        </div>
      )}

      <table border="1" cellPadding="8">
        <thead>
          <tr>
            <th>User</th>
            <th>Book</th>
            <th>Target Date</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {borrows.map((item) => (
            <tr key={item._id}>
              <td>{item.userEmail}</td>
              <td>{item.bookTitle}</td>
              <td>{item.targetDate}</td>
              <td>{item.requestStatus}</td>
              <td>
                {user.role === "ADMIN" && (
                  <>
                    <button onClick={() => updateBorrow(item._id, "ACCEPTED")}>Accept</button>
                    <button onClick={() => updateBorrow(item._id, "CANCEL-ADMIN")} style={{ marginLeft: "6px" }}>
                      Cancel
                    </button>
                  </>
                )}

                {user.role === "USER" && item.requestStatus === "INIT" && (
                  <button onClick={() => updateBorrow(item._id, "CANCEL-USER")}>
                    Cancel My Request
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}