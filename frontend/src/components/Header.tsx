import { Link, useLocation } from "react-router-dom";

type Session = { user: { email?: string | null; name?: string | null } };

export function Header({
    session,
    onSignOut,
}: {
    session: Session | null;
    onSignOut: () => void;
}) {
    const location = useLocation();
    const name = session?.user?.email ?? session?.user?.name ?? "me";

    return (
        <header className="flex items-center justify-between gap-4">
            <div className="flex items-baseline gap-4">
                <Link to="/" className="text-xl font-semibold no-underline">
                    Scheduler
                </Link>
                <nav className="flex gap-3 text-sm text-[var(--color-muted)]">
                    <Link
                        to="/"
                        className={
                            location.pathname === "/"
                                ? "text-[var(--color-text)] underline"
                                : ""
                        }
                    >
                        schedule
                    </Link>
                    <Link
                        to="/exams"
                        className={
                            location.pathname === "/exams"
                                ? "text-[var(--color-text)] underline"
                                : ""
                        }
                    >
                        exams
                    </Link>
                </nav>
            </div>
            <div className="flex items-center gap-3 text-sm">
                <span className="hidden text-[var(--color-muted)] sm:inline">
                    {name}
                </span>
                <button
                    type="button"
                    onClick={onSignOut}
                    className="rounded-md border border-[var(--color-border)] px-3 py-1 hover:bg-[var(--color-surface-2)]"
                >
                    Sign out
                </button>
            </div>
        </header>
    );
}