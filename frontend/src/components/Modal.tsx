import { useEffect, type ReactNode } from "react";

export function Modal({
    title,
    onClose,
    children,
}: {
    title: ReactNode;
    onClose: () => void;
    children: ReactNode;
}) {
    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            if (e.key === "Escape") onClose();
        }
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            onClick={onClose}
        >
            <div
                className="w-full max-w-md rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold">{title}</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-[var(--color-muted)] hover:text-[var(--color-text)]"
                        aria-label="close"
                    >
                        ✕
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}