import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { Copy, Focus, Clipboard } from "lucide-react";
import { toast } from "sonner";

interface NodeContextMenuProps {
  children: React.ReactNode;
  path: string;
  value: any;
}

export const NodeContextMenu = ({ children, path, value }: NodeContextMenuProps) => {
  const copyPath = () => {
    navigator.clipboard.writeText(path);
    toast.success("Copied JSONPath!", { description: path });
  };

  const copyValue = () => {
    navigator.clipboard.writeText(JSON.stringify(value, null, 2));
    toast.success("Copied Value!");
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
      <ContextMenuContent className="w-64">
        <ContextMenuItem onClick={copyPath} className="gap-2">
          <Copy className="h-4 w-4" />
          Copy JSONPath
        </ContextMenuItem>
        <ContextMenuItem onClick={copyValue} className="gap-2">
          <Clipboard className="h-4 w-4" />
          Copy Value
        </ContextMenuItem>
        <ContextMenuItem className="gap-2">
          <Focus className="h-4 w-4" />
          Focus Node
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
};
