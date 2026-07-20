import { Navigate, Outlet, useNavigate } from "react-router-dom";
import { authClient, useSession } from "@/lib/auth";
import { Header } from "@/components/Header";

export function App() {
    const { data: session, isPending } = useSession();
    const navigate = useNavigate();

    if (isPending) {
        return (
            <div className="flex min-h-dvh items-center justify-center text-muted">
                Loading…
            </div>
        );
    }

    if (!session) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-4 px-4 py-6">
            <Header
                session={session}
                onSignOut={async () => {
                    await authClient.signOut();
                    navigate("/login", { replace: true });
                }}
            />
            <main className="flex-1">
                <Outlet />
            </main>
            <footer className="text-center text-xs text-muted">
                <a
                    href="https://github.com/UmutSen2662/scheduler"
                    target="_blank"
                    rel="noreferrer"
                >
                    GitHub
                </a>
            </footer>
        </div>
    );
}