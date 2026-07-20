import { z } from "zod";

export const signInSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

export const signUpSchema = signInSchema.extend({
    name: z.string().min(1).max(100).optional(),
});

export const scheduleCellSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(1).max(100),
    section: z.string().max(50).nullable().optional(),
    room: z.string().max(100).nullable().optional(),
    color: z.string().max(50).nullable().optional(),
    row: z.number().int().min(0).max(23),
    col: z.number().int().min(0).max(6),
});

export const updateScheduleSchema = z.array(scheduleCellSchema);

export const updatePrefsSchema = z.object({
    courseCodes: z.array(z.string()).default([]),
    startTime: z
        .string()
        .regex(/^\d{2}:\d{2}$/, "startTime must be HH:MM")
        .default("08:40"),
    rows: z.number().int().min(1).max(24).default(12),
});

export const upsertExamSchema = z.object({
    courseExam: z.string().min(1),
    startTime: z.string(),
    classrooms: z.string(),
    isFinal: z.boolean(),
});

/**
 * Body for the admin /exams/upsert route, mirroring the legacy
 * `examlist/main.py` flow which separates midterms and finals.
 */
export const upsertExamsSchema = z.object({
    midterms: z.array(upsertExamSchema).optional().default([]),
    finals: z.array(upsertExamSchema).optional().default([]),
});

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type ScheduleCellInput = z.infer<typeof scheduleCellSchema>;
export type UpdatePrefsInput = z.infer<typeof updatePrefsSchema>;
export type UpsertExamInput = z.infer<typeof upsertExamSchema>;
export type UpsertExamsInput = z.infer<typeof upsertExamsSchema>;