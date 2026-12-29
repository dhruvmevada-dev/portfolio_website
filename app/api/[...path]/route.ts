import { getPayload, ROUTES } from "@/lib/api";

// Written to plain .json files at build time, e.g. /api/projects/smart-bunny.json
export const dynamic = "force-static";
export const dynamicParams = false;

type Context = { params: Promise<{ path: string[] }> };

const INDEX = "index.json";

export const generateStaticParams = () => [
  { path: [INDEX] },
  ...ROUTES.map((route) => ({ path: `${route}.json`.slice(1).split("/") })),
];

export async function GET(_request: Request, { params }: Context) {
  const file = (await params).path.join("/");
  const body =
    file === INDEX
      ? { endpoints: ROUTES.map((route) => `/api${route}.json`) }
      : getPayload(`/${file.replace(/\.json$/, "")}`);
  return body ? Response.json(body) : Response.json({ error: "not_found" }, { status: 404 });
}
