import Container from "@mui/material/Container";
import type { Metadata } from "next";
import { StatusContainer } from "@/features/status";

export const metadata: Metadata = { title: "Состояние объекта" };

export default async function StatusPage({ params }: PageProps<"/status/[id]">) {
  const { id } = await params;
  return (
    <Container component="main" maxWidth="md" sx={{ py: 4 }}>
      <StatusContainer id={id} />
    </Container>
  );
}
