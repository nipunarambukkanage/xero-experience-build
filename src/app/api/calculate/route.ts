import { calculateRevenue } from "@/lib/calculator.mjs";

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json"))
    return Response.json({ error: "Use application/json." }, { status: 415 });
  const body = await request.text();
  if (body.length > 1024) return Response.json({ error: "Request is too large." }, { status: 413 });
  try {
    return Response.json(calculateRevenue(JSON.parse(body)), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return Response.json(
      { error: error instanceof RangeError ? error.message : "Enter a valid calculation." },
      { status: 400 },
    );
  }
}
