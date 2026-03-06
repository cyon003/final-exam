import { Link } from "react-router-dom";
import { useUser } from "../contexts/UserProvider";

export default function Profile() {
  const { user } = useUser();

  return (
    <div style={{ padding: "20px" }}>
      <h2>Profile</h2>
      <p><b>Username:</b> {user.username}</p>
      <p><b>Email:</b> {user.email}</p>
      <p><b>Role:</b> {user.role}</p>

      <div style={{ display: "flex", gap: "12px", marginTop: "16px" }}>
        <Link to="/books">Books</Link>
        <Link to="/borrow">Borrow</Link>
        <Link to="/logout">Logout</Link>
      </div>
    </div>
  );
}