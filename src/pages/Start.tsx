import { loadConfig } from "../utils/config";

const config = loadConfig();
const Start = () => {
  return (
    <box alignItems="center" justifyContent="center" flexGrow={1}>
      <ascii-font
        text="Tuisday"
        color={"#FFB81D"}
        marginBottom={1}
        font="block"
      />
      <text fg={"#29ADFF"}>
        Press [{config.keybinds.board_selection}] to select a board
      </text>
    </box>
  );
};

export default Start;
