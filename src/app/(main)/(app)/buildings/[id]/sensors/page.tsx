import type { Metadata } from "next";
import { BuildingSensorsContainer } from "@/features/buildings";

export const metadata: Metadata = { title: "Датчики объекта" };

export default function BuildingSensorsPage() {
  return <BuildingSensorsContainer />;
}
