import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "./Modal";

export function OptionsModal({
    startTime,
    rows,
    onSave,
    onClose,
}: {
    startTime: string;
    rows: number;
    onSave: (startTime: string, rows: number) => void;
    onClose: () => void;
}) {
    const [time, setTime] = useState(startTime);
    const [rowCount, setRowCount] = useState(rows);

    useEffect(() => {
        setTime(startTime);
        setRowCount(rows);
    }, [startTime, rows]);

    function submit(e: FormEvent) {
        e.preventDefault();
        onSave(time, rowCount);
        onClose();
    }

    return (
        <Modal title="Options" onClose={onClose}>
            <form onSubmit={submit} className="flex flex-col gap-3">
                <label className="flex flex-col gap-1 text-sm">
                    <span>Start time</span>
                    <input
                        type="time"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        className="rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 outline-none focus:border-[var(--color-accent)]"
                    />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                    <span>Rows ({rowCount})</span>
                    <input
                        type="range"
                        min={4}
                        max={20}
                        value={rowCount}
                        onChange={(e) => setRowCount(Number(e.target.value))}
                        className="w-full"
                    />
                </label>
                <button
                    type="submit"
                    className="mt-2 self-end rounded-md bg-[var(--color-accent)] px-4 py-2 font-medium text-white"
                >
                    Save
                </button>
            </form>
        </Modal>
    );
}