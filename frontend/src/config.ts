// Backend API address. Set VITE_API_BASEURL in frontend/.env to change it.
export const API_BASE: string = (
  import.meta.env.VITE_API_BASEURL || "http://localhost:10000"
).replace(/\/+$/, "");
