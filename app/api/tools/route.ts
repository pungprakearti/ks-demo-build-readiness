// app/api/tools/route.ts
import { NextResponse } from "next/server";
import sql from "@/lib/db";

export async function GET() {
  const tools = await sql`SELECT * FROM tools ORDER BY id`;
  return NextResponse.json(tools);
}

export async function PATCH(req: Request) {
  const { id, is_available } = await req.json();
  const updated = await sql`
    UPDATE tools SET is_available = ${is_available} WHERE id = ${id} RETURNING *
  `;
  return NextResponse.json(updated[0]);
}
