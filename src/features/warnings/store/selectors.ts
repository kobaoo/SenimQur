import type { RootState } from "@/core/store/store";

export const selectWarningsState = (state: RootState) => state.warnings;

export const selectNewWarningsCount = (state: RootState) =>
  state.warnings.items.filter((warning) => warning.status === "new").length;
