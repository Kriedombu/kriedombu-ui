import { type ModeChoice, type ResolvedMode } from "../behavior/theme.ts";
export type ModeProps = {
    mode?: ModeChoice;
    onModeChange?: (mode: ModeChoice) => void;
};
export declare function useMode({ mode, onModeChange }: ModeProps): {
    isControlled: boolean;
    mode: ModeChoice;
    theme: ResolvedMode;
    setMode: (next: ModeChoice) => void;
};
