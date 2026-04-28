"use client";

import MachineBar from "./MachineBar";
import BuildList from "./BuildList";
import InventoryPanel from "./InventoryPanel";
import OutputPanel from "./OutputPanel";
import ThemeToggle from "./ThemeToggle";
import type { MachineStats, Part, Tool, Build, AiCheckResponse } from "@/types";

interface DashboardProps {
  stats: MachineStats;
  stress: number;
  onStressUp: () => void;
  onStressDown: () => void;
  builds: Build[];
  selected: Build | null;
  onSelect: (build: Build) => void;
  onRunCheck: () => void;
  checking: boolean;
  parts: Part[];
  tools: Tool[];
  neededPartIds: number[];
  blockedPartIds: number[];
  neededToolIds: number[];
  blockedToolIds: number[];
  verdict: AiCheckResponse | null;
  qrUrl: string;
}

const Dashboard = ({
  stats,
  stress,
  onStressUp,
  onStressDown,
  builds,
  selected,
  onSelect,
  onRunCheck,
  checking,
  parts,
  tools,
  neededPartIds,
  blockedPartIds,
  neededToolIds,
  blockedToolIds,
  verdict,
  qrUrl,
}: DashboardProps) => (
  <div className="flex flex-col h-screen bg-bg text-primary">
    <div className="flex items-center justify-between px-4 py-3 border-b border-edge">
      <h1 className="text-sm font-semibold tracking-widest uppercase text-primary">
        PMTC Build Readiness
      </h1>
      <ThemeToggle />
    </div>

    <MachineBar
      stats={stats}
      stress={stress}
      onStressUp={onStressUp}
      onStressDown={onStressDown}
    />

    <div className="flex flex-1 overflow-hidden min-w-225">
      <div className="w-[22%] min-w-50 border-r border-edge overflow-y-auto">
        <BuildList
          builds={builds}
          selected={selected}
          onSelect={onSelect}
          onRunCheck={onRunCheck}
          checking={checking}
          qrUrl={qrUrl}
        />
      </div>

      <div className="flex-1 border-r border-edge overflow-y-auto">
        <InventoryPanel
          parts={parts}
          tools={tools}
          neededPartIds={neededPartIds}
          blockedPartIds={blockedPartIds}
          neededToolIds={neededToolIds}
          blockedToolIds={blockedToolIds}
        />
      </div>

      <div className="w-[38%] min-w-[320px] overflow-y-auto">
        <OutputPanel verdict={verdict} checking={checking} />
      </div>
    </div>
  </div>
);

export default Dashboard;
