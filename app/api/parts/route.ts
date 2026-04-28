// app/api/parts/route.ts
import { NextResponse } from "next/server";
import sql from "@/lib/db";

export async function GET() {
  const parts = await sql`SELECT * FROM parts ORDER BY id`;
  return NextResponse.json(parts);
}

export async function PATCH(req: Request) {
  const { id, stock } = await req.json();
  const updated = await sql`
    UPDATE parts SET stock = ${stock} WHERE id = ${id} RETURNING *
  `;
  return NextResponse.json(updated[0]);
}
