import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type { ScheduleCellInput, UpdatePrefsInput } from "@scheduler/shared/validation";

export const useSchedule = () =>
    useQuery({ queryKey: ["schedule"], queryFn: api.getSchedule });

export const usePrefs = () =>
    useQuery({ queryKey: ["prefs"], queryFn: api.getPrefs });

export const useExams = () =>
    useQuery({ queryKey: ["exams"], queryFn: api.getExams });

export const useExamsMeta = () =>
    useQuery({ queryKey: ["exams-meta"], queryFn: api.getExamsMeta });

export const useUpdateSchedule = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (cells: ScheduleCellInput[]) => api.putSchedule(cells),
        onSuccess: () => qc.invalidateQueries({ queryKey: ["schedule"] }),
    });
};

export const useUpdatePrefs = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (prefs: UpdatePrefsInput) => api.putPrefs(prefs),
        onSuccess: () => qc.invalidateQueries({ queryKey: ["prefs"] }),
    });
};