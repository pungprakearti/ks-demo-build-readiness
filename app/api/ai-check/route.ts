import { NextResponse } from "next/server";
import { anonymize, deanonymizeText } from "@/lib/anonymize";
import { callAI } from "@/lib/ai";
import type { AiCheckRequest } from "@/types";

export async function POST(req: Request) {
  const body: AiCheckRequest = await req.json();
  const { buildName, neededParts, neededTools, machineStats, calculatedQuantity } = body;

  const anonModel = anonymize(buildName, "PRODUCT");

  // Build token→id maps so we can deanonymize AI response back to IDs
  const partTokenToId = new Map<string, number>();
  const toolTokenToId = new Map<string, number>();

  const anonParts = neededParts.map((p) => {
    const token = anonymize(p.name, "PART");
    partTokenToId.set(token, p.id);
    return {
      token,
      req: p.req,
      stock: p.stock,
      canBuild: Math.floor(p.stock / p.req),
    };
  });

  const anonTools = neededTools.map((t) => {
    const token = anonymize(t.name, "TOOL");
    toolTokenToId.set(token, t.id);
    return { token, avail: t.avail };
  });

  const machineStatusText =
    machineStats.status === "ok"
      ? `available (CPU ${machineStats.cpu}%, Mem ${machineStats.mem}%, Temp ${machineStats.temp}°C)`
      : machineStats.status === "warn"
        ? `WARNING — high load (CPU ${machineStats.cpu}%, Mem ${machineStats.mem}%, Temp ${machineStats.temp}°C)`
        : `NOT AVAILABLE — overloaded (CPU ${machineStats.cpu}%, Mem ${machineStats.mem}%, Temp ${machineStats.temp}°C)`;

  const promptSent = `You are a manufacturing execution system analyzing a production build job.

Model: ${anonModel}
Units that can be built (calculated): ${calculatedQuantity}

BUILD RECIPE — Parts (required per unit | in stock | units possible):
${anonParts.map((p) => `  ${p.token}: need ${p.req}, have ${p.stock} → ${p.canBuild} unit(s) possible`).join("\n")}

BUILD RECIPE — Tools:
${anonTools.map((t) => `  ${t.token}: ${t.avail ? "available" : "NOT available"}`).join("\n")}

Machine: ${machineStatusText}

Categorize every part and tool token:
- "needed": required and sufficiently stocked / available for at least one unit
- "blocked": required but stock is insufficient for even one unit, OR tool is unavailable

Then explain the critical constraint — what is limiting output and what would need to change to build more units.

Respond in JSON only. No prose outside the object:
{
  "verdict": "go" | "partial" | "no-go",
  "title": "short verdict title",
  "body": "2-4 sentences on bottlenecks and what to order or fix to increase output",
  "neededParts": ["PART_xxxx", ...],
  "blockedParts": ["PART_xxxx", ...],
  "neededTools": ["TOOL_xxxx", ...],
  "blockedTools": ["TOOL_xxxx", ...]
}

Verdict rules:
- "go": quantity >= 1 and no blocked parts or tools
- "partial": quantity >= 1 but some parts or tools are blocked or stock is tight
- "no-go": quantity = 0
Every token must appear in exactly one list.`;

  const rawResponse = await callAI(promptSent);

  const fallback = {
    verdict: "no-go" as const,
    title: "Check failed",
    body: "Could not parse AI response.",
    neededParts: [] as string[],
    blockedParts: [] as string[],
    neededTools: [] as string[],
    blockedTools: [] as string[],
  };

  let parsed = fallback;
  try {
    const clean = rawResponse.replace(/```json|```/g, "").trim();
    parsed = { ...fallback, ...JSON.parse(clean) };
  } catch {
    parsed.body = rawResponse.slice(0, 200);
  }

  const toIds = (tokens: string[], map: Map<string, number>) =>
    tokens.flatMap((t) => {
      const id = map.get(t);
      return id !== undefined ? [id] : [];
    });

  return NextResponse.json({
    verdict: parsed.verdict,
    quantity: calculatedQuantity,
    title: deanonymizeText(parsed.title),
    body: deanonymizeText(parsed.body),
    promptSent,
    neededPartIds: toIds(parsed.neededParts ?? [], partTokenToId),
    blockedPartIds: toIds(parsed.blockedParts ?? [], partTokenToId),
    neededToolIds: toIds(parsed.neededTools ?? [], toolTokenToId),
    blockedToolIds: toIds(parsed.blockedTools ?? [], toolTokenToId),
  });
}
