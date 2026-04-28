import type { MachineStats, Build, Part, Tool } from "@/types";

export const calculateBuildQuantity = (
  build: Build,
  parts: Part[],
  tools: Tool[],
): number => {
  const toolsOk = build.toolIds.every(
    (id) => tools.find((t) => t.id === id)?.is_available ?? false,
  );
  if (!toolsOk) return 0;

  const quantities = build.partIds.map((id) => {
    const part = parts.find((p) => p.id === id);
    if (!part) return 0;
    return Math.floor(part.stock / part.min_required);
  });

  return quantities.length ? Math.min(...quantities) : 0;
};

export const getSimulated = (stats: MachineStats, stress: number) => ({
  cpu: Math.min(stats.cpu + stress * 5, 100),
  mem: Math.min(stats.mem + stress * 5, 100),
  disk: Math.min(stats.disk + stress * 2, 100),
  temp: Math.min(stats.temp + stress * 5, 105),
});

export function getMachineStatus(
  cpu: number,
  mem: number,
  temp: number,
): MachineStats["status"] {
  if (cpu > 85 || mem > 90 || temp > 90) return "bad";
  if (cpu > 70 || mem > 80 || temp > 75) return "warn";
  return "ok";
}

export const STATUS_LABELS = {
  ok: "Available",
  warn: "Warning",
  bad: "Not available",
};
