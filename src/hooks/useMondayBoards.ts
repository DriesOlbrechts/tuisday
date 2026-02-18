import { useQuery } from "@tanstack/react-query";
import { MondayBoardsQuery } from "../utils/queries";
import graphQL from "../utils/graphQLFetch";

type MondayBoard = {
  id: string;
  name: string;
};

type MondayBoardResponse = {
  data: {
    boards: MondayBoard[];
  };
};

const getBoards = async (): Promise<MondayBoardResponse> => {
  const res = await graphQL(MondayBoardsQuery);
  if (!res.ok) {
    throw new Error("Monday API Error");
  }
  const data = await res.json();
  return data as MondayBoardResponse;
};

const useMondayBoards = () => {
  const query = useQuery<MondayBoardResponse, Error, MondayBoard[] | undefined>(
    {
      queryKey: ["boards"],
      queryFn: getBoards,
      select: (data) => {
        if (!data.data) return undefined;
        return data.data.boards.filter((item: any) => {
          return !(item.name as string).startsWith("Subitems");
        });
      },
    },
  );

  return {
    data: query.data,
    status: query.status,
  };
};

export default useMondayBoards;
