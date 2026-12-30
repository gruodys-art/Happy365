import { useWindowDimensions } from "react-native";

export const WIDE_SHELL_MIN_WIDTH = 1024;
export const WIDE_SHELL_MIN_HEIGHT = 600;

export function useWideShell(): boolean {
  const { width, height } = useWindowDimensions();
  return width >= WIDE_SHELL_MIN_WIDTH && height >= WIDE_SHELL_MIN_HEIGHT;
}
