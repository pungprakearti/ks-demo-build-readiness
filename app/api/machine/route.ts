// app/api/machine/route.ts
import { NextResponse } from "next/server";
import si from "systeminformation";
import { getMachineStatus } from "@/lib/thresholds";

export async function GET() {
  if (process.env.DEMO_MODE === "true") {
    const cpu = 34;
    const mem = 61;
    const temp = 52;
    return NextResponse.json({
      cpu,
      mem,
      disk: 12,
      temp,
      freq: 3.2,
      machineName: "Demo",
      status: getMachineStatus(cpu, mem, temp),
    });
  }

  const [cpu, mem, disk, cpuSpeed, cpuInfo, cpuTemp, osInfo] =
    await Promise.all([
      si.currentLoad(),
      si.mem(),
      si.fsStats(),
      si.cpuCurrentSpeed(),
      si.cpu(),
      si.cpuTemperature(),
      si.osInfo(),
    ]);

  const cpuPct = Math.round(cpu.currentLoad);
  const memPct = Math.round((mem.used / mem.total) * 100);
  const diskPct = Math.round(((disk.wx_sec ?? 0) / 1000) * 10);
  const freq =
    Math.round((cpuSpeed.avg || cpuSpeed.max || cpuInfo.speed || 2.5) * 10) /
    10;
  const temp = cpuTemp.main ?? 45;

  return NextResponse.json({
    cpu: cpuPct,
    mem: memPct,
    disk: diskPct,
    temp,
    freq,
    machineName: osInfo.hostname,
    status: getMachineStatus(cpuPct, memPct, temp),
  });
}
