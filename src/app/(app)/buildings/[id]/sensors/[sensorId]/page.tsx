import Typography from "@mui/material/Typography";
import type { Metadata } from "next";
import { SensorSeriesContainer } from "@/features/sensors";

export const metadata: Metadata = { title: "График датчика" };

export default async function SensorPage({
  params,
}: PageProps<"/buildings/[id]/sensors/[sensorId]">) {
  const { id, sensorId } = await params;

  return (
    <>
      <SensorSeriesContainer buildingId={id} sensorId={sensorId} />
      <Typography variant="body2" color="text.secondary">
        Данные синтетические. Прогноз и интервал строит заглушка вместо нейросети.
      </Typography>
    </>
  );
}
