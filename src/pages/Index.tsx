import { useState, useEffect, useRef, useCallback } from "react";
import { JSONInput } from "@/components/JSONInput";
import { TreeVisualization } from "@/components/TreeVisualization";
import { ThemeToggle } from "@/components/ThemeToggle";
import { motion } from "framer-motion";
import { GitBranch } from "lucide-react";
import { StatsPanel } from "@/components/StatsPanel";

const Index = () => {
  const [jsonData, setJsonData] = useState<any>(null);
  const [showSplash, setShowSplash] = useState(true);
  const [panelWidth, setPanelWidth] = useState(360); // px, adjustable
  const [urlLoading, setUrlLoading] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [jsonInputText, setJsonInputText] = useState<string>("");
  const dragging = useRef(false);

  useEffect(() => {
    // Load saved JSON from localStorage on mount
    const saved = localStorage.getItem("jsonTreeData");
    if (saved) {
      try {
        setJsonData(JSON.parse(saved));
      } catch (err) {
        console.error("Failed to load saved JSON", err);
      }
    }
  }, []);

  useEffect(() => {
    setShowSplash(true);
    const timeout = setTimeout(() => setShowSplash(false), 2200);
    return () => clearTimeout(timeout);
  }, []);

  // Resize handler
  const handleResize = (e: React.MouseEvent) => {
    dragging.current = true;
    const startX = e.clientX;
    const startW = panelWidth;
    const move = (me: MouseEvent) => {
      setPanelWidth(Math.min(Math.max(220, startW + me.clientX - startX), window.innerWidth - 300));
    };
    const up = () => {
      dragging.current = false;
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };

  const handleJSONParse = useCallback((data: any) => {
    setJsonData(data);
    setJsonInputText(JSON.stringify(data, null, 2));
  }, []);

  // pass to JSONInput:
  const handleLoadFromUrl = async (url: string) => {
    setUrlError(null);
    setUrlLoading(true);
    try {
      const resp = await fetch(url, { headers: { 'Accept': 'application/json' } });
      if (!resp.ok) throw new Error(`Failed to fetch: ${resp.status} ${resp.statusText}`);
      const text = await resp.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch { throw new Error('Invalid JSON from server.'); }
      setJsonInputText(JSON.stringify(data, null, 2));
      setJsonData(data);
    } catch (e:any) {
      setUrlError(e.message || 'Unknown error fetching URL');
    } finally {
      setUrlLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Insert background wordmark BEFORE main content layers */}
      <div className="fixed inset-0 z-10 flex items-center justify-center pointer-events-none select-none overflow-hidden">
        <span className="font-black text-[clamp(2rem,8vw,7rem)] md:text-[clamp(3rem,12vw,8rem)] opacity-10 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent drop-shadow-2xl tracking-tighter uppercase whitespace-nowrap" style={{WebkitTextStroke: '2.5px #fff7'}}>
          TreeViz
        </span>
      </div>
      {/* Animated grid background */}
      <div className="fixed inset-0 grid-bg opacity-30 pointer-events-none" />
      <div className="fixed top-20 left-20 w-96 h-96 bg-primary/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="fixed bottom-20 right-20 w-96 h-96 bg-accent/20 rounded-full blur-3xl pointer-events-none animate-pulse" style={{ animationDelay: "1s" }} />
      <div className="relative z-20">
        {/* Nav bar ultra minimal */}
        <header className="border-b border-border/70 glass-effect sticky top-0 z-50 min-h-0 h-14">
          <div className="container mx-auto px-1 py-0 h-14 flex items-center justify-end gap-2">
            <ThemeToggle />
          </div>
        </header>
        {/* Main Content */}
        <main className="container mx-auto px-1 py-3 h-[calc(100vh-60px)]">
          <div className="flex flex-col lg:flex-row h-full select-none">
            {/* JSON input, adjustable width (full width on mobile) */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-effect rounded-2xl p-3 sm:p-4 md:p-6 w-full max-w-full lg:min-w-[200px] lg:max-w-[600px] flex-col shadow-xl"
              style={{width: panelWidth, flexGrow:0, flexShrink:0, minWidth:200, maxWidth:600}}
            >
              <JSONInput
                onJSONParse={handleJSONParse}
                onLoadFromURL={handleLoadFromUrl}
                urlLoading={urlLoading}
                urlError={urlError || undefined}
                value={jsonInputText}
                onChangeRawText={setJsonInputText}
              />
            </motion.div>
            {/* Draggable divider: only on lg+ screens */}
            <div
              className="hidden lg:block w-3 bg-gradient-to-t from-background via-border/80 to-background cursor-ew-resize hover:bg-accent shrink-0 mx-1 rounded-full opacity-70"
              style={{minHeight:'70%',alignSelf:'center'}}
              onMouseDown={handleResize}
            />
            {/* Tree vis: 100% width on mobile/tablet, resizable on desktop */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-effect rounded-2xl p-3 sm:p-4 md:p-6 shadow-xl flex-1 w-full min-w-[180px] min-h-[180px] max-w-full"
              style={{width: `calc(100% - ${panelWidth + 16}px)`, flex: '1 1 0%'}}
            >
              {jsonData ? (
                <>
                  <TreeVisualization data={jsonData} />
                </>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center space-y-6">
                    <div className="relative mx-auto w-24 h-24">
                      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary to-accent opacity-20 blur-xl animate-pulse" />
                      <div className="relative h-full w-full rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-2xl shadow-primary/40">
                        <GitBranch className="h-12 w-12 text-primary-foreground" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold mb-2 gradient-text">No Tree Yet</h3>
                      <p className="text-sm text-muted-foreground max-w-sm">
                        Enter JSON in the left panel and click "Generate Tree" to visualize your data structure
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;
