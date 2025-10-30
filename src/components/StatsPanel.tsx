import { motion } from "framer-motion";
import { Hash, Layers, Database, GitBranch, EyeOff } from "lucide-react";
import CountUp from "react-countup";
import { useState } from "react";

interface StatsPanelProps {
  stats: {
    totalKeys: number;
    maxDepth: number;
    arrayCount: number;
    objectCount: number;
  };
}

export const StatsPanel = ({ stats, floating = false, showHide, onHide }: StatsPanelProps & { floating?: boolean, showHide?: boolean, onHide?: () => void }) => {
  const statItems = [
    { icon: Hash, label: "Keys", value: stats.totalKeys, color: "text-primary" },
    { icon: Layers, label: "Depth", value: stats.maxDepth, color: "text-accent" },
    { icon: GitBranch, label: "Arrays", value: stats.arrayCount, color: "text-node-array" },
    { icon: Database, label: "Objects", value: stats.objectCount, color: "text-node-object" },
  ];
  const [showAll, setShowAll] = useState(true);
  // Only one state for bubble group drag position
  const [pos, setPos] = useState({ x: 0, y: 0 });
  return (
    <motion.div
      className={`${
        floating ?
          'fixed z-50 flex gap-2 flex-wrap md:left-10 md:top-10 select-none' :
          'grid grid-cols-2 md:grid-cols-4 gap-3 select-none'
      }`}
      style={floating ? { left: 16 + pos.x, top: 16 + pos.y } : undefined}
      drag={floating}
      dragMomentum={true}
      dragElastic={0.55}
      dragConstraints={floating ? { left: 0, right: window.innerWidth - 320, top: 0, bottom: window.innerHeight - 120 } : false}
      onDragEnd={floating ? (e, info) => setPos({ x: pos.x + info.point.x - info.offset.x, y: pos.y + info.point.y - info.offset.y }) : undefined}
      whileTap={{ scale: 0.97, zIndex: 999 }}
      initial={floating ? { x: 0, y: 0 } : false}
    >
      {showHide && floating && (
        <button
          onClick={onHide}
          title="Hide stats"
          className="absolute -top-5 -right-5 bg-background/90 backdrop-blur border border-border text-muted-foreground rounded-full w-8 h-8 flex items-center justify-center shadow hover:bg-background/95 focus:outline-none z-50"
          tabIndex={0}
          style={{ pointerEvents: 'all' }}
        >
          <EyeOff className="h-5 w-5" />
        </button>
      )}
      {statItems.map((item, index) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, y: 20, scale: 0.8 }}
          animate={{ opacity: showAll ? 1 : index === 0 ? 1 : 0, scale: showAll || index === 0 ? 1 : 0.8, y: 0 }}
          transition={{ delay: index * 0.07 }}
          className={`cursor-pointer
            w-20 h-20 md:w-24 md:h-24 aspect-square
            flex flex-col items-center justify-center
            shadow-xl
            border-2 border-primary/60
            bg-gradient-to-br from-primary/70 via-background/80 to-card/60
            hover:scale-105 duration-150
            relative isolate backdrop-blur-lg
            rounded-full
            ${showAll || index === 0 ? '' : 'pointer-events-none opacity-30'}
            ${item.color}
          `}
        >
          <div className="flex flex-col items-center gap-0.5 mb-0">
            <item.icon className={`h-5 w-5 md:h-6 md:w-6 ${item.color}`} style={{ filter: 'drop-shadow(0 0 5px currentColor)' }} />
            <span className="text-[10px] md:text-xs font-bold uppercase tracking-wide drop-shadow-md whitespace-nowrap text-center">
              {item.label}
              {/* Always show collapse/expand toggle on first bubble */}
              {index === 0 && (
                <button
                  type="button"
                  aria-label={showAll ? "Hide stat bubbles" : "Show stat bubbles"}
                  onClick={e => { e.stopPropagation(); setShowAll(s => !s); }}
                  className="ml-2 bg-background/60 ring-1 ring-border rounded-full px-2 py-1 text-xs font-semibold shadow hover:bg-primary/90 hover:text-white transition-all"
                  style={{ pointerEvents: 'all', zIndex: 10 }}
                >
                  {showAll ? "−" : "+"}
                </button>
              )}
            </span>
          </div>
          <div className="text-xl md:text-2xl font-extrabold text-center">
            <CountUp end={item.value} duration={1.1} />
          </div>
          {floating && <div className="absolute inset-0 ring-2 ring-primary/40 rounded-full blur-[2px] animate-pulse -z-10" />}
        </motion.div>
      ))}
    </motion.div>
  );
};
