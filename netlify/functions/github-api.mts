import { cardResponse, profileResponse } from "../../server/handler.ts";

export const config = { path: ["/api", "/api/card", "/api/profile"] };

export default async function githubApi(request: Request): Promise<Response> {
  const { pathname, searchParams } = new URL(request.url);

  switch (pathname.replace(/\/$/, "")) {
    case "/api":
      return Response.json({
        card: "/api/card?username=octocat",
        profile: "/api/profile?username=octocat",
      });
    case "/api/card":
      return cardResponse(searchParams);
    case "/api/profile":
      return profileResponse(searchParams);
    default:
      return Response.json({ error: "Not found" }, { status: 404 });
  }
}
