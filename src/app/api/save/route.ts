import { db } from "@/db";
import { journeys } from "@/db/schema";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
export async function GET() {
  const id = (await cookies()).get("vale")?.value;
  if (!id) return Response.json(null);
  const [row] = await db.select().from(journeys).where(eq(journeys.id, id));
  return Response.json(row?.data ?? null);
}
export async function POST(req: Request) {
  const jar = await cookies();
  let id = jar.get("vale")?.value;
  if (!id) {
    id = crypto.randomUUID();
    jar.set("vale", id, {
      httpOnly: true,
      sameSite: "strict",
      maxAge: 31536000,
      path: "/",
    });
  }
  const body = await req.text();
  if (body.length > 8000) return new Response(null, { status: 400 });
  const data = JSON.parse(body);
  await db
    .insert(journeys)
    .values({ id, data })
    .onConflictDoUpdate({ target: journeys.id, set: { data } });
  return Response.json(true);
}
