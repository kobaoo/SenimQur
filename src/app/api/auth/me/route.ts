import { withUser } from "@/core/server/http";

export async function GET(request: Request) {
  return withUser(request, "any", (user) => Response.json(user));
}
