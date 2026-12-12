import React, { createContext, useContext, useState } from "react";
import { loginUser, registerUser } from "../services/api";

export const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const decodeJwtPayload = (token) => {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return {};
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("gamestore_user");
      const parsed = saved ? JSON.parse(saved) : null;
      if (parsed && parsed.role) return parsed;

      const savedToken = localStorage.getItem("gamestore_token");
      if (savedToken) {
        const claims = decodeJwtPayload(savedToken);
        if (claims.sub) {
          return {
            name: claims.name || claims.sub.split("@")[0],
            email: claims.sub,
            role: claims.role || "ROLE_USER",
          };
        }
      }
      return null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem("gamestore_token") || null);

  const saveSession = (authData) => {
    const jwt = authData.token || authData.accessToken;
    const claims = jwt ? decodeJwtPayload(jwt) : {};
    const rawUser = authData.user || authData;

    const email = rawUser.email || claims.sub || "";
    const role = rawUser.role || claims.role || "ROLE_USER";
    const name = rawUser.name || rawUser.nombre || claims.name || (email ? email.split("@")[0] : "Usuario");

    const userData = {
      id: rawUser.id || claims.id,
      name,
      email,
      role,
    };

    setToken(jwt);
    setUser(userData);
    localStorage.setItem("gamestore_token", jwt);
    localStorage.setItem("gamestore_user", JSON.stringify(userData));
    return userData;
  };

  const login = async (email, password) => {
    const data = await loginUser(email, password);
    const userData = saveSession(data);
    return { ...data, user: userData, role: userData.role };
  };

  const register = async (name, email, password) => {
    const data = await registerUser(name, email, password);
    const userData = saveSession(data);
    return { ...data, user: userData, role: userData.role };
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("gamestore_token");
    localStorage.removeItem("gamestore_user");
  };

  const isAdmin = user?.role === "ROLE_ADMIN" || user?.role === "ADMIN";
  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated, isAdmin, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};