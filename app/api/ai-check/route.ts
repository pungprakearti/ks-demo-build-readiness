// app/api/ai-check/route.ts
import { NextResponse } from "next/server";
import { anonymize, deanonymizeText } from "@/lib/anonymize";
import { callAI } from "@/lib/ai";
import type { AiCheckRequest } from "@/types";

export async function POST(req: Request) {
  const body: AiCheckRequest = await req.json();
  const { buildName, neededParts, neededTools, machineStats } = body;

  // Anonymize all sensitive identifiers
  const anonModel = anonymize(buildName, "PRODUCT");
  const anonParts = neededParts.map((p) => ({
    token: anonymize(p.name, "PART"),
    req: p.req,
    stock: p.stock,
    ok: p.stock >= p.req,
  }));
  const anonTools = neededTools.map((t) => ({
    token: anonymize(t.name, "TOOL"),
    avail: t.avail,
  }));

  const machineStatusText =
    machineStats.status === "ok"
      ? `available (CPU ${machineStats.cpu}%, Mem ${machineStats.mem}%, Temp ${machineStats.temp}°C)`
      : machineStats.status === "warn"
        ? `WARNING — high load (CPU ${machineStats.cpu}%, Mem ${machineStats.mem}%, Temp ${machineStats.temp}°C)`
        : `NOT AVAILABLE — overloaded (CPU ${machineStats.cpu}%, Mem ${machineStats.mem}%, Temp ${machineStats.temp}°C)`;

  const promptSent = `You are a manufacturing execution system. Evaluate whether a build job can proceed.

Model: ${anonModel}
Parts required: ${anonParts.map((p) => `${p.token} (required: ${p.req}, in stock: ${p.stock})`).join(", ")}
Tools required: ${anonTools.map((t) => `${t.token} (${t.avail ? "available" : "NOT available"})`).join(", ")}
Machine status: ${machineStatusText}

Respond in JSON only. No prose outside the JSON object. Format:
{
  "verdict": "go" | "no-go" | "blocked",
  "title": "short verdict title",
  "body": "1-3 sentence explanation"
}`;

  const rawResponse = await callAI(promptSent);

  // Parse JSON from AI response, strip markdown fences if present
  let parsed = {
    verdict: "no-go",
    title: "Check failed",
    body: "Could not parse AI response.",
  };
  try {
    const clean = rawResponse.replace(/```json|```/g, "").trim();
    parsed = JSON.parse(clean);
  } catch {
    parsed.body = rawResponse.slice(0, 200);
  }

  return NextResponse.json({
    verdict: parsed.verdict,
    title: deanonymizeText(parsed.title),
    body: deanonymizeText(parsed.body),
    promptSent,
  });
}
