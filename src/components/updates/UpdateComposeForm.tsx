import { useRef, useState } from "react";
import { useKeyboard } from "@opentui/react";
import { TextAttributes, type TextareaRenderable } from "@opentui/core";
import { getTheme } from "../../utils/theme";
import { formatDate } from "../../utils/dateFormat";
import type { ItemUpdate, BoardUser, Mention } from "../../hooks/useItemUpdates";

const theme = getTheme();

type UpdateComposeFormProps = {
  mode: "compose" | "reply";
  replyToId: string | null;
  updates: ItemUpdate[];
  users: BoardUser[];
  onSubmitUpdate: (body: string, mentions: Mention[]) => void;
  onSubmitReply: (updateId: string, body: string, mentions: Mention[]) => void;
  onCancel: () => void;
};

const UpdateComposeForm = ({
  mode,
  replyToId,
  updates,
  users,
  onSubmitUpdate,
  onSubmitReply,
  onCancel,
}: UpdateComposeFormProps) => {
  const [composeText, setComposeText] = useState("");
  const textareaRef = useRef<TextareaRenderable>(null);
  const [mentionPickerActive, setMentionPickerActive] = useState(false);
  const [mentionPickerIndex, setMentionPickerIndex] = useState(0);
  const [mentionFilter, setMentionFilter] = useState("");
  const [selectedMentions, setSelectedMentions] = useState<
    { id: string; name: string }[]
  >([]);

  const replyThread =
    mode === "reply" && replyToId
      ? updates.find((u) => u.id === replyToId)
      : null;

  const getTextContent = (update: { text_body: string; body: string }) =>
    update.text_body;

  const handleSubmit = () => {
    const text = textareaRef.current?.plainText ?? composeText;
    if (text.trim()) {
      const mentions: Mention[] = selectedMentions.map((m) => ({
        id: m.id,
        type: "User",
      }));
      if (mode === "reply" && replyToId) {
        onSubmitReply(replyToId, text, mentions);
      } else {
        onSubmitUpdate(text, mentions);
      }
    }
  };

  useKeyboard((key) => {
    if (mentionPickerActive) {
      const filteredUsers = users.filter((u) =>
        u.name.toLowerCase().includes(mentionFilter.toLowerCase()),
      );
      if (key.name === "escape") {
        setMentionPickerActive(false);
        setMentionFilter("");
        return;
      }
      if (key.name === "up") {
        setMentionPickerIndex((i) => Math.max(0, i - 1));
        return;
      }
      if (key.name === "down") {
        setMentionPickerIndex((i) =>
          Math.min(filteredUsers.length - 1, i + 1),
        );
        return;
      }
      if (key.name === "return") {
        const user = filteredUsers[mentionPickerIndex];
        if (user) {
          setSelectedMentions((prev) =>
            prev.some((m) => m.id === user.id)
              ? prev
              : [...prev, { id: user.id, name: user.name }],
          );
          if (textareaRef.current) {
            const text = textareaRef.current.plainText;
            const atIdx = text.lastIndexOf("@");
            if (atIdx >= 0) {
              const before = text.slice(0, atIdx);
              const after = text.slice(atIdx + 1 + mentionFilter.length);
              const newText = before + after;
              textareaRef.current.setText(newText);
              setComposeText(newText);
              textareaRef.current.cursorOffset = before.length;
            }
          }
        }
        setMentionPickerActive(false);
        setMentionFilter("");
        return;
      }
      if (key.name === "backspace") {
        if (mentionFilter.length === 0) {
          setMentionPickerActive(false);
        } else {
          setMentionFilter((f) => f.slice(0, -1));
          setMentionPickerIndex(0);
        }
        return;
      }
      if (
        key.sequence &&
        !key.ctrl &&
        !key.meta &&
        key.sequence.length === 1
      ) {
        setMentionFilter((f) => f + key.sequence);
        setMentionPickerIndex(0);
        return;
      }
      return;
    }

    if (key.name === "escape") {
      onCancel();
      return;
    }
  });

  const filteredUsers = mentionPickerActive
    ? users.filter(
        (u) =>
          u.name.toLowerCase().includes(mentionFilter.toLowerCase()) &&
          !selectedMentions.some((m) => m.id === u.id),
      )
    : [];

  return (
    <box flexDirection="column" flexGrow={1} overflow="hidden">
      {/* Thread context when replying */}
      {replyThread && (
        <box
          flexDirection="column"
          flexShrink={0}
          height={Math.min(8, 3 + replyThread.replies.slice(-2).length * 2)}
          overflow="hidden"
        >
          <box flexDirection="row" gap={1}>
            <text fg={theme.secondary} attributes={TextAttributes.BOLD}>
              {replyThread.creator.name}
            </text>
            <text fg={theme.dimmed}>
              {formatDate(replyThread.created_at)}
            </text>
          </box>
          <box overflow="hidden" height={2}>
            <text fg={theme.fg} wrapMode="word">
              {getTextContent(replyThread).slice(0, 200)}
            </text>
          </box>
          {replyThread.replies.slice(-2).map((reply) => (
            <box
              key={reply.id}
              flexDirection="row"
              gap={1}
              paddingLeft={2}
              overflow="hidden"
              height={1}
            >
              <text fg={theme.secondary}>{reply.creator.name}:</text>
              <text fg={theme.fg}>{getTextContent(reply).slice(0, 60)}</text>
            </box>
          ))}
        </box>
      )}
      {/* Mentions display */}
      {selectedMentions.length > 0 && (
        <box flexDirection="row" gap={1} flexShrink={0} height={1}>
          <text fg={theme.dimmed}>Mentioning:</text>
          {selectedMentions.map((m) => (
            <text
              key={m.id}
              fg={theme.secondary}
              attributes={TextAttributes.BOLD}
            >
              @{m.name}
            </text>
          ))}
        </box>
      )}
      {/* Textarea */}
      <box
        borderStyle="single"
        borderColor={theme.primary}
        flexGrow={1}
        overflow="hidden"
      >
        <textarea
          ref={textareaRef}
          focused={!mentionPickerActive}
          placeholder="Type your comment... (@ to mention)"
          placeholderColor={theme.dimmed}
          textColor={theme.fg}
          initialValue={composeText}
          onContentChange={() => {
            const text = textareaRef.current?.plainText ?? "";
            setComposeText(text);
          }}
          onKeyDown={(event) => {
            if (event.sequence === "@" && !mentionPickerActive) {
              setMentionPickerActive(true);
              setMentionFilter("");
              setMentionPickerIndex(0);
            }
          }}
          onSubmit={handleSubmit}
        />
      </box>
      {/* Mention picker */}
      {mentionPickerActive && filteredUsers.length > 0 && (
        <box
          borderStyle="single"
          borderColor={theme.secondary}
          flexDirection="column"
          flexShrink={0}
          height={Math.min(filteredUsers.length + 2, 8)}
        >
          {filteredUsers.slice(0, 6).map((user, i) => (
            <text
              key={user.id}
              fg={i === mentionPickerIndex ? theme.primary : theme.fg}
              attributes={
                i === mentionPickerIndex
                  ? TextAttributes.BOLD
                  : TextAttributes.NONE
              }
            >
              {i === mentionPickerIndex ? "> " : "  "}
              {user.name}
            </text>
          ))}
        </box>
      )}
      {/* Footer */}
      <box flexShrink={0} height={1}>
        <text fg={theme.dimmed}>
          {mentionPickerActive
            ? "Type to filter | Enter select | Esc cancel"
            : "Ctrl+Enter  send  |  @  mention  |  Esc  cancel"}
        </text>
      </box>
    </box>
  );
};

export default UpdateComposeForm;
