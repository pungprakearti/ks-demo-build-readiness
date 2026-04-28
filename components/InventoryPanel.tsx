import type { Part, Tool } from "@/types";

interface InventoryPanelProps {
  parts: Part[];
  tools: Tool[];
  neededPartIds: number[];
  blockedPartIds: number[];
  neededToolIds: number[];
  blockedToolIds: number[];
}

const InventoryPanel = ({
  parts,
  tools,
  neededPartIds,
  blockedPartIds,
  neededToolIds,
  blockedToolIds,
}: InventoryPanelProps) => (
  <div className="flex flex-col p-4 gap-6">
    <div>
      <span className="text-[10px] font-semibold tracking-widest uppercase text-dim">
        Parts
      </span>
      <div className="mt-2 flex flex-col gap-1">
        {parts.map((part) => {
          const needed = neededPartIds.includes(part.id);
          const blocked = blockedPartIds.includes(part.id);
          return (
            <div
              key={part.id}
              className={`flex justify-between items-center px-3 py-1.5 rounded text-xs font-mono border
                ${
                  blocked
                    ? "bg-err/10 light:bg-err/25 text-err border-err/30 light:border-err/50"
                    : needed
                      ? "bg-ok/10 light:bg-ok/25 text-ok light:text-green-700 border-ok/30 light:border-ok/50"
                      : "text-dim border-edge"
                }`}
            >
              <span>{part.name}</span>
              <span>{part.stock} in stock</span>
            </div>
          );
        })}
      </div>
    </div>

    <div>
      <span className="text-[10px] font-semibold tracking-widest uppercase text-dim">
        Tools
      </span>
      <div className="mt-2 flex flex-col gap-1">
        {tools.map((tool) => {
          const needed = neededToolIds.includes(tool.id);
          const blocked = blockedToolIds.includes(tool.id);
          return (
            <div
              key={tool.id}
              className={`flex justify-between items-center px-3 py-1.5 rounded text-xs font-mono border
                ${
                  blocked
                    ? "bg-err/10 light:bg-err/25 text-err border-err/30 light:border-err/50"
                    : needed
                      ? "bg-ok/10 light:bg-ok/25 text-ok light:text-green-700 border-ok/30 light:border-ok/50"
                      : "text-dim border-edge"
                }`}
            >
              <span>{tool.name}</span>
              <span>{tool.is_available ? "Available" : "In use"}</span>
            </div>
          );
        })}
      </div>
    </div>
  </div>
);

export default InventoryPanel;
