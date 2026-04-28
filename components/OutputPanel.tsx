import type { AiCheckResponse } from "@/types";

interface OutputPanelProps {
  verdict: AiCheckResponse | null;
  checking: boolean;
}

const verdictStyles = {
  go: "border-ok text-ok",
  partial: "border-warn text-warn",
  "no-go": "border-err text-err",
};

const OutputPanel = ({ verdict, checking }: OutputPanelProps) => (
  <div className="flex flex-col p-4 gap-4">
    <div className="flex items-center justify-between">
      <span className="text-[10px] font-semibold tracking-widest uppercase text-dim">
        AI Verdict
      </span>
      <span className="text-[10px] px-2 py-0.5 rounded bg-edge text-dim font-mono">
        Groq · llama-3.3-70b-versatile
      </span>
    </div>

    {checking && (
      <div className="flex flex-col gap-2 animate-pulse">
        <div className="h-4 bg-edge rounded w-3/4" />
        <div className="h-4 bg-edge rounded w-full" />
        <div className="h-4 bg-edge rounded w-2/3" />
      </div>
    )}

    {!checking && !verdict && (
      <p className="text-xs text-dim font-mono">
        Select a build and run a check to see the verdict.
      </p>
    )}

    {!checking && verdict && (
      <>
        <div
          className={`border rounded p-3 flex flex-col gap-1 ${verdictStyles[verdict.verdict]}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide">
              {verdict.verdict}
            </span>
            <span className="text-xs font-bold tabular-nums">
              {verdict.quantity} unit{verdict.quantity !== 1 ? "s" : ""} buildable
            </span>
          </div>
          <span className="text-sm font-semibold text-primary">
            {verdict.title}
          </span>
          <span className="text-xs text-dim">{verdict.body}</span>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[10px] font-semibold tracking-widest uppercase text-dim">
            Prompt sent to AI
          </span>
          <pre className="text-[10px] font-mono text-dim whitespace-pre-wrap wrap-break-word bg-panel p-2 rounded border border-edge">
            {verdict.promptSent}
          </pre>
        </div>
      </>
    )}
  </div>
);

export default OutputPanel;
