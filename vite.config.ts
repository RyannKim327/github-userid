import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig, type Connect, type Plugin } from "vite";
import { handleCard, handleProfile } from "./server/handler.ts";

function ghidApi(): Plugin {
  const register = (middlewares: Connect.Server) => {
    middlewares.use("/api/card", (req, res) => {
      void handleCard(req, res);
    });
    middlewares.use("/api/profile", (req, res) => {
      void handleProfile(req, res);
    });
  };

  return {
    name: "ghid-api",
    configureServer(server) {
      register(server.middlewares);
    },
    configurePreviewServer(server) {
      register(server.middlewares);
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  base: command === "build" ? "/github-userid/" : "/",
  plugins: [react(), babel({ presets: [reactCompilerPreset()] }), ghidApi()],
}));
