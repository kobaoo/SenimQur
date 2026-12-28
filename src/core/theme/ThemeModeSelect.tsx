"use client";

import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormLabel from "@mui/material/FormLabel";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import { useColorScheme } from "@mui/material/styles";

const MODES = [
  { value: "light", label: "Светлая" },
  { value: "dark", label: "Тёмная" },
  { value: "system", label: "Как в системе" },
] as const;

export function ThemeModeSelect() {
  const { mode, setMode } = useColorScheme();

  return (
    <FormControl>
      <FormLabel id="theme-mode-label">Тема оформления</FormLabel>
      <RadioGroup
        row
        aria-labelledby="theme-mode-label"
        value={mode ?? null}
        onChange={(event) => setMode(event.target.value as (typeof MODES)[number]["value"])}
      >
        {MODES.map(({ value, label }) => (
          <FormControlLabel key={value} value={value} label={label} control={<Radio />} />
        ))}
      </RadioGroup>
    </FormControl>
  );
}
