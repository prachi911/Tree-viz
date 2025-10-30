import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { motion } from "framer-motion";
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface GraphViewProps {
  data: any;
}

interface GraphNode extends d3.SimulationNodeDatum {
  id: string;
  label: string;
  value: any;
  type: string;
  size: number;
}

interface GraphLink extends d3.SimulationLinkDatum<GraphNode> {
  source: string | GraphNode;
  target: string | GraphNode;
}

export const GraphView = ({ data }: GraphViewProps) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [nodeSize, setNodeSize] = useState<"small" | "large">("small");
  
  useEffect(() => {
    if (!svgRef.current || !data) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;

    const nodes: GraphNode[] = [];
    const links: GraphLink[] = [];
    let nodeId = 0;

    const getNodeColor = (type: string) => {
      switch (type) {
        case "string":
          return "hsl(var(--node-string))";
        case "number":
          return "hsl(var(--node-number))";
        case "boolean":
          return "hsl(var(--node-boolean))";
        case "array":
          return "hsl(var(--node-array))";
        case "object":
          return "hsl(var(--node-object))";
        default:
          return "hsl(var(--primary))";
      }
    };

    const processNode = (obj: any, parentId: string | null, key: string) => {
      const currentId = `node-${nodeId++}`;
      const type = Array.isArray(obj) ? "array" : typeof obj;
      
      nodes.push({
        id: currentId,
        label: key,
        value: obj,
        type,
        size: nodeSize === "large" ? 25 : 15,
      });

      if (parentId !== null) {
        links.push({ source: parentId, target: currentId });
      }

      if (obj && typeof obj === "object" && !Array.isArray(obj)) {
        Object.entries(obj).forEach(([k, v]) => {
          processNode(v, currentId, k);
        });
      } else if (Array.isArray(obj)) {
        obj.forEach((item, idx) => {
          processNode(item, currentId, `[${idx}]`);
        });
      }
    };

    processNode(data, null, "root");

    const simulation = d3
      .forceSimulation<GraphNode>(nodes)
      .force("link", d3.forceLink<GraphNode, GraphLink>(links).id((d) => d.id).distance(100))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(40));

    const g = svg.append("g");

    const link = g
      .append("g")
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke", "hsl(var(--muted-foreground))")
      .attr("stroke-opacity", 0.3)
      .attr("stroke-width", 2);

    const node = g
      .append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .call(
        d3.drag<SVGGElement, GraphNode>()
          .on("start", (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on("drag", (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on("end", (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      );

    node
      .append("circle")
      .attr("r", (d) => d.size)
      .attr("fill", (d) => getNodeColor(d.type))
      .attr("stroke", "hsl(var(--background))")
      .attr("stroke-width", 2)
      .style("filter", "drop-shadow(0 0 8px currentColor)")
      .style("cursor", "pointer")
      .on("mouseenter", function () {
        d3.select(this).transition().duration(200).attr("r", (d: any) => d.size * 1.3);
      })
      .on("mouseleave", function () {
        d3.select(this).transition().duration(200).attr("r", (d: any) => d.size);
      });

    node
      .append("text")
      .text((d) => d.label)
      .attr("x", (d) => d.size + 5)
      .attr("y", 5)
      .attr("font-size", nodeSize === "large" ? "14px" : "12px")
      .attr("fill", "hsl(var(--foreground))")
      .style("pointer-events", "none")
      .style("user-select", "none");

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });

    svg.call(zoom as any);

    simulation.on("tick", () => {
      link
        .attr("x1", (d) => (d.source as GraphNode).x!)
        .attr("y1", (d) => (d.source as GraphNode).y!)
        .attr("x2", (d) => (d.target as GraphNode).x!)
        .attr("y2", (d) => (d.target as GraphNode).y!);

      node.attr("transform", (d) => `translate(${d.x},${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [data, nodeSize]);

  const handleZoomIn = () => {
    const svg = d3.select(svgRef.current);
    svg.transition().call(d3.zoom<SVGSVGElement, unknown>().scaleBy as any, 1.3);
  };

  const handleZoomOut = () => {
    const svg = d3.select(svgRef.current);
    svg.transition().call(d3.zoom<SVGSVGElement, unknown>().scaleBy as any, 0.7);
  };

  const handleReset = () => {
    const svg = d3.select(svgRef.current);
    svg.transition().call(
      d3.zoom<SVGSVGElement, unknown>().transform as any,
      d3.zoomIdentity
    );
  };

  return (
    <div className="relative h-full w-full">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute top-4 left-4 z-10 flex gap-2"
      >
        <Button size="sm" variant="secondary" onClick={handleZoomIn}>
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button size="sm" variant="secondary" onClick={handleZoomOut}>
          <ZoomOut className="h-4 w-4" />
        </Button>
        <Button size="sm" variant="secondary" onClick={handleReset}>
          <Maximize2 className="h-4 w-4" />
        </Button>
        <Button
          size="sm"
          variant={nodeSize === "large" ? "default" : "secondary"}
          onClick={() => setNodeSize(nodeSize === "small" ? "large" : "small")}
        >
          {nodeSize === "small" ? "Large Nodes" : "Small Nodes"}
        </Button>
      </motion.div>
      <svg ref={svgRef} className="w-full h-full rounded-lg bg-card/30 border border-border" />
    </div>
  );
};
