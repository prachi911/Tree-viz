import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  useNodesState,
  useEdgesState,
  ConnectionLineType,
  Panel,
  ReactFlowProvider,
  useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { CustomNode, CustomNodeData } from "./CustomNode";
import { Toolbar } from "./Toolbar";
import { SearchBar } from "./SearchBar";
import { StatsPanel } from "./StatsPanel";
import { BreadcrumbTrail } from "./BreadcrumbTrail";
import { ViewTabs } from "./ViewTabs";
import { GraphView } from "./GraphView";
import { TableView } from "./TableView";
import { toast } from "sonner";
import { JSONPath } from "jsonpath-plus";
import { toPng } from "html-to-image";
import { Maximize2, Minimize2 } from "lucide-react";

interface TreeVisualizationProps {
  data: any;
  treeTheme?: string;
}

const themePalettes = {
  default: {
    gradient: 'from-[#ffe8a7] to-[#ff81e8]',
    nodeText: 'text-black',
    edge: '#ff81e8',
    dot: 'from-[#f4b400] to-[#e140ff]'
  },
  neon: {
    gradient: 'from-[#0ff] via-[#fff900] to-[#f0f]',
    nodeText: 'text-black',
    edge: '#f0f',
    dot: 'from-[#0ff] to-[#fff900]'
  },
  dark: {
    gradient: 'from-[#232324] to-[#1e046a]',
    nodeText: 'text-white',
    edge: '#5465ff',
    dot: 'from-[#668cff] to-[#1e046a]'
  },
  pastel: {
    gradient: 'from-[#e0fff7] to-[#ffe4ec]',
    nodeText: 'text-black',
    edge: '#fca4f2',
    dot: 'from-[#eeaacd] to-[#ffefd6]'
  },
  classic: {
    gradient: 'from-[#44A] to-[#F4C430]',
    nodeText: 'text-white',
    edge: '#F4C430',
    dot: 'from-[#44A] to-[#F4C430]'
  },
  light: {
    gradient: 'from-[#fff] to-[#f3f2ef]',
    nodeText: 'text-black',
    edge: '#b0b0b0',
    dot: 'from-[#fff1bd] to-[#e5e6e4]'
  },
};

const nodeTypes = {
  custom: CustomNode,
};

