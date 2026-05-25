import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import graphQL from "../utils/graphQLFetch";
import {
  ItemUpdatesQuery,
  CreateUpdateMutation,
  CreateUpdateReplyMutation,
  BoardUsersQuery,
} from "../utils/queries";

export type UpdateCreator = {
  id: string;
  name: string;
};

export type UpdateReply = {
  id: string;
  body: string;
  text_body: string;
  created_at: string;
  creator: UpdateCreator;
};

export type ItemUpdate = {
  id: string;
  body: string;
  text_body: string;
  created_at: string;
  creator: UpdateCreator;
  replies: UpdateReply[];
};

export type BoardUser = {
  id: string;
  name: string;
};

export type Mention = {
  id: string;
  type: "User" | "Team";
};

type ItemUpdatesResponse = {
  data: {
    items: { updates: ItemUpdate[] }[];
  };
};

type BoardUsersResponse = {
  data: {
    boards: { subscribers: BoardUser[] }[];
  };
};

const useItemUpdates = (itemId: string | undefined, boardId: string | undefined) => {
  const queryClient = useQueryClient();

  const query = useQuery<ItemUpdate[]>({
    queryKey: ["item-updates", itemId],
    enabled: !!itemId,
    queryFn: async () => {
      const res = await graphQL(ItemUpdatesQuery, {
        itemId,
        limit: 50,
        page: 1,
      });
      if (!res.ok) throw new Error("Failed to fetch updates");
      const json = (await res.json()) as ItemUpdatesResponse;
      return json.data.items[0]?.updates ?? [];
    },
  });

  const usersQuery = useQuery<BoardUser[]>({
    queryKey: ["board-users", boardId],
    enabled: !!boardId,
    queryFn: async () => {
      const res = await graphQL(BoardUsersQuery, { boardId });
      if (!res.ok) throw new Error("Failed to fetch board users");
      const json = (await res.json()) as BoardUsersResponse;
      return json.data.boards[0]?.subscribers ?? [];
    },
  });

  const createUpdate = useMutation({
    mutationFn: async ({
      body,
      mentions,
    }: {
      body: string;
      mentions?: Mention[];
    }) => {
      const variables: Record<string, any> = { itemId, body };
      if (mentions?.length) {
        variables.mentionsList = mentions.map((m) => ({
          id: Number(m.id),
          type: m.type,
        }));
      }
      const res = await graphQL(CreateUpdateMutation, variables);
      if (!res.ok) throw new Error("Failed to create update");
      const json = (await res.json()) as { errors?: { message: string }[] };
      if (json.errors?.length) throw new Error(json.errors[0]?.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["item-updates", itemId] });
    },
  });

  const createReply = useMutation({
    mutationFn: async ({
      updateId,
      body,
      mentions,
    }: {
      updateId: string;
      body: string;
      mentions?: Mention[];
    }) => {
      const variables: Record<string, any> = { itemId, body, parentId: updateId };
      if (mentions?.length) {
        variables.mentionsList = mentions.map((m) => ({
          id: Number(m.id),
          type: m.type,
        }));
      }
      const res = await graphQL(CreateUpdateReplyMutation, variables);
      if (!res.ok) throw new Error("Failed to create reply");
      const json = (await res.json()) as { errors?: { message: string }[] };
      if (json.errors?.length) throw new Error(json.errors[0]?.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["item-updates", itemId] });
    },
  });

  return {
    updates: query.data ?? [],
    users: usersQuery.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    createUpdate,
    createReply,
  };
};

export default useItemUpdates;
