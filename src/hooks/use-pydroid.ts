import { useQuery } from "@tanstack/react-query";
import { loadPyodide, type PyodideInterface } from "pyodide";

type UsePydroidResult = {
	pyodide: PyodideInterface | null;
	isLoading: boolean;
	error: Error | null;
};

export function usePydroid(): UsePydroidResult {
	const { data: pyodide, isLoading, error } = useQuery<PyodideInterface, Error>({
		queryKey: ["pyodide"],
		queryFn: async () => {
			return await loadPyodide({
				indexURL: "https://cdn.jsdelivr.net/pyodide/v0.29.0/full/",
			});
		},
		staleTime: Infinity,
		gcTime: Infinity,
		retry: 1,
		refetchOnWindowFocus: false,
		refetchOnMount: false,
		refetchOnReconnect: false,
	});

	return {
		pyodide: pyodide ?? null,
		isLoading,
		error: error ?? null,
	};
}