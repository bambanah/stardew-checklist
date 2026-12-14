import solid from "@solidjs/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [solid(), tailwindcss()],
	resolve: {
		tsconfigPaths: true,
	},
	server: {
		port: 3000,
	},
	build: {
		target: "esnext",
	},
});
