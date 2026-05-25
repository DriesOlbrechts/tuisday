import { TextAttributes } from "@opentui/core";
import { getTheme } from "../../utils/theme";
import { formatDate } from "../../utils/dateFormat";
import type { ItemUpdate } from "../../hooks/useItemUpdates";
import type { ReactNode } from "react";

const theme = getTheme();

type UpdateBrowseListProps = {
  updates: ItemUpdate[];
  scrollIndex: number;
  expandedId: string | null;
  formFocused: boolean | undefined;
  lockKeybinds: boolean | undefined;
  renderHighlightedText: (text: string, key?: string) => ReactNode;
};

const UpdateBrowseList = ({
  updates,
  scrollIndex,
  expandedId,
  formFocused,
  lockKeybinds,
  renderHighlightedText,
}: UpdateBrowseListProps) => {
  const getTextContent = (update: { text_body: string; body: string }) =>
    update.text_body;

  const selectedUpdate = updates[scrollIndex];
  const isExpanded = selectedUpdate ? expandedId === selectedUpdate.id : false;

  const aboveItems = updates.slice(Math.max(0, scrollIndex - 3), scrollIndex);
  const belowItems = updates.slice(scrollIndex + 1, scrollIndex + 4);

  return (
    <box flexDirection="column" flexGrow={1} overflow="hidden">
      {/* Items above */}
      {aboveItems.map((update) => {
        const textContent = getTextContent(update);
        const hasReplies = update.replies.length > 0;
        return (
          <box
            key={update.id}
            height={1}
            overflow="hidden"
            flexDirection="row"
            gap={1}
          >
            <text fg={theme.dimmed}>{"  "}●</text>
            <text fg={theme.dimmed}>{update.creator.name}</text>
            <text fg={theme.dimmed}>{formatDate(update.created_at)}</text>
            {hasReplies && (
              <text fg={theme.dimmed}>[{update.replies.length}]</text>
            )}
            <text fg={theme.dimmed}>
              {textContent.replace(/\n/g, " ").slice(0, 60)}
            </text>
          </box>
        );
      })}

      {/* Separator above selected */}
      {aboveItems.length > 0 && (
        <box height={1} flexShrink={0}>
          <text fg={theme.dimmed}>
            {"  "}
            {"─".repeat(60)}
          </text>
        </box>
      )}

      {/* Selected item — full detail in scrollbox */}
      {selectedUpdate && (
        <box flexDirection="column" flexGrow={1} overflow="hidden">
          {/* Selected header */}
          <box
            flexDirection="row"
            gap={1}
            height={1}
            overflow="hidden"
            flexShrink={0}
          >
            <text fg={theme.primary} attributes={TextAttributes.BOLD}>
              {"▶"}
            </text>
            <text fg={theme.secondary} attributes={TextAttributes.BOLD}>
              {selectedUpdate.creator.name}
            </text>
            <text fg={theme.dimmed}>
              {formatDate(selectedUpdate.created_at)}
            </text>
            {selectedUpdate.replies.length > 0 && (
              <text fg={theme.dimmed}>
                [{selectedUpdate.replies.length} replies]
              </text>
            )}
            {selectedUpdate.replies.length > 0 && !isExpanded && (
              <text fg={theme.dimmed}>(e: show replies)</text>
            )}
            {isExpanded && <text fg={theme.dimmed}>(e: hide replies)</text>}
          </box>
          {/* Body + replies in scrollbox */}
          <scrollbox
            scrollY
            focused={formFocused && !lockKeybinds}
            flexGrow={1}
          >
            <box flexDirection="column" paddingLeft={3}>
              {renderHighlightedText(getTextContent(selectedUpdate))}
              {/* Replies when expanded */}
              {isExpanded && selectedUpdate.replies.length > 0 && (
                <box flexDirection="column" paddingTop={1}>
                  <text fg={theme.dimmed}>
                    {"─".repeat(40)} replies {"─".repeat(10)}
                  </text>
                  {selectedUpdate.replies.map((reply) => {
                    const replyText = getTextContent(reply);
                    return (
                      <box
                        key={reply.id}
                        flexDirection="column"
                        paddingLeft={1}
                        paddingTop={1}
                      >
                        <box flexDirection="row" gap={1} height={1}>
                          <text fg={theme.secondary}>{reply.creator.name}</text>
                          <text fg={theme.dimmed}>
                            {formatDate(reply.created_at)}
                          </text>
                        </box>
                        {renderHighlightedText(replyText, reply.id)}
                      </box>
                    );
                  })}
                </box>
              )}
            </box>
          </scrollbox>
        </box>
      )}

      {/* Separator below selected */}
      {belowItems.length > 0 && (
        <box height={1} flexShrink={0}>
          <text fg={theme.dimmed}>
            {"  "}
            {"─".repeat(60)}
          </text>
        </box>
      )}

      {/* Items below */}
      {belowItems.map((update) => {
        const textContent = getTextContent(update);
        const hasReplies = update.replies.length > 0;
        return (
          <box
            key={update.id}
            height={1}
            overflow="hidden"
            flexDirection="row"
            gap={1}
          >
            <text fg={theme.dimmed}>{"  "}●</text>
            <text fg={theme.dimmed}>{update.creator.name}</text>
            <text fg={theme.dimmed}>{formatDate(update.created_at)}</text>
            {hasReplies && (
              <text fg={theme.dimmed}>[{update.replies.length}]</text>
            )}
            <text fg={theme.dimmed}>
              {textContent.replace(/\n/g, " ").slice(0, 60)}
            </text>
          </box>
        );
      })}

      {/* Footer */}
      <box flexShrink={0} height={1}>
        <text fg={theme.dimmed}>
          j/k navigate | e replies | n new | r reply | {scrollIndex + 1}/
          {updates.length}
        </text>
      </box>
    </box>
  );
};

export default UpdateBrowseList;
