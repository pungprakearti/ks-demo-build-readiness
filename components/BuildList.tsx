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

      <div className="flex flex-col items-center gap-2 mt-2 pb-2">
        <div className="flex items-center gap-3 justify-between w-full px-8">
          <div>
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
          <a
            href="https://github.com/pungprakearti/ks-demo-build-readiness"
            target="_blank"
            rel="noreferrer"
            title="View on GitHub"
            className="text-dim hover:text-primary transition-colors"
          >
            <svg height="50" width="50" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  </div>
);

export default BuildList;
