import type { RootState } from "@/core/store/store";

export const selectReadingsState = (state: RootState) => state.readings;
