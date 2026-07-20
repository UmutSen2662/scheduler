import { useMemo, useState, type FormEvent } from "react";
import type { UpsertExamInput, UpdatePrefsInput } from "@scheduler/shared/validation";
import { useExams, useExamsMeta, usePrefs, useUpdatePrefs } from "@/lib/query";

const COURSE_CODE_RE = /([A-Z]{3,4})\s?(\d{3,4})/g;

function filterByTags(exams: UpsertExamInput[], tags: string[]) {
    const set = new Set(tags.map((t) => t.replace(/\s+/g, "")));
    return exams.filter((e) =>
        Array.from(e.courseExam.matchAll(COURSE_CODE_RE)).some(
            (m) => set.has(`${m[1]}${m[2]}`) || set.has(`${m[1]} ${m[2]}`),
        ),
    );
}

function formatRelative(ts: number | null): string {
    if (ts == null) return "Updated date unknown";
    const now = Date.now();
    const diff = now - ts;
    const days = Math.floor(diff / 86_400_000);
    if (days >= 2) return `Updated ${days} days ago`;
    const hours = Math.floor(diff / 3_600_000);
    return hours > 0 ? `Updated ${hours} hours ago` : "Updated recently";
}

export function Component() {
    const { data: exams } = useExams();
    const { data: meta } = useExamsMeta();
    const { data: prefs } = usePrefs();
    const updatePrefs = useUpdatePrefs();

    const tags = prefs?.courseCodes ?? [];
    const [input, setInput] = useState("");

    const filtered = useMemo(
        () => filterByTags(exams ?? [], tags),
        [exams, tags],
    );

    function addTag(e: FormEvent) {
        e.preventDefault();
        if (!prefs) return;
        const matches = Array.from(
            input.matchAll(/([A-Z]{3,4})\s?(\d{3,4})/g),
        );
        if (matches.length === 0) {
            setInput("");
            return;
        }
        const existing = new Set(tags);
        for (const m of matches) existing.add(`${m[1]} ${m[2]}`);
        const next: UpdatePrefsInput = {
            ...prefs,
            courseCodes: Array.from(existing),
        };
        updatePrefs.mutate(next);
        setInput("");
    }

    function removeTag(tag: string) {
        if (!prefs) return;
        const next: UpdatePrefsInput = {
            ...prefs,
            courseCodes: tags.filter((t) => t !== tag),
        };
        updatePrefs.mutate(next);
    }

    return (
        <div className="flex flex-col gap-3">
            <h2 className="m-0 text-lg font-semibold">Exams</h2>

            <form onSubmit={addTag} className="flex gap-2">
                <input
                    type="text"
                    placeholder="Add course codes (e.g. COMS 110)"
                    value={input}
                    onChange={(e) => setInput(e.target.value.toUpperCase())}
                    className="flex-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]"
                />
                <button
                    type="submit"
                    className="rounded-md bg-[var(--color-accent)] px-4 py-2 text-sm font-medium text-white"
                >
                    Add
                </button>
            </form>

            {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                        <span
                            key={tag}
                            className="flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs"
                        >
                            {tag}
                            <button
                                type="button"
                                onClick={() => removeTag(tag)}
                                className="ml-1 text-[var(--color-muted)] hover:text-[var(--color-danger)]"
                                aria-label={`remove ${tag}`}
                            >
                                ✕
                            </button>
                        </span>
                    ))}
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                    <thead>
                        <tr className="border-b border-[var(--color-border)] text-left text-[var(--color-muted)]">
                            <th className="py-2 pr-4">Course</th>
                            <th className="py-2 pr-4">In</th>
                            <th className="py-2 pr-4">Gap</th>
                            <th className="py-2 pr-4">When</th>
                            <th className="py-2">Where</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.length === 0 && (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="py-6 text-center text-[var(--color-muted)]"
                                >
                                    No exams match your tags. Add course codes above.
                                </td>
                            </tr>
                        )}
                        {filtered.map((exam) => {
                            const when = new Date(exam.startTime);
                            const dayMs = when.getTime() - (when.getTime() % 86_400_000);
                            return (
                                <tr
                                    key={exam.courseExam + exam.startTime}
                                    className="border-b border-[var(--color-border)]/40"
                                >
                                    <td className="py-2 pr-4 font-medium">
                                        {exam.courseExam}
                                    </td>
                                    <td className="py-2 pr-4">
                                        {Math.max(
                                            0,
                                            Math.floor(
                                                dayMs / 86_400_000 -
                                                    Math.floor(Date.now() / 86_400_000),
                                            ),
                                        )}
                                    </td>
                                    <td className="py-2 pr-4">—</td>
                                    <td className="py-2 pr-4 whitespace-nowrap">
                                        {when.toLocaleString(undefined, {
                                            dateStyle: "medium",
                                            timeStyle: "short",
                                        })}
                                    </td>
                                    <td className="py-2">{exam.classrooms}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <p className="text-center text-xs text-[var(--color-muted)]">
                Notice: exam data may lag the CET system.{" "}{formatRelative(meta ?? null)}
            </p>
        </div>
    );
}