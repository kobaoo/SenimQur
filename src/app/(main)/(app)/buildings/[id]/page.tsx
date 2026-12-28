import type { Metadata } from "next";
import { BuildingOverviewContainer } from "@/features/buildings";

export const metadata: Metadata = { title: "Карточка объекта" };

export default function BuildingPage() {
  return <BuildingOverviewContainer />;
}
