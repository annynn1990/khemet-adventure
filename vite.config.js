import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The new GitHub repository is expected to be named "khemet-adventure".
// If you choose another repository slug, update the production base below.
export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_ACTIONS ? "/khemet-adventure/" : "/",
});
