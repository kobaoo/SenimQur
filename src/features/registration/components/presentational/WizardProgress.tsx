import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import Typography from "@mui/material/Typography";

export function WizardProgress({ labels, current }: { labels: string[]; current: number }) {
  return (
    <div>
      <Typography color="text.secondary" gutterBottom>
        Шаг {current + 1} из {labels.length}
      </Typography>
      {/* На телефоне пять подписей не помещаются, там достаточно текста выше. */}
      <Stepper activeStep={current} alternativeLabel sx={{ display: { xs: "none", sm: "flex" } }}>
        {labels.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>
    </div>
  );
}
