"use client";

import { useState } from "react";
import MachineBar from "./MachineBar";
import BuildList from "./BuildList";
import InventoryPanel from "./InventoryPanel";
import OutputPanel from "./OutputPanel";
import ThemeToggle from "./ThemeToggle";
import type { MachineStats, Part, Tool, Build, AiCheckResponse } from "@/types";

interface MobileDashboardProps {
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

type Tab = "builds" | "inventory" | "output";

const tabs: { id: Tab; label: string }[] = [
  { id: "builds", label: "Builds" },
  { id: "inventory", label: "Inventory" },
  { id: "output", label: "Output" },
];

const MobileDashboard = ({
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
}: MobileDashboardProps) => {
  const [activeTab, setActiveTab] = useState<Tab>("builds");

  const handleRunCheck = () => {
    onRunCheck();
    setActiveTab("output");
  };

  return (
    <div className="flex flex-col h-dvh overflow-hidden bg-bg text-primary">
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
        mobile
      />

      <div className="flex-1 overflow-y-auto">
        {activeTab === "builds" && (
          <BuildList
            builds={builds}
            selected={selected}
            onSelect={onSelect}
            onRunCheck={handleRunCheck}
            checking={checking}
            qrUrl={qrUrl}
          />
        )}
        {activeTab === "inventory" && (
          <InventoryPanel
            parts={parts}
            tools={tools}
            neededPartIds={neededPartIds}
            blockedPartIds={blockedPartIds}
            neededToolIds={neededToolIds}
            blockedToolIds={blockedToolIds}
          />
        )}
        {activeTab === "output" && (
          <OutputPanel verdict={verdict} checking={checking} />
        )}
      </div>

      <div className="flex border-t border-edge bg-panel">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-3 text-xs font-semibold tracking-wide transition-colors
              ${
                activeTab === tab.id
                  ? "text-accent border-t-2 border-accent bg-accent/10"
                  : "text-dim hover:text-primary"
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default MobileDashboard;
