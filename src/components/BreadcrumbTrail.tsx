import { ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

interface BreadcrumbTrailProps {
  path: string[];
  onNavigate?: (index: number) => void;
}

export const BreadcrumbTrail = ({ path, onNavigate }: BreadcrumbTrailProps) => {
  if (path.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center gap-1 px-4 py-2 bg-card border border-border rounded-lg overflow-x-auto"
    >
      <span className="text-xs text-muted-foreground font-medium">Path:</span>
      {path.map((segment, index) => (
        <div key={index} className="flex items-center gap-1">
          {index > 0 && <ChevronRight className="h-3 w-3 text-muted-foreground" />}
          <button
            onClick={() => onNavigate?.(index)}
            className="text-sm font-mono px-2 py-0.5 rounded hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            {segment}
          </button>
        </div>
      ))}
    </motion.div>
  );
};
