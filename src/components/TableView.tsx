import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Copy } from "lucide-react";
import { toast } from "sonner";

interface TableViewProps {
  data: any;
}

interface FlattenedRow {
  path: string;
  value: string;
  type: string;
}

export const TableView = ({ data }: TableViewProps) => {
  const flattenedData = useMemo(() => {
    const result: FlattenedRow[] = [];
    
    const flatten = (obj: any, prefix = "$") => {
      if (obj === null || obj === undefined) {
        result.push({ path: prefix, value: String(obj), type: typeof obj });
        return;
      }

      if (Array.isArray(obj)) {
        obj.forEach((item, index) => {
          flatten(item, `${prefix}[${index}]`);
        });
      } else if (typeof obj === "object") {
        Object.entries(obj).forEach(([key, value]) => {
          const newPath = prefix === "$" ? `$.${key}` : `${prefix}.${key}`;
          flatten(value, newPath);
        });
      } else {
        result.push({
          path: prefix,
          value: String(obj),
          type: typeof obj,
        });
      }
    };

    flatten(data);
    return result;
  }, [data]);

  const copyPath = (path: string) => {
    navigator.clipboard.writeText(path);
    toast.success("Copied!", { description: `JSONPath: ${path}` });
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "string":
        return "text-node-string";
      case "number":
        return "text-node-number";
      case "boolean":
        return "text-node-boolean";
      default:
        return "text-muted-foreground";
    }
  };

  return (
    <div className="h-full flex flex-col">
      <ScrollArea className="flex-1 rounded-lg border border-border bg-card/50">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50%] font-bold">JSONPath</TableHead>
              <TableHead className="w-[35%] font-bold">Value</TableHead>
              <TableHead className="w-[15%] font-bold">Type</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {flattenedData.map((row, index) => (
              <motion.tr
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.02 }}
                className="border-b border-border/50 hover:bg-accent/20 transition-colors group"
              >
                <TableCell className="font-mono text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-primary">{row.path}</span>
                    <button
                      onClick={() => copyPath(row.path)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-accent rounded"
                      title="Copy JSONPath"
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                  </div>
                </TableCell>
                <TableCell className="font-mono text-xs truncate max-w-xs">
                  {row.value}
                </TableCell>
                <TableCell className={`text-xs font-semibold ${getTypeColor(row.type)}`}>
                  {row.type}
                </TableCell>
              </motion.tr>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
    </div>
  );
};
