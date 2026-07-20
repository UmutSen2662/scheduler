import type { ScheduleCellInput, UpsertExamInput, UpdatePrefsInput } from "@scheduler/shared/validation";

export class ApiError extends Error {
    constructor(
        message: string,
        public status: number,
    ) {
        super(message);
        this.name = "ApiError";
    }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(path, {
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...(init?.headers ?? {}),
        },
        ...init,
    });

    if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new ApiError(body.error ?? res.statusText, res.status);
    }

    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
}

export const api = {
    health: () => apiFetch<{ ok: boolean; ts: number }>("/api/health"),

    getSchedule: () =>
        apiFetch<{ schedule: ScheduleCellInput[] }>("/api/schedule").then(
            (r) => r.schedule,
        ),
    putSchedule: (cells: ScheduleCellInput[]) =>
        apiFetch("/api/schedule", {
            method: "PUT",
            body: JSON.stringify(cells),
        }),

    getPrefs: () =>
        apiFetch<{ prefs: UpdatePrefsInput }>("/api/prefs").then(
            (r) => r.prefs,
        ),
    putPrefs: (prefs: UpdatePrefsInput) =>
        apiFetch("/api/prefs", {
            method: "PUT",
            body: JSON.stringify(prefs),
        }),

    getExams: () =>
        apiFetch<{ exams: UpsertExamInput[] }>("/api/exams").then(
            (r) => r.exams,
        ),
    getExamsMeta: () =>
        apiFetch<{ lastUpdated: number | null }>("/api/exams/meta").then(
            (r) => r.lastUpdated ?? null,
        ),
};