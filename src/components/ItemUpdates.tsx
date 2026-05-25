import { useState } from "react";
import { useKeyboard } from "@opentui/react";
import { useQuery } from "@tanstack/react-query";
import { useBoard } from "../contexts/board/BoardContext";
import { useInputCtx } from "../contexts/input/InputContext";
import useItemUpdates, { type Mention } from "../hooks/useItemUpdates";
import { getTheme } from "../utils/theme";
import { MeQuery } from "../utils/queries";
import type { MeResponse } from "../types/api";
import graphQL from "../utils/graphQLFetch";
import { TextAttributes } from "@opentui/core";
import UpdateComposeForm from "./updates/UpdateComposeForm";
import UpdateBrowseList from "./updates/UpdateBrowseList";

const theme = getTheme();

type Mode = "browse" | "compose" | "reply";

const ItemUpdates = () => {
  const { selectedItem, formFocused, board } = useBoard();
  const { lockKeybinds, setLockKeybinds } = useInputCtx();

  const { updates, users, isLoading, createUpdate, createReply } =
    useItemUpdates(selectedItem?.id, board?.id);

  const meQuery = useQuery<{ id: string; name: string }>({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await graphQL(MeQuery);
      if (!res.ok) throw new Error("Failed to fetch current user");
      const json = (await res.json()) as MeResponse;
      return json.data.me;
    },
    staleTime: Infinity,
  });
  const myTag = meQuery.data?.name ? `@${meQuery.data?.name}` : "";

  // Renders text with the current user's name highlighted
  const renderHighlightedText = (text: string, key?: string) => {
    if (!myTag || !text.includes(myTag)) {
      return (
        <text key={key} fg={theme.fg} wrapMode="word">
          {text}
        </text>
      );
    }
    const parts = text.split(myTag);
    return (
      <box key={key} flexDirection="row" flexWrap="wrap">
        {parts.map((part, i) => (
          <box key={i} flexDirection="row">
            {part && (
              <text fg={theme.fg} wrapMode="word">
                {part}
              </text>
            )}
            {i < parts.length - 1 && (
              <text
                fg={theme.primary}
                attributes={TextAttributes.BOLD}
                wrapMode="none"
              >
                {myTag}
              </text>
            )}
          </box>
        ))}
      </box>
    );
  };

  const [scrollIndex, setScrollIndex] = useState(0);
  const [mode, setMode] = useState<Mode>("browse");
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [lastItemId, setLastItemId] = useState<string | undefined>();
  if (selectedItem?.id !== lastItemId) {
    setLastItemId(selectedItem?.id);
    setScrollIndex(0);
    setMode("browse");
    setReplyToId(null);
    setExpandedId(null);
  }

  useKeyboard((key) => {
    if (!formFocused) return;

    if (mode === "compose" || mode === "reply") {
      // Keyboard handling is now in UpdateComposeForm
      return;
    }

    // Browse mode
    if (lockKeybinds) return;

    if (key.name === "up" || key.name === "k") {
      setScrollIndex((i) => Math.max(0, i - 1));
      return;
    }
    if (key.name === "down" || key.name === "j") {
      setScrollIndex((i) => Math.min(updates.length - 1, i + 1));
      return;
    }
    if (key.name === "e") {
      setExpandedId((prev) => {
        const update = updates[scrollIndex];
        if (!update) return prev;
        return prev === update.id ? null : update.id;
      });
      return;
    }
    if (key.name === "n") {
      setMode("compose");
      setLockKeybinds?.(true);
      return;
    }
    if (key.name === "r") {
      const update = updates[scrollIndex];
      if (update) {
        setReplyToId(update.id);
        setMode("reply");
        setLockKeybinds?.(true);
      }
      return;
    }
  });

  if (!selectedItem) {
    return (
      <box
        flexDirection="column"
        flexGrow={1}
        justifyContent="center"
        alignItems="center"
      >
        <text fg={theme.dimmed}>Select an item to view updates</text>
      </box>
    );
  }

  if (isLoading) {
    return (
      <box
        flexDirection="column"
        flexGrow={1}
        justifyContent="center"
        alignItems="center"
      >
        <text fg={theme.dimmed}>Loading updates...</text>
      </box>
    );
  }

  if (updates.length === 0 && mode === "browse") {
    return (
      <box flexDirection="column" flexGrow={1} padding={1} gap={1}>
        <text fg={theme.dimmed}>No updates yet. Press 'n' to add one.</text>
        <text fg={theme.dimmed}>n new comment | Esc back</text>
      </box>
    );
  }

  // --- Compose / Reply mode ---
  if (mode === "compose" || mode === "reply") {
    return (
      <UpdateComposeForm
        mode={mode}
        replyToId={replyToId}
        updates={updates}
        users={users}
        onSubmitUpdate={(body, mentions) => {
          createUpdate.mutate({
            body,
            mentions: mentions.length ? mentions : undefined,
          });
          setMode("browse");
          setReplyToId(null);
          setLockKeybinds?.(false);
        }}
        onSubmitReply={(updateId, body, mentions) => {
          createReply.mutate({
            updateId,
            body,
            mentions: mentions.length ? mentions : undefined,
          });
          setMode("browse");
          setReplyToId(null);
          setLockKeybinds?.(false);
        }}
        onCancel={() => {
          setMode("browse");
          setReplyToId(null);
          setLockKeybinds?.(false);
        }}
      />
    );
  }

  // --- Browse mode ---
  return (
    <UpdateBrowseList
      updates={updates}
      scrollIndex={scrollIndex}
      expandedId={expandedId}
      formFocused={formFocused}
      lockKeybinds={lockKeybinds}
      renderHighlightedText={renderHighlightedText}
    />
  );
};

export default ItemUpdates;
