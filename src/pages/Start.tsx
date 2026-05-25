import { loadConfigFile } from "../utils/config";
import { getTheme } from "../utils/theme";

const config = loadConfigFile();
const theme = getTheme();
const Start = () => {
  return (
    <box alignItems="center" justifyContent="center" flexGrow={1}>
      <ascii-font
        text="Tuisday"
        color={theme.primary}
        marginBottom={1}
        font="block"
      />
      <text fg={"#29ADFF"}>
        Press [{config.keybinds?.board_selection || "b"}] to select a board
      </text>
    </box>
  );
};

export default Start;
