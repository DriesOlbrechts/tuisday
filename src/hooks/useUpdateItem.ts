import { useMutation, useQueryClient } from "@tanstack/react-query";
import graphQL from "../utils/graphQLFetch";
import { ChangeColumnValueMutation } from "../utils/queries";

export type ColumnUpdate = {
  columnId: string;
  type: string;
  value: string; // the new value (raw string from form)
};

type UpdateItemArgs = {
  boardId: string;
  itemId: string;
  nameChanged: boolean;
  newName: string;
  columnUpdates: ColumnUpdate[];
};

const useUpdateItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      boardId,
      itemId,
      nameChanged,
      newName,
      columnUpdates,
    }: UpdateItemArgs) => {
      const mutations: Promise<Response>[] = [];

      // Update item name if it changed
      if (nameChanged) {
        mutations.push(
          graphQL(ChangeColumnValueMutation, {
            boardId,
            itemId,
            columnId: "name",
            value: newName,
          }),
        );
      }

      // Update each changed column in parallel
      for (const update of columnUpdates) {
        mutations.push(
          graphQL(ChangeColumnValueMutation, {
            boardId,
            itemId,
            columnId: update.columnId,
            value: update.value,
          }),
        );
      }

      const responses = await Promise.all(mutations);

      // Check for errors
      for (const res of responses) {
        if (!res.ok) {
          throw new Error(`Monday API error: ${res.statusText}`);
        }
        const json = (await res.json()) as { errors?: { message: string }[] };
        if (json.errors?.length) {
          throw new Error(json.errors?.[0]?.message ?? "Unknown API error");
        }
      }
    },
    onSuccess: () => {
      // Invalidate board query so table refreshes
      queryClient.invalidateQueries({ queryKey: ["board"] });
    },
  });
};

export default useUpdateItem;
