import { type Duration, type Item } from "../hooks/useMondayBoard";

const collectSprints = (items: Item[]) => {
  const sprints = items.map((item) => {
    return item.column_values.find((i) => {
      return (
        i.type === "board_relation" && i.column.title.toLowerCase() === "sprint"
      );
    });
  });

  const sprintObjects = sprints.map((sprint) => {
    if (sprint?.type !== "board_relation") return;
    const sprintValue = sprint.linked_items?.map((item) => {
      return {
        name: item.name,
        duration: item.column_values?.filter(
          (value) => value.from && value.to,
        )[0],
      };
    });
    return sprintValue?.find((value) => value.name && value.duration);
  });

  return sprintObjects;
};

const findActiveSprint = (
  sprints?: ({ name: string; duration: Duration | undefined } | undefined)[],
) => {
  const active = sprints?.find((sprint) => {
    if (!sprint?.duration?.from || !sprint.duration.to) return;
    const fromTimestamp = new Date(sprint.duration.from).getTime();
    const toTimestamp = new Date(sprint.duration.to).getTime();
    const now = Date.now();

    const isBetween = fromTimestamp < now && now < toTimestamp;

    if (!isBetween) {
      return false;
    }
    return true;
  });
  return active;
};

export { collectSprints, findActiveSprint };
