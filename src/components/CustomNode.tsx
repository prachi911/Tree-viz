import { memo, useEffect, useState } from "react";
import { Handle, Position } from "@xyflow/react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { NodeContextMenu } from "./ContextMenu";
import { NodeTooltip } from "./NodeTooltip";

export interface CustomNodeData extends Record<string, unknown> {
  label: string;
  type: "object" | "array" | "primitive";
  value?: any;
  path: string;
  isHighlighted?: boolean;
}

// Define the palettes (should match TreeVisualization)
const themePalettes = {
  default: {
    gradient: 'from-[#ffe8a7] to-[#ff81e8]',
    shadow: 'shadow-[0_4px_32px_4px_rgba(255,128,255,0.08)]',
    dot: 'from-[#f4b400] to-[#e140ff]',
    text: 'text-black'
  },
  neon: {
    gradient: 'from-[#0ff] via-[#fff900] to-[#f0f]',
    shadow: 'shadow-[0_4px_32px_0px_rgba(240,0,255,0.12)]',
    dot: 'from-[#0ff] to-[#fff900]',
    text: 'text-black'
  },
  dark: {
    gradient: 'from-[#232324] to-[#1e046a]',
    shadow: 'shadow-[0_6px_38px_4px_rgba(38,52,120,0.18)]',
    dot: 'from-[#668cff] to-[#1e046a]',
    text: 'text-white'
  },
  pastel: {
    gradient: 'from-[#e0fff7] to-[#ffe4ec]',
    shadow: 'shadow-[0_4px_32px_4px_rgba(255,122,222,0.05)]',
    dot: 'from-[#eeaacd] to-[#ffefd6]',
    text: 'text-black'
  },
  classic: {
    gradient: 'from-[#44A] to-[#F4C430]',
    shadow: 'shadow-[0_6px_26px_3px_rgba(68,68,170,0.12)]',
    dot: 'from-[#44A] to-[#F4C430]',
    text: 'text-white'
  },
  light: {
    gradient: 'from-[#fff] to-[#f3f2ef]',
    shadow: 'shadow-[0_2px_16px_2px_rgba(170,170,170,0.08)]',
    dot: 'from-[#fff1bd] to-[#e5e6e4]',
    text: 'text-black'
  },
};

const levelPalette = [
  // You can pick distinct nice Tailwind or hex classes here:
  'from-blue-400 to-blue-600',       // level 0
  'from-green-400 to-teal-500',      // level 1
  'from-yellow-400 to-orange-500',   // level 2
  'from-pink-400 to-fuchsia-500',    // level 3
  'from-purple-400 to-indigo-600',   // level 4
  'from-rose-400 to-red-500',        // level 5
  'from-emerald-300 to-green-600',   // level 6+
];

export const CustomNode = memo(({ data }: { data: CustomNodeData & { themeKey?: string, level?: number } }) => {
  const handleCopyPath = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(data.path);
    toast.success("Path copied!", {
      description: data.path,
    });
  };

  const palette = themePalettes[data.themeKey as keyof typeof themePalettes] || themePalettes.pastel;

  // pick level color
  const colIdx = typeof data.level === 'number' ? data.level % levelPalette.length : 0;
  const nodeColor = levelPalette[colIdx];

  // Theme detection: check if 'light' or 'dark' class on document.documentElement
  const [isLight, setIsLight] = useState(false);
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const match = document.documentElement.classList.contains('light') || document.body.classList.contains('light');
      setIsLight(match);
    }
  }, []);

  // Always use dark node background in light mode, white only in dark mode
  const bgClass = isLight ? 'bg-gray-900' : 'bg-white'; 
  const labelColor = isLight ? 'text-white' : 'text-black';

  const getNodeColor = () => {
    switch (data.type) {
      case "object":
        return {
          gradient: "from-[hsl(var(--node-object))] to-[hsl(var(--primary))]",
          shadow: "shadow-[0_0_20px_hsl(var(--node-object)/0.3)]",
        };
      case "array":
        return {
          gradient: "from-[hsl(var(--node-array))] to-[hsl(var(--secondary))]",
          shadow: "shadow-[0_0_20px_hsl(var(--node-array)/0.3)]",
        };
      case "primitive":
        return {
          gradient: "from-[hsl(var(--node-primitive))] to-[hsl(var(--accent))]",
          shadow: "shadow-[0_0_20px_hsl(var(--node-primitive)/0.3)]",
        };
      default:
        return {
          gradient: "from-muted to-muted-foreground",
          shadow: "",
        };
    }
  };

  const getValueDisplay = () => {
    if (data.type === "primitive") {
      const val = data.value;
      if (typeof val === "string") return `"${val}"`;
      if (typeof val === "boolean") return val ? "true" : "false";
      if (val === null) return "null";
      return String(val);
    }
    return data.type === "array" ? "[ ]" : "{ }";
  };

  // Use a new pastel/white gradient with black text
  const colors = {
    gradient: "from-[#ffe8a7] to-[#fca4f2]",
    shadow: "shadow-[0_4px_32px_4px_rgba(255,128,255,0.08)]"
  };

  return (
    <NodeContextMenu path={data.path} value={data.value}>
      <NodeTooltip label={data.label} value={data.value} type={data.type}>
        <div className="relative group select-none">
          <Handle
            type="target"
            position={Position.Top}
            className={`!w-7 !h-7 !bg-gradient-to-br ${nodeColor} !border-2 !border-background`}
          />
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            whileHover={{ scale: 1.10, y: -4 }}
            transition={{ duration: 0.4, type: "spring", stiffness: 300 }}
            className={
              `relative overflow-visible rounded-3xl border border-gray-300 ` +
              `${bgClass} shadow-2xl `
            }
            style={{ fontFamily: "'Poppins','Inter',sans-serif", minWidth: 210, maxWidth: 450, padding: '2.1rem 1.8rem'}}
          >
            <div className="flex flex-col gap-7 px-2">
              <div className={`font-extrabold text-2xl md:text-4xl flex items-center gap-7 ${labelColor}`}>  
                <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${nodeColor} flex-shrink-0`} />
                <span className={`truncate ${labelColor}`} style={{ textShadow: isLight ? "none" : "0 1px 0 #fff9" }}>{data.label}</span>
              </div>
              {data.type === "primitive" && (
                <div className={`text-2xl md:text-3xl font-bold font-mono break-all pl-2 ${labelColor}`}>
                  {getValueDisplay()}
                </div>
              )}
            </div>
            <button
              onClick={handleCopyPath}
              className="absolute -top-3 -right-3 opacity-0 group-hover:opacity-100 transition-all bg-gradient-to-br from-primary to-accent text-primary-foreground rounded-full p-3 shadow-xl hover:scale-125"
              title="Copy path"
            >
              <Copy className="h-6 w-6" />
            </button>
          </motion.div>
          <Handle
            type="source"
            position={Position.Bottom}
            className={`!w-7 !h-7 !bg-gradient-to-br ${nodeColor} !border-2 !border-background`}
          />
        </div>
      </NodeTooltip>
    </NodeContextMenu>
  );
});

CustomNode.displayName = "CustomNode";
