"use client";

import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function useCitations(projectId: string) {
  const { data, error, isLoading, mutate } = useSWR(
    `/api/projects/${projectId}/citations`,
    fetcher
  );

  return {
    citations: data || [],
    isLoading,
    isError: error,
    mutate,
  };
}
