import { useMemo, useState } from "react";
import {
    DndContext,
    PointerSensor,
    TouchSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from "@dnd-kit/core";
import type { ScheduleCellInput } from "@scheduler/shared/validation";
import { EmptyCell, FilledCell } from "@/components/Cell";
import { CellModal } from "@/components/CellModal";
import { OptionsModal } from "@/components/OptionsModal";
import {
    usePrefs,
    useSchedule,
    useUpdateSchedule,
    useUpdatePrefs,
} from "@/lib/query";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

function buildGrid(
    cells: ScheduleCellInput[],
    startTime: string,
    numRows: number,
) {
    const [h, m] = startTime.split(":").map(Number);
    return Array.from({ length: numRows }, (_, r) => {
        const hour = ((r + h) % 24).toString().padStart(2, "0");
        const minute = m.toString().padStart(2, "0");
        return {
            time: `${hour}:${minute}`,
            cells: Array.from({ length: DAYS.length }, (_, c) =>
                cells.find((x) => x.row === r && x.col === c) ?? null,
            ),
        };
    });
}

export function Component() {
    const { data: prefs } = usePrefs();
    const { data: schedule } = useSchedule();
    const updateSchedule = useUpdateSchedule();
    const updatePrefs = useUpdatePrefs();

    const startTime = prefs?.startTime ?? "08:40";
    const numRows = prefs?.rows ?? 12;
    const cells = schedule ?? [];

    const grid = useMemo(
        () => buildGrid(cells, startTime, numRows),
        [cells, startTime, numRows],
    );

    const [modalTarget, setModalTarget] = useState<{
        row: number;
        col: number;
        cell: ScheduleCellInput | null;
    } | null>(null);
    const [showOptions, setShowOptions] = useState(false);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
        useSensor(TouchSensor, {
            activationConstraint: { delay: 120, tolerance: 6 },
        }),
    );

    function onDragEnd(e: DragEndEvent) {
        const { active, over } = e;
        if (!over) return;
        const source = cells.find((c) => c.id === active.id);
        if (!source) return;
        const [rStr, cStr] = over.id.toString().split("-");
        const r = Number(rStr);
        const co = Number(cStr);
        if (Number.isNaN(r) || Number.isNaN(co)) return;
        if (source.row === r && source.col === co) return;
        // Don't allow dropping into an occupied cell — only empty cells are droppable.
        const next = cells.map((c) =>
            c.id === source.id ? { ...c, row: r, col: co } : c,
        );
        updateSchedule.mutate(next);
    }

    function saveCell(cell: ScheduleCellInput) {
        const next = [...cells.filter((c) => c.id !== cell.id), cell];
        updateSchedule.mutate(next);
    }

    function removeCell(id: string) {
        const next = cells.filter((c) => c.id !== id);
        updateSchedule.mutate(next);
    }

    function saveOptions(time: string, rows: number) {
        updatePrefs.mutate({
            courseCodes: prefs?.courseCodes ?? [],
            startTime: time,
            rows,
        });
    }

    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
                <h2 className="m-0 text-lg font-semibold">Schedule</h2>
                <button
                    type="button"
                    onClick={() => setShowOptions(true)}
                    className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-sm hover:bg-[var(--color-surface-2)]"
                >
                    Options
                </button>
            </div>

            <DndContext sensors={sensors} onDragEnd={onDragEnd}>
                <div className="overflow-x-auto">
                    <table className="w-full border-separate border-spacing-1 text-center text-sm">
                        <thead>
                            <tr>
                                <th className="w-14 text-[var(--color-muted)]">Time</th>
                                {DAYS.map((d) => (
                                    <th key={d} className="font-medium text-[var(--color-muted)]">
                                        {d}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {grid.map((row, r) => (
                                <tr key={r}>
                                    <td className="text-xs text-[var(--color-muted)]">
                                        {row.time}
                                    </td>
                                    {row.cells.map((cell, c) =>
                                        cell ? (
                                            <FilledCell
                                                key={cell.id}
                                                cell={cell}
                                                onEdit={() =>
                                                    setModalTarget({
                                                        row: r,
                                                        col: c,
                                                        cell,
                                                    })
                                                }
                                            />
                                        ) : (
                                            <EmptyCell
                                                key={`${r}-${c}`}
                                                row={r}
                                                col={c}
                                                onAdd={() =>
                                                    setModalTarget({
                                                        row: r,
                                                        col: c,
                                                        cell: null,
                                                    })
                                                }
                                            />
                                        ),
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </DndContext>

            {modalTarget && (
                <CellModal
                    target={modalTarget}
                    onSave={saveCell}
                    onDelete={() =>
                        modalTarget.cell?.id && removeCell(modalTarget.cell.id)
                    }
                    onClose={() => setModalTarget(null)}
                />
            )}

            {showOptions && (
                <OptionsModal
                    startTime={startTime}
                    rows={numRows}
                    onSave={saveOptions}
                    onClose={() => setShowOptions(false)}
                />
            )}

            {updateSchedule.isPending && (
                <p className="text-center text-xs text-[var(--color-muted)]">
                    saving…
                </p>
            )}
            {updateSchedule.isError && (
                <p className="text-center text-xs text-[var(--color-danger)]">
                    failed to save: {updateSchedule.error?.message}
                </p>
            )}
        </div>
    );
}