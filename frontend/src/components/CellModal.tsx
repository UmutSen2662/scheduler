import { useEffect, useState, type FormEvent } from "react";
import type { ScheduleCellInput } from "@scheduler/shared/validation";
import { Modal } from "./Modal";

type Target = {
    row: number;
    col: number;
    cell: ScheduleCellInput | null;
};

export function CellModal({
    target,
    onSave,
    onDelete,
    onClose,
}: {
    target: Target;
    onSave: (cell: ScheduleCellInput) => void;
    onDelete: () => void;
    onClose: () => void;
}) {
    const [name, setName] = useState(target.cell?.name ?? "");
    const [section, setSection] = useState(target.cell?.section ?? "");
    const [room, setRoom] = useState(target.cell?.room ?? "");
    const [color, setColor] = useState(target.cell?.color ?? "#3b82f6");

    useEffect(() => {
        setName(target.cell?.name ?? "");
        setSection(target.cell?.section ?? "");
        setRoom(target.cell?.room ?? "");
        setColor(target.cell?.color ?? "#3b82f6");
    }, [target]);

    function submit(e: FormEvent) {
        e.preventDefault();
        if (!name.trim()) return;
        onSave({
            id: target.cell?.id ?? crypto.randomUUID(),
            name: name.trim(),
            section: section.trim() || null,
            room: room.trim() || null,
            color,
            row: target.row,
            col: target.col,
        });
        onClose();
    }

    return (
        <Modal
            title={
                <span>
                    {target.cell ? "Edit course" : "Add course"}{" "}
                    <span className="text-sm font-normal text-[var(--color-muted)]">
                        row {target.row} · col {target.col}
                    </span>
                </span>
            }
            onClose={onClose}
        >
            <form onSubmit={submit} className="flex flex-col gap-3">
                <label className="flex flex-col gap-1 text-sm">
                    <span>Name</span>
                    <input
                        type="text"
                        required
                        autoFocus
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 outline-none focus:border-[var(--color-accent)]"
                    />
                </label>
                <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1 text-sm">
                        <span>Section</span>
                        <input
                            type="text"
                            value={section}
                            onChange={(e) => setSection(e.target.value)}
                            className="rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 outline-none focus:border-[var(--color-accent)]"
                        />
                    </label>
                    <label className="flex flex-col gap-1 text-sm">
                        <span>Room</span>
                        <input
                            type="text"
                            value={room}
                            onChange={(e) => setRoom(e.target.value)}
                            className="rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 outline-none focus:border-[var(--color-accent)]"
                        />
                    </label>
                </div>
                <label className="flex flex-col gap-1 text-sm">
                    <span>Color</span>
                    <input
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        className="h-10 w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg)]"
                    />
                </label>
                <div className="flex justify-between gap-2 pt-2">
                    {target.cell ? (
                        <button
                            type="button"
                            onClick={() => {
                                onDelete();
                                onClose();
                            }}
                            className="rounded-md border border-[var(--color-danger)] px-3 py-2 text-sm text-[var(--color-danger)] hover:bg-[var(--color-danger)] hover:text-white"
                        >
                            Delete
                        </button>
                    ) : (
                        <span />
                    )}
                    <button
                        type="submit"
                        className="rounded-md bg-[var(--color-accent)] px-4 py-2 font-medium text-white"
                    >
                        Save
                    </button>
                </div>
            </form>
        </Modal>
    );
}