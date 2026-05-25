import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { MondayBoardByIdQuery } from "../utils/queries";
import graphQL from "../utils/graphQLFetch";
import { useBoard } from "../contexts/board/BoardContext";
import { useEffect, useMemo } from "react";
import type { DataResponse } from "../types/monday";

// Re-export all types for backward compatibility
export type {
  ColumnType,
  StatusColumnSettings,
  ColumnDefExtrasByType,
  ColumnDef,
  Duration,
  LinkedItem,
  ColumnValueByType,
  ColumnValue,
  Item,
  ItemsPage,
  Board,
  DataResponse,
} from "../types/monday";

const useMondayBoard = () => {
  const { board } = useBoard();
  const query = useInfiniteQuery<DataResponse, Error>({
    queryKey: ["board"],
    enabled: !!board?.id,
    queryFn: async ({ pageParam }): Promise<DataResponse> => {
      // board Id is defined here because enabled guards it

      const cursor = typeof pageParam === "string" ? pageParam : undefined;
      const withCursor = !!cursor;

      const res = await graphQL(
        MondayBoardByIdQuery(withCursor),
        withCursor
          ? { id: board!.id, limit: 200, cursor }
          : { id: board!.id, limit: 300 },
      );
      if (!res.ok) {
        throw new Error("Monday API Error");
      }
      const data = await res.json();
      return data as DataResponse;
    },
    initialPageParam: null,
    getNextPageParam: (lastPage) => {
      return lastPage.data?.boards?.[0]?.items_page.cursor;
    },
  });

  const data = useMemo(() => {
    const pages = query.data?.pages ?? [];
    const firstBoard = pages[0]?.data?.boards?.[0];
    if (!firstBoard) return undefined;

    const allItems = pages.flatMap(
      (page) => page.data?.boards?.[0]?.items_page.items ?? [],
    );

    return {
      ...firstBoard,
      items_page: {
        ...firstBoard.items_page,
        items: allItems,
        cursor:
          pages[pages.length - 1]?.data?.boards?.[0]?.items_page.cursor ?? null,
      },
    };
  }, [query.data?.pages]);

  useEffect(() => {
    if (query.hasNextPage && !query.isFetchingNextPage) {
      query.fetchNextPage();
    }
  }, [query.data?.pages]);

  return {
    data,
    status: query.status,
    error: query.error,
    isFetching: query.isFetching,
  };
};

export default useMondayBoard;
