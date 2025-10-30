import { ZoomIn, ZoomOut, Maximize2, Minimize2, Trash2, Download, Copy, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

interface ToolbarProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
  onCollapseAll: () => void;
  onExpandAll: () => void;
  onClear: () => void;
  onDownload: () => void;
  onCopyJSON: () => void;
  onReset: () => void;
  isCollapsed: boolean;
}

export const Toolbar = ({
  onZoomIn,
  onZoomOut,
  onFitView,
  onCollapseAll,
  onExpandAll,
  onClear,
  onDownload,
  onCopyJSON,
  onReset,
  isCollapsed,
}: ToolbarProps) => {
  const handleDownload = () => {
    onDownload();
    toast.success("Downloaded!", { description: "Tree exported as image" });
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex items-center gap-1 bg-card border border-border rounded-lg p-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={onZoomIn}
          className="h-8 hover:bg-accent"
          title="Zoom In"
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onZoomOut}
          className="h-8 hover:bg-accent"
          title="Zoom Out"
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onFitView}
          className="h-8 hover:bg-accent"
          title="Fit View"
        >
          <Maximize2 className="h-4 w-4" />
        </Button>
      </div>

      <Separator orientation="vertical" className="h-8" />

      <div className="flex items-center gap-1 bg-card border border-border rounded-lg p-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDownload}
          className="h-8 hover:bg-accent"
          title="Download as Image"
        >
          <Download className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onCopyJSON}
          className="h-8 hover:bg-accent"
          title="Copy JSON"
        >
          <Copy className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="h-8 hover:bg-accent"
          title="Reset View"
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="h-8 hover:bg-accent hover:text-destructive"
          title="Clear"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
