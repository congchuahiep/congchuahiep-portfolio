import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
	integrations: [mdx(), react()],
	// Adapter chỉ dành cho một route động duy nhất (`/api/assistant`); mọi trang
	// khác vẫn được prerender như cũ.
	adapter: vercel(),
	vite: {
		server: {
			allowedHosts: ["jkvks-14-187-140-59.free.pinggy.net"],
		},
		plugins: [tailwindcss()],
	},
});
