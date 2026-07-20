import { useDraggable, useDroppable } from "@dnd-kit/core";
import type { ScheduleCellInput } from "@scheduler/shared/validation";

export function FilledCell({
    cell,
    onEdit,
}: {
    cell: ScheduleCellInput;
    onEdit: () => void;
}) {
    const { attributes, listeners, setNodeRef, transform, isDragging } =
        useDraggable({ id: cell.id! });

    const style: React.CSSProperties = {
        transform: transform
            ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
            : undefined,
        opacity: isDragging ? 0.4 : 1,
        background: cell.color ?? "var(--color-surface-2)",
        cursor: "grab",
        touchAction: "none",
    };

    return (
        <td
            ref={setNodeRef}
            style={style}
            className="rounded-md border border-[var(--color-border)] p-1.5 align-top"
        >
            <button
                type="button"
                onClick={onEdit}
                {...listeners}
                {...attributes}
                className="flex h-full w-full flex-col gap-0.5 text-left text-[var(--color-text)]"
                style={{ touchAction: "none" }}
            >
                <div className="font-semibold leading-tight">{cell.name}</div>
                {cell.section && (
                    <div className="text-xs opacity-80">{cell.section}</div>
                )}
                {cell.room && (
                    <div className="text-xs opacity-60">{cell.room}</div>
                )}
            </button>
        </td>
    );
}

export function EmptyCell({
    row,
    col,
    onAdd,
}: {
    row: number;
    col: number;
    onAdd: () => void;
}) {
    const { setNodeRef, isOver } = useDroppable({ id: `${row}-${col}` });
    return (
        <td
            ref={setNodeRef}
            onClick={onAdd}
            className={
                "rounded-md border border-[var(--color-border)] p-1.5 text-center align-top transition-colors " +
                (isOver
                    ? "border-[var(--color-accent)] bg-[var(--color-surface-2)]"
                    : "bg-[var(--color-surface)]")
            }
        >
            <span className="text-[var(--color-muted)]">+</span>
        </td>
    );
}