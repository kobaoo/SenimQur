import { jsonError, withUser } from "@/core/server/http";
import { findTakenIdentifier, listBuildings, listEngineers, registerBuilding } from "@/mocks/db";
import { REGISTRATION_ROLES } from "@/shared/config/roles";
import { parseBuildingQuery } from "@/shared/lib/urlQuery";
import { registrationSchema } from "@/shared/schemas/registration";

export async function GET(request: Request) {
  const query = parseBuildingQuery(new URL(request.url).searchParams);
  return withUser(request, "any", (user) => Response.json(listBuildings(user, query)));
}

export async function POST(request: Request) {
  return withUser(request, REGISTRATION_ROLES, async (user) => {
    const parsed = registrationSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return jsonError(400, parsed.error.issues[0].message);

    if (!listEngineers(user).some((e) => e.id === parsed.data.rules.engineerId)) {
      return jsonError(403, "Нельзя назначить этого инженера");
    }
    // Номер могли занять уже после проверки в форме, поэтому последнее слово за сервером.
    const taken = findTakenIdentifier(parsed.data);
    if (taken) return jsonError(409, `${taken} уже зарегистрирован`);

    return Response.json(registerBuilding(parsed.data), { status: 201 });
  });
}
