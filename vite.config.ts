import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Această linie permite expunerea în rețea
    port: 5173, // Poți schimba portul dacă dorești
  },
});
