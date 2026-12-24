import Box from "@mui/material/Box";
import { RequireRole } from "@/features/auth";
import { BuildingLayoutContainer } from "@/features/buildings";
import { WARNING_ROLES } from "@/shared/config/roles";
import { NavLink } from "@/shared/ui/NavLink";

/** Общая шапка и вкладки объекта. При переходе между вкладками layout не перезагружается. */
export default async function BuildingLayout({ children, params }: LayoutProps<"/buildings/[id]">) {
  const { id } = await params;
  const base = `/buildings/${id}`;

  return (
    <BuildingLayoutContainer buildingId={id}>
      <Box component="nav" aria-label="Разделы объекта">
        <NavLink href={base} exact>
          Обзор
        </NavLink>
        <NavLink href={`${base}/sensors`}>Датчики</NavLink>
        <RequireRole roles={WARNING_ROLES}>
          <NavLink href={`${base}/warnings`}>Предупреждения</NavLink>
        </RequireRole>
      </Box>
      {children}
    </BuildingLayoutContainer>
  );
}