const TreeVisualizationInner = ({ data, treeTheme = 'default' }: TreeVisualizationProps) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchPaths, setSearchPaths] = useState<string[]>([]);
  const [highlightedPath, setHighlightedPath] = useState<string[]>([]);
  const reactFlowInstance = useReactFlow();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const theme = themePalettes[treeTheme] || themePalettes['default'];

  // Generate nodes and edges from JSON data
  const generateGraph = useCallback((jsonData: any) => {
    const newNodes: Node<CustomNodeData>[] = [];
    const newEdges: Edge[] = [];
    const paths: string[] = [];
    let nodeId = 0;

    const getNodeType = (value: any): "object" | "array" | "primitive" => {
      if (Array.isArray(value)) return "array";
      if (value !== null && typeof value === "object") return "object";
      return "primitive";
    };

    // Calculate subtree widths first (bottom-up)
    const calculateWidth = (obj: any): number => {
      const type = getNodeType(obj);
      const minNodeSpacing = 380;
      
      if (type === "primitive") {
        return minNodeSpacing;
      } else if (type === "array") {
        if (obj.length === 0) return minNodeSpacing;
        const childWidths = obj.map((item: any) => calculateWidth(item));
        return Math.max(minNodeSpacing, childWidths.reduce((sum: number, w: number) => sum + w, 0));
      } else if (type === "object") {
        const entries = Object.entries(obj);
        if (entries.length === 0) return minNodeSpacing;
        const childWidths = entries.map(([_, v]) => calculateWidth(v));
        return Math.max(minNodeSpacing, childWidths.reduce((sum: number, w: number) => sum + w, 0));
      }
      return minNodeSpacing;
    };

    // Position nodes using calculated widths
    const traverse = (
      obj: any,
      parentId: string | null,
      key: string,
      path: string,
      level: number,
      xOffset: number,
      availableWidth: number
    ): void => {
      const currentId = `node-${nodeId++}`;
      const type = getNodeType(obj);
      
      paths.push(path);

      newNodes.push({
        id: currentId,
        type: "custom",
        position: { x: xOffset, y: level * 240 },
        data: {
          label: key,
          type,
          value: type === "primitive" ? obj : undefined,
          path,
          isHighlighted: false,
          themeKey: treeTheme,
          level, // <-- pass node level
        },
      });

      if (parentId) {
        newEdges.push({
          id: `edge-${parentId}-${currentId}`,
          source: parentId,
          target: currentId,
          type: ConnectionLineType.SmoothStep,
          animated: false,
          style: { stroke: theme.edge, strokeWidth: 4, opacity: 0.85 }, // Brighter and thicker line
        });
      }

      if (type === "object") {
        const entries = Object.entries(obj);
        const childWidths = entries.map(([_, v]) => calculateWidth(v));
        const totalWidth = childWidths.reduce((sum, w) => sum + w, 0);
        
        let currentX = xOffset - totalWidth / 2;
        
        entries.forEach(([k, v], index) => {
          const childWidth = childWidths[index];
          const childCenter = currentX + childWidth / 2;
          traverse(v, currentId, k, `${path}.${k}`, level + 1, childCenter, childWidth);
          currentX += childWidth;
        });
      } else if (type === "array") {
        const childWidths = obj.map((item: any) => calculateWidth(item));
        const totalWidth = childWidths.reduce((sum: number, w: number) => sum + w, 0);
        
        let currentX = xOffset - totalWidth / 2;
        
        obj.forEach((item: any, index: number) => {
          const childWidth = childWidths[index];
          const childCenter = currentX + childWidth / 2;
          traverse(item, currentId, `[${index}]`, `${path}[${index}]`, level + 1, childCenter, childWidth);
          currentX += childWidth;
        });
      }
    };

    // root at level 0:
    const totalWidth = calculateWidth(jsonData);
    traverse(jsonData, null, "root", "$", 0, 0, totalWidth);
    
    setNodes(newNodes);
    setEdges(newEdges);
    setSearchPaths(paths);

    // Fit view after a short delay to allow layout to settle
    setTimeout(() => {
      reactFlowInstance.fitView({ padding: 0.2, duration: 500 });
    }, 100);
  }, [setNodes, setEdges, reactFlowInstance, treeTheme]);

  useEffect(() => {
    if (data) {
      generateGraph(data);
      // Save to localStorage
      localStorage.setItem("jsonTreeData", JSON.stringify(data));
    }
  }, [data, generateGraph]);

  // Calculate stats
  const stats = useMemo(() => {
    const calculateStats = (obj: any, depth = 0): any => {
      let keys = 0;
      let maxDepth = depth;
      let arrays = 0;
      let objects = 0;

      if (Array.isArray(obj)) {
        arrays++;
        obj.forEach((item) => {
          const childStats = calculateStats(item, depth + 1);
          keys += childStats.keys;
          maxDepth = Math.max(maxDepth, childStats.maxDepth);
          arrays += childStats.arrays;
          objects += childStats.objects;
        });
      } else if (obj !== null && typeof obj === "object") {
        objects++;
        Object.entries(obj).forEach(([key, value]) => {
          keys++;
          const childStats = calculateStats(value, depth + 1);
          keys += childStats.keys;
          maxDepth = Math.max(maxDepth, childStats.maxDepth);
          arrays += childStats.arrays;
          objects += childStats.objects;
        });
      }

      return { keys, maxDepth, arrays, objects };
    };

    const result = calculateStats(data);
    return {
      totalKeys: result.keys,
      maxDepth: result.maxDepth,
      arrayCount: result.arrays,
      objectCount: result.objects,
    };
  }, [data]);

  const handleSearch = useCallback(
    (query: string) => {
      if (!query) {
        setNodes((nds) =>
          nds.map((node) => ({
            ...node,
            data: { ...node.data, isHighlighted: false },
          }))
        );
        setEdges((eds) =>
          eds.map((edge) => ({ ...edge, isHighlighted: false, style: { ...edge.style, stroke: edge.style?.stroke || 'hsl(var(--muted-foreground))', strokeWidth: 4, opacity: 0.85 } }))
        );
        setHighlightedPath([]);
        return;
      }
      try {
        const results = JSONPath({ path: query, json: data, resultType: "path" });
        if (results.length > 0) {
          const matchedPath = results[0];
          const pathSegments = matchedPath
            .replace(/^\$/, "")
            .split(/[.\[\]]/)
            .filter(Boolean);
          setHighlightedPath(["root", ...pathSegments]);
          // Build all path strings in the path to highlight ancestors
          let fullPath = "$";
          const paths = [fullPath];
          pathSegments.forEach(segment => {
            if (/^\d+$/.test(segment)) {
              fullPath += `[${segment}]`;
            } else {
              fullPath += fullPath === "$" ? `.${segment}` : `.${segment}`;
            }
            paths.push(fullPath);
          });
          setNodes((nds) =>
            nds.map((node) => ({
              ...node,
              data: { ...node.data, isHighlighted: paths.includes(node.data.path) },
            }))
          );
          setEdges((eds) =>
            eds.map((edge) => {
              const sourceNode = nodes.find((n) => n.id === edge.source);
              const targetNode = nodes.find((n) => n.id === edge.target);
              const sourceIsHL = sourceNode && paths.includes(sourceNode.data.path);
              const targetIsHL = targetNode && paths.includes(targetNode.data.path);
              return {
                ...edge,
                isHighlighted: !!(sourceIsHL && targetIsHL),
                style: {
                  ...edge.style,
                  stroke: (sourceIsHL && targetIsHL) ? 'gold' : 'hsl(var(--muted-foreground))',
                  strokeWidth: (sourceIsHL && targetIsHL) ? 7 : 4,
                  opacity: (sourceIsHL && targetIsHL) ? 1 : 0.6
                }
              }
            })
          );
          const targetNode = nodes.find((n) => n.data.path === matchedPath);
          if (targetNode) {
            reactFlowInstance.fitView({
              nodes: [targetNode],
              padding: 0.5,
              duration: 800,
            });
          }
          toast.success("Match found!", { description: matchedPath });
        } else {
          toast.error("No match found", { description: "Try a different path" });
          setHighlightedPath([]);
        }
      } catch (error) {
        toast.error("Invalid JSONPath", {
          description: (error as Error).message,
        });
        setHighlightedPath([]);
      }
    },
    [data, nodes, setNodes, setEdges, reactFlowInstance]
  );

  const handleZoomIn = () => reactFlowInstance.zoomIn({ duration: 300 });
  const handleZoomOut = () => reactFlowInstance.zoomOut({ duration: 300 });
  const handleFitView = () => reactFlowInstance.fitView({ padding: 0.2, duration: 500 });

  const handleCollapseAll = useCallback(() => {
    setIsCollapsed(true);
    toast.info("Collapse all not yet implemented");
  }, []);

  const handleExpandAll = useCallback(() => {
    setIsCollapsed(false);
    toast.info("Expand all not yet implemented");
  }, []);

  const handleClear = useCallback(() => {
    setNodes([]);
    setEdges([]);
    setHighlightedPath([]);
    localStorage.removeItem("jsonTreeData");
    toast.success("Cleared!");
  }, [setNodes, setEdges]);

  const handleDownload = useCallback(() => {
    if (reactFlowWrapper.current) {
      toPng(reactFlowWrapper.current, {
        backgroundColor: "hsl(var(--background))",
        cacheBust: true,
      })
        .then((dataUrl) => {
          const link = document.createElement("a");
          link.download = "json-tree.png";
          link.href = dataUrl;
          link.click();
        })
        .catch((err) => {
          console.error("Failed to download image", err);
          toast.error("Failed to download image");
        });
    }
  }, []);

  const handleCopyJSON = useCallback(() => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    toast.success("Copied JSON to clipboard!");
  }, [data]);

  const handleReset = useCallback(() => {
    generateGraph(data);
    toast.success("View reset!");
  }, [data, generateGraph]);

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col bg-background" ref={reactFlowWrapper}>
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <SearchBar onSearch={handleSearch} suggestions={searchPaths} />
        <Toolbar
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onFitView={handleFitView}
          onCollapseAll={handleCollapseAll}
          onExpandAll={handleExpandAll}
          onClear={handleClear}
          onDownload={handleDownload}
          onCopyJSON={handleCopyJSON}
          onReset={handleReset}
          isCollapsed={isCollapsed}
        />
      </div>
      <div className="mb-5" />

      {highlightedPath.length > 0 && <BreadcrumbTrail path={highlightedPath} />}

      <div className="flex-1 rounded-xl overflow-hidden mt-0">
        <ViewTabs>
          {{
            tree: (
              <div className="h-full rounded-xl border-2 border-border bg-card overflow-hidden relative">
                <ReactFlow
                  nodes={nodes}
                  edges={edges}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  nodeTypes={nodeTypes}
                  connectionLineType={ConnectionLineType.SmoothStep}
                  fitView
                  minZoom={0.1}
                  maxZoom={2}
                  defaultEdgeOptions={{ type: ConnectionLineType.SmoothStep, animated: false }}
                >
                  <Background className="bg-transparent" gap={24} size={1} color="#333" />
                  <Controls
                    className="!bg-white/10 !backdrop-blur-lg !rounded-2xl !p-3 !shadow-2xl !border-4 !border-black/60"
                    style={{ color: '#fff', background: 'rgba(30,30,30,0.70)', boxShadow: '0 6px 24px 4px #0008', borderRadius: '1.3rem', border: '4px solid #18191B', padding: '1.1rem', zIndex: 21 }}
                    buttonClassName="!rounded-full !backdrop-blur-xl !bg-white/20 !shadow-lg !m-3 !p-3 !transition-transform !hover:scale-110 !hover:shadow-xl !active:scale-90 !border-accent focus-within:ring-2 focus-within:ring-accent/70"
                    buttonStyle={{ color: '#fff', background: 'rgba(255,255,255,0.11)', borderRadius: '50%', margin: '1rem 0', boxShadow: '0 2px 10px #2227' }}
                  />
                  <MiniMap
                    className="bg-card border border-border"
                    nodeColor={(node) => {
                      const data = node.data as Record<string, unknown> as CustomNodeData;
                      switch (data.type) {
                        case "object": return "hsl(var(--node-object))";
                        case "array": return "hsl(var(--node-array))";
                        case "primitive": return "hsl(var(--node-primitive))";
                        default: return "hsl(var(--muted))";
                      }
                    }}
                  />
                </ReactFlow>
              </div>
            ),
            graph: <GraphView data={data} />, 
            table: <TableView data={data} />,
          }}
        </ViewTabs>
      </div>
      {/* STATS PANEL BELOW THE CANVAS, centered */}
      <div className="w-full flex justify-center mt-6 mb-3">
        <StatsPanel stats={stats} />
      </div>
      {/* CSS overrides for Controls icons */}
      <style>{`
      .react-flow__controls-button svg {
        fill: #000 !important;
        stroke: #000 !important;
        color: #000 !important;
        filter: drop-shadow(0 1px 6px #fff) drop-shadow(0 0px 2px #fff);  
        width: 2.1em !important;
        height: 2.1em !important;
      }
      `}</style>
    </div>
  );
};

export const TreeVisualization = (props: TreeVisualizationProps) => (
  <ReactFlowProvider>
    <TreeVisualizationInner {...props} />
  </ReactFlowProvider>
);
