import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./app.css";
import { App } from "./App";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 60_000,
            retry: 1,
            refetchOnWindowFocus: true,
        },
    },
});

const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        children: [
            { index: true, lazy: () => import("@/routes/Schedule") },
            { path: "exams", lazy: () => import("@/routes/Exams") },
        ],
    },
    {
        path: "/login",
        lazy: () => import("@/routes/Login"),
    },
]);

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />
        </QueryClientProvider>
    </StrictMode>,
);
