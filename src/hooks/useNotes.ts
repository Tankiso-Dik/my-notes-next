import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAllRows, createRow, patchRow, deleteRow, Row } from "../lib/baserow";

export function useRows() {
  return useQuery({ queryKey: ["rows"], queryFn: getAllRows });
}

export function useCreate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Row>) => createRow(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["rows"] }),
  });
}

export function usePatch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Row> }) => patchRow(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["rows"] }),
  });
}

export function useDelete() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteRow(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["rows"] }),
  });
}

