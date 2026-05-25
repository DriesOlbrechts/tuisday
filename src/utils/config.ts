import { homedir } from "os";
import { join } from "path";
import { existsSync, readFileSync } from "fs";

export type TuisdayConfig = {
  MONDAY_API_TOKEN?: string;
  MONDAY_BOARD_LIMIT?: number;
  NODE_ENV?: string;
  keybinds?: any;
};

function configDir(): string {
  return join(homedir(), ".config", "tuisday");
}

function configPath(): string {
  return join(configDir(), "config.json");
}

export function loadConfigFile(): TuisdayConfig {
  const p = configPath();
  if (!existsSync(p)) {
    return {};
  }
  try {
    const raw = readFileSync(p, "utf-8");
    return JSON.parse(raw) as TuisdayConfig;
  } catch {
    console.error(`Warning: failed to parse config file at ${p}`);
    return {};
  }
}
