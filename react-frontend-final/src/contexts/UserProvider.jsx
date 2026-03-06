//UserProvider.jsx

// import { useContext, useState } from "react";
// import { UserContext } from "./UserContext";

// export function UserProvider ({children}) {

//   const initialUser = {
//     isLoggedIn: false,
//     name: '',
//     email: ''
//   };

//   const API_URL = import.meta.env.VITE_API_URL;

//   const [user, setUser] = useState(initialUser);

//   const login = async (email, password) => {
//     //TODO: Implement your login mechanism here.
//   }

//   const logout = async () => {
//     const result = await fetch(`${API_URL}/api/user/logout`, {
//       method: "POST",
//       credentials: "include"
//     });
//     const newUser = { isLoggedIn: false, name: '', email: '' };
//     setUser(newUser);
//     localStorage.setItem("session", JSON.stringify(newUser));
//   }

//   return (
//     <UserContext.Provider value={{user, login, logout}}>
//       {children}
//     </UserContext.Provider>
//   );
// }

// export function useUser () {
//   return useContext(UserContext);
// }

import { useContext, useEffect, useState } from "react";
import { UserContext } from "./UserContext";

export function UserProvider({ children }) {
  const initialUser = {
    isLoggedIn: false,
    username: "",
    email: "",
    role: "",
  };

  const API_URL = import.meta.env.VITE_API_URL;
  const [user, setUser] = useState(initialUser);

  useEffect(() => {
    const saved = localStorage.getItem("session");
    if (saved) {
      setUser(JSON.parse(saved));
    }
  }, []);

  const login = async (email, password) => {
    try {
      const result = await fetch(`${API_URL}/api/user/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      if (!result.ok) return false;

      const profileRes = await fetch(`${API_URL}/api/user/profile`, {
        method: "GET",
        credentials: "include",
      });

      if (!profileRes.ok) return false;

      const profile = await profileRes.json();

      const newUser = {
        isLoggedIn: true,
        username: profile.username,
        email: profile.email,
        role: profile.role,
      };

      setUser(newUser);
      localStorage.setItem("session", JSON.stringify(newUser));
      return true;
    } catch {
      return false;
    }
  };

  const logout = async () => {
    await fetch(`${API_URL}/api/user/logout`, {
      method: "POST",
      credentials: "include",
    });

    const newUser = {
      isLoggedIn: false,
      username: "",
      email: "",
      role: "",
    };

    setUser(newUser);
    localStorage.setItem("session", JSON.stringify(newUser));
  };

  return (
    <UserContext.Provider value={{ user, login, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}