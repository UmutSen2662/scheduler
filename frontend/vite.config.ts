import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { resolve } from "node:path";

export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
        VitePWA({
            registerType: "autoUpdate",
            includeAssets: ["favicon.png"],
            manifest: {
                name: "Scheduler",
                short_name: "Scheduler",
                description: "METU NCC course scheduling and exam tracking",
                theme_color: "#0f172a",
                background_color: "#0f172a",
                display: "standalone",
                start_url: "/",
                icons: [
                    {
                        src: "scheduler-any.png",
                        sizes: "512x512",
                        type: "image/png",
                    },
                    {
                        src: "scheduler-maskable.png",
                        sizes: "512x512",
                        type: "image/png",
                        purpose: "maskable",
                    },
                ],
            },
            workbox: {
                navigateFallback: "/index.html",
                runtimeCaching: [
                    {
                        urlPattern: /^\/api\/(exams|health)/,
                        handler: "NetworkFirst",
                        options: { cacheName: "exams" },
                    },
                    {
                        urlPattern: /^\/api\//,
                        handler: "NetworkFirst",
                        options: { cacheName: "api" },
                    },
                ],
            },
        }),
    ],
    resolve: {
        alias: {
            "@": resolve(__dirname, "src"),
        },
    },
    server: {
        port: 5173,
        proxy: {
            "/api": {
                target: "http://localhost:3000",
                changeOrigin: true,
            },
        },
    },
    build: {
        outDir: "dist",
        sourcemap: true,
    },
});