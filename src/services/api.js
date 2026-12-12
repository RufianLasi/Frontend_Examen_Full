import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("gamestore_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const loginUser = async (email, password) => {
  try {
    const { data } = await api.post("/auth/login", { email, password });
    return data || {};
  } catch (err) {
    const status = err.response?.status;
    const msg = err.response?.data?.error;
    throw new Error(msg || `Error ${status}: Acceso denegado o credenciales inválidas`);
  }
};

export const registerUser = async (name, email, password) => {
  try {
    const { data } = await api.post("/auth/register", { name, email, password });
    return data || {};
  } catch (err) {
    const status = err.response?.status;
    const msg = err.response?.data?.error;
    throw new Error(msg || `Error ${status}: Error al registrar usuario`);
  }
};

export const getGames = async () => {
  try {
    const { data } = await api.get("/games");
    return data;
  } catch {
    throw new Error("Error al cargar videojuegos");
  }
};

export const createGame = async (gameData) => {
  try {
    const { data } = await api.post("/games", gameData);
    return data;
  } catch {
    throw new Error("No autorizado o error al crear juego");
  }
};

export const updateGame = async (id, gameData) => {
  try {
    const { data } = await api.put(`/games/${id}`, gameData);
    return data;
  } catch {
    throw new Error("No autorizado o error al actualizar juego");
  }
};

export const deleteGame = async (id) => {
  try {
    await api.delete(`/games/${id}`);
  } catch {
    throw new Error("No autorizado o error al eliminar juego");
  }
};

export const createOrder = async (orderData) => {
  try {
    const { data } = await api.post("/orders", orderData);
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Error al procesar la compra");
  }
};

export const getOrders = async () => {
  try {
    const { data } = await api.get("/orders");
    return data;
  } catch {
    throw new Error("Error al cargar órdenes");
  }
};