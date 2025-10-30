import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { GitBranch, Network, Table2 } from "lucide-react";
import { motion } from "framer-motion";

interface ViewTabsProps {
  children: {
    tree: React.ReactNode;
    graph: React.ReactNode;
    table: React.ReactNode;
  };
}

export const ViewTabs = ({ children }: ViewTabsProps) => {
  return (
    <Tabs defaultValue="tree" className="w-full h-full flex flex-col">
      <TabsList className="grid w-full max-w-md mx-auto grid-cols-3 mb-4">
        <TabsTrigger value="tree" className="flex items-center gap-2">
          <GitBranch className="h-4 w-4" />
          <span className="hidden sm:inline">Tree</span>
        </TabsTrigger>
        <TabsTrigger value="graph" className="flex items-center gap-2">
          <Network className="h-4 w-4" />
          <span className="hidden sm:inline">Graph</span>
        </TabsTrigger>
        <TabsTrigger value="table" className="flex items-center gap-2">
          <Table2 className="h-4 w-4" />
          <span className="hidden sm:inline">Table</span>
        </TabsTrigger>
      </TabsList>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex-1 overflow-hidden"
      >
        <TabsContent value="tree" className="h-full mt-0">
          {children.tree}
        </TabsContent>
        <TabsContent value="graph" className="h-full mt-0">
          {children.graph}
        </TabsContent>
        <TabsContent value="table" className="h-full mt-0">
          {children.table}
        </TabsContent>
      </motion.div>
    </Tabs>
  );
};
