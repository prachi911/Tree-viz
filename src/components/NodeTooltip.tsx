import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface NodeTooltipProps {
  children: React.ReactNode;
  label: string;
  value: any;
  type: string;
}

export const NodeTooltip = ({ children, label, value, type }: NodeTooltipProps) => {
  let displayValue: string;
  if (value === null) {
    displayValue = 'null';
  } else if (value === undefined) {
    displayValue = 'undefined';
  } else if (typeof value === 'object') {
    displayValue = `{${Object.keys(value ?? {}).length} ${Array.isArray(value) ? 'items' : 'keys'}}`;
  } else {
    displayValue = String(value);
  }

  return (
    <TooltipProvider>
      <Tooltip delayDuration={200}>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent className="max-w-xs">
          <div className="space-y-1">
            <div className="font-semibold text-primary">{label}</div>
            <div className="text-xs text-muted-foreground">Type: {type}</div>
            <div className="text-sm font-mono truncate">{displayValue}</div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
