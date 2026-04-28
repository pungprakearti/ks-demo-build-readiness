"use client";

import { useState, useEffect } from "react";
import Dashboard from "@/components/Dashboard";
import MobileDashboard from "@/components/MobileDashboard";
import { BUILDS } from "@/types";
import type { MachineStats, Part, Tool, Build, AiCheckResponse } from "@/types";
import { getSimulated, getMachineStatus, calculateBuildQuantity } from "@/lib/thresholds";

const defaultStats: MachineStats = {
  cpu: 0,
  mem: 0,
  disk: 0,
  temp: 0,
  freq: 0,
  machineName: "...",
  status: "ok",
};

const Page = () => {
  const [stats, setStats] = useState<MachineStats>(defaultStats);
  const [stress, setStress] = useState(0);
  const [selected, setSelected] = useState<Build | null>(null);
  const [parts, setParts] = useState<Part[]>([]);
  const [tools, setTools] = useState<Tool[]>([]);
  const [checking, setChecking] = useState(false);
  const [verdict, setVerdict] = useState<AiCheckResponse | null>(null);
  const [neededPartIds, setNeededPartIds] = useState<number[]>([]);
  const [blockedPartIds, setBlockedPartIds] = useState<number[]>([]);
  const [neededToolIds, setNeededToolIds] = useState<number[]>([]);
  const [blockedToolIds, setBlockedToolIds] = useState<number[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      const res = await fetch("/api/machine");
      const data = await res.json();
      setStats(data);
    };
    fetchStats();
    const interval = setInterval(fetchStats, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetch("/api/parts")
      .then((r) => r.json())
      .then(setParts);
    fetch("/api/tools")
      .then((r) => r.json())
      .then(setTools);
  }, []);

  const handleSelect = (build: Build) => {
    setSelected(build);
    setVerdict(null);
    setNeededPartIds([]);
    setBlockedPartIds([]);
    setNeededToolIds([]);
    setBlockedToolIds([]);
  };

  const handleRunCheck = async () => {
    if (!selected) return;
    setChecking(true);
    setVerdict(null);

    const simulated = getSimulated(stats, stress);
    const simStatus = getMachineStatus(simulated.cpu, simulated.mem, simulated.temp);
    const calculatedQuantity = calculateBuildQuantity(selected, parts, tools);

    const neededParts = selected.partIds.map((id) => {
      const part = parts.find((p) => p.id === id)!;
      return { id, name: part.name, req: part.min_required, stock: part.stock };
    });

    const neededTools = selected.toolIds.map((id) => {
      const tool = tools.find((t) => t.id === id)!;
      return { id, name: tool.name, avail: tool.is_available };
    });

    const res = await fetch("/api/ai-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        buildId: selected.id,
        buildName: selected.name,
        neededParts,
        neededTools,
        calculatedQuantity,
        machineStats: {
          ...simulated,
          freq: stats.freq,
          machineName: stats.machineName,
          status: simStatus,
        },
      }),
    });

    const data: AiCheckResponse = await res.json();
    setVerdict(data);
    setNeededPartIds(data.neededPartIds);
    setBlockedPartIds(data.blockedPartIds);
    setNeededToolIds(data.neededToolIds);
    setBlockedToolIds(data.blockedToolIds);
    setChecking(false);
  };

  const qrUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const props = {
    stats,
    stress,
    qrUrl,
    onStressUp: () => setStress((s) => Math.min(s + 1, 12)),
    onStressDown: () => setStress((s) => Math.max(s - 1, 0)),
    builds: BUILDS,
    selected,
    onSelect: handleSelect,
    onRunCheck: handleRunCheck,
    checking,
    parts,
    tools,
    neededPartIds,
    blockedPartIds,
    neededToolIds,
    blockedToolIds,
    verdict,
  };

  return (
    <>
      <div className="hidden md:block">
        <Dashboard {...props} />
      </div>
      <div className="md:hidden">
        <MobileDashboard {...props} />
      </div>
    </>
  );
};

export default Page;
