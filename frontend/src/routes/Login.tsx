import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { authClient, useSession } from "@/lib/auth";

export function Component() {
    const { data: session, isPending } = useSession();
    const navigate = useNavigate();
    const [mode, setMode] = useState<"signin" | "signup">("signin");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (!isPending && session) navigate("/", { replace: true });
    }, [isPending, session, navigate]);

    async function onSubmit(e: FormEvent) {
        e.preventDefault();
        setBusy(true);
        setError(null);
        try {
            const res =
                mode === "signin"
                    ? await authClient.signIn.email({ email, password })
                    : await authClient.signUp.email({ email, password, name });
            if (res.error) {
                setError(res.error.message ?? "auth failed");
            } else {
                navigate("/", { replace: true });
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "auth failed");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-4">
            <h1 className="mb-6 text-center text-2xl font-semibold">
                Scheduler
            </h1>
            <form onSubmit={onSubmit} className="flex flex-col gap-3">
                {mode === "signup" && (
                    <input
                        type="text"
                        placeholder="name (optional)"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 outline-none focus:border-[var(--color-accent)]"
                    />
                )}
                <input
                    type="email"
                    placeholder="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 outline-none focus:border-[var(--color-accent)]"
                />
                <input
                    type="password"
                    placeholder="password (min 8)"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 outline-none focus:border-[var(--color-accent)]"
                />
                {error && (
                    <p className="text-sm text-[var(--color-danger)]">{error}</p>
                )}
                <button
                    type="submit"
                    disabled={busy}
                    className="rounded-md bg-[var(--color-accent)] px-3 py-2 font-medium text-white disabled:opacity-50"
                >
                    {mode === "signin" ? "Sign in" : "Create account"}
                </button>
            </form>
            <p className="mt-4 text-center text-sm text-[var(--color-muted)]">
                {mode === "signin" ? (
                    <>
                        no account?{" "}
                        <button
                            type="button"
                            onClick={() => setMode("signup")}
                            className="underline"
                        >
                            sign up
                        </button>
                    </>
                ) : (
                    <>
                        already have an account?{" "}
                        <button
                            type="button"
                            onClick={() => setMode("signin")}
                            className="underline"
                        >
                            sign in
                        </button>
                    </>
                )}
            </p>
        </div>
    );
}