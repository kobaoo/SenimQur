import Container from "@mui/material/Container";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StatusView } from "@/features/status";
import { getBuildingStatus } from "@/mocks/db";
import { seedBuildings } from "@/mocks/seed";
import { CONDITION_CATEGORIES } from "@/shared/config/conditionCategories";

// Готовая страница обновляется не чаще раза в минуту (ISR).
export const revalidate = 60;

/** Эти страницы создаются при сборке. Остальные — при первом открытии. */
export function generateStaticParams() {
  return seedBuildings.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/status/[id]">): Promise<Metadata> {
  const building = getBuildingStatus((await params).id);
  if (!building) return { title: "Объект не найден" };
  return {
    title: building.name,
    description: `Техническое состояние: ${CONDITION_CATEGORIES[building.condition].label}. ${building.address}`,
  };
}

export default async function StatusPage({ params }: PageProps<"/status/[id]">) {
  const building = getBuildingStatus((await params).id);
  if (!building) notFound();

  return (
    <Container component="main" maxWidth="md" sx={{ py: 4 }}>
      <StatusView building={building} />
    </Container>
  );
}
