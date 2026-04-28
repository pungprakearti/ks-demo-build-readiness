"use client";

import type { MachineStats } from "@/types";
import { STATUS_LABELS, getMachineStatus, getSimulated } from "@/lib/thresholds";

interface MachineBarProps {
  stats: MachineStats;
  stress: number;
  onStressUp: () => void;
  onStressDown: () => void;
  mobile?: boolean;
}

const statusColors = {
  ok: "bg-ok text-black",
  warn: "bg-warn text-black",
  bad: "bg-err text-white",
};

const barColor = (val: number) =>
  val > 85 ? "var(--err)" : val > 70 ? "var(--warn)" : "var(--ok)";

const MachineBar = ({
  stats,
  stress,
  onStressUp,
  onStressDown,
  mobile = false,
}: MachineBarProps) => {
  const simulated = getSimulated(stats, stress);
  const simStatus = getMachineStatus(simulated.cpu, simulated.mem, simulated.temp);

  if (mobile) {
    return (
      <div className="flex flex-col border-b border-edge bg-panel text-xs font-mono px-4 py-2 gap-1">
        <div className="flex items-center">
          <span className="text-accent font-semibold">{stats.machineName}</span>
          <span className={`ml-3 px-2 py-0.5 rounded-full text-xs font-semibold text-center whitespace-nowrap shrink-0 ${statusColors[simStatus]}`}>
            {STATUS_LABELS[simStatus]}
          </span>
          <div className="flex items-center gap-1 ml-auto">
            <span className="text-dim">Simulate load</span>
            <button onClick={onStressDown} className="px-2 py-0.5 bg-edge rounded hover:bg-edge-dark">-</button>
            <button onClick={onStressUp} className="px-2 py-0.5 bg-edge rounded hover:bg-edge-dark">+</button>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {[
            { label: "CPU", val: simulated.cpu },
            { label: "MEM", val: simulated.mem },
          ].map(({ label, val }) => (
            <div key={label} className="flex items-center gap-2">
              <span className="text-dim">{label}</span>
              <div className="w-12 h-1.5 bg-edge rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${val}%`, backgroundColor: barColor(val) }}
                />
              </div>
              <span className="text-primary tabular-nums w-8">{val}%</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <span className="text-dim">TEMP</span>
            <span className="text-primary tabular-nums">{simulated.temp}°C</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-dim">FREQ</span>
            <span className="text-primary tabular-nums">{stats.freq} GHz</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col border-b border-edge bg-panel text-xs font-mono">
      <div className="flex items-center gap-6 px-4 py-2">
        <span className="text-accent font-semibold">{stats.machineName}</span>

        {[
          { label: "CPU", val: simulated.cpu },
          { label: "MEM", val: simulated.mem },
          { label: "DISK", val: simulated.disk },
        ].map(({ label, val }) => (
          <div key={label} className="flex items-center gap-2">
            <span className="text-dim">{label}</span>
            <div className="w-16 h-1.5 bg-edge rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${val}%`, backgroundColor: barColor(val) }}
              />
            </div>
            <span className="text-primary w-8 text-right tabular-nums">{val}%</span>
          </div>
        ))}

        <div className="flex items-center gap-1">
          <span className="text-dim">TEMP</span>
          <span className="text-primary tabular-nums w-12">{simulated.temp}°C</span>
        </div>

        <div className="flex items-center gap-1">
          <span className="text-dim">FREQ</span>
          <span className="text-primary tabular-nums w-14">{stats.freq} GHz</span>
        </div>

        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColors[simStatus]}`}>
          {STATUS_LABELS[simStatus]}
        </span>

        <div className="flex items-center gap-1 ml-auto">
          <span className="text-dim">Simulate load</span>
          <button onClick={onStressDown} className="px-2 py-0.5 bg-edge rounded hover:bg-edge-dark">-</button>
          <button onClick={onStressUp} className="px-2 py-0.5 bg-edge rounded hover:bg-edge-dark">+</button>
        </div>
      </div>
    </div>
  );
};

export default MachineBar;
