import { type Duration, type Item } from "../types/monday";

const collectSprints = (items: Item[]) => {
  const sprintColumnValues = items.map((item) => {
    return item.column_values.find((columnValue) => {
      return (
        columnValue.type === "board_relation" &&
        columnValue.column.title.toLowerCase() === "sprint"
      );
    });
  });

  const sprintObjects = sprintColumnValues.map((sprintColumn) => {
    if (sprintColumn?.type !== "board_relation") return;
    const linkedSprintItems = sprintColumn.linked_items?.map((linkedItem) => {
      return {
        name: linkedItem.name,
        duration: linkedItem.column_values?.filter(
          (cv) => cv.from && cv.to,
        )[0],
      };
    });
    return linkedSprintItems?.find(
      (candidate) => candidate.name && candidate.duration,
    );
  });

  return sprintObjects;
};

const findActiveSprint = (
  sprints?: ({ name: string; duration: Duration | undefined } | undefined)[],
) => {
  return sprints?.find((sprint) => {
    if (!sprint?.duration?.from || !sprint.duration.to) return false;
    const fromTimestamp = new Date(sprint.duration.from).getTime();
    const toTimestamp = new Date(sprint.duration.to).getTime();
    const now = Date.now();
    return fromTimestamp < now && now < toTimestamp;
  });
};

export { collectSprints, findActiveSprint };
