"use client";

import dynamic from "next/dynamic";

const QRCodeSVG = dynamic(
  () => import("qrcode.react").then((mod) => ({ default: mod.QRCodeSVG })),
  { ssr: false },
);
import type { Build } from "@/types";

interface BuildListProps {
  builds: Build[];
  selected: Build | null;
  onSelect: (build: Build) => void;
  onRunCheck: () => void;
  checking: boolean;
  qrUrl: string;
}

const BuildList = ({
  builds,
  selected,
  onSelect,
  onRunCheck,
  checking,
  qrUrl,
}: BuildListProps) => (
  <div className="flex flex-col h-full p-3 gap-3">
    <span className="text-[10px] font-semibold tracking-widest uppercase text-dim">
      Build List
    </span>

    <div className="flex flex-col gap-1">
      {builds.map((build) => (
        <button
          key={build.id}
          onClick={() => onSelect(build)}
          className={`text-left px-3 py-2 rounded text-xs font-mono transition-colors
            ${
              selected?.id === build.id
                ? "border-l-2 border-accent bg-accent/20 text-primary"
                : "border-l-2 border-transparent text-dim hover:text-primary hover:bg-edge"
            }`}
        >
          {build.name}
        </button>
      ))}
    </div>

    <div className="mt-auto flex flex-col gap-3 pb-4">
      <div className="text-[12px] text-dim font-mono">
        Selected: <span className="text-primary">{selected?.name ?? "—"}</span>
      </div>

      <button
        onClick={onRunCheck}
        disabled={!selected || checking}
        suppressHydrationWarning
        className="w-full py-2 px-3 rounded text-xs font-semibold bg-accent text-white
          hover:bg-accent-hi disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        {checking ? "Checking…" : "Run AI build check"}
      </button>

      <div className="flex flex-col items-center gap-2 mt-2 pb-4">
        <div className="border-5 border-black light:border-black rounded-lg p-3 bg-black">
          <QRCodeSVG
            value={qrUrl}
            size={120}
            bgColor="#0a0e14"
            fgColor="#ffffff"
          />
        </div>
        <span className="text-xs text-dim text-center">
          Scan to try it on your phone
        </span>
      </div>
    </div>
  </div>
);

export default BuildList;
