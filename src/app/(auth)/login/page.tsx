import Box from "@mui/material/Box";
import type { Metadata } from "next";
import { LoginContainer } from "@/features/auth";

export const metadata: Metadata = { title: "Вход" };

export default function LoginPage() {
  return (
    <Box component="main" sx={{ minHeight: "100vh", display: "grid", placeItems: "center", p: 2 }}>
      <LoginContainer />
    </Box>
  );
}
