import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FileJson, AlertCircle, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRef } from 'react';

interface JSONInputProps {
  onJSONParse: (data: any) => void;
}

const SAMPLE_JSON = {
  user: {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
    address: {
      street: "123 Main St",
      city: "New York",
      zipCode: "10001"
    },
    hobbies: ["reading", "coding", "hiking"],
    active: true
  },
  metadata: {
    created: "2024-01-15",
    version: "1.0"
  }
};

export function JSONInput({ onJSONParse, onLoadFromURL, urlLoading, urlError }: { onJSONParse: (data: any) => void, onLoadFromURL?: (url: string) => void, urlLoading?: boolean, urlError?: string }) {
  const [text, setText] = useState("");
  const [url, setURL] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isValid, setIsValid] = useState(true);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const validateJSON = (value: string) => {
    if (!value.trim()) {
      setError(null);
      setIsValid(true);
      return;
    }

    try {
      JSON.parse(value);
      setError(null);
      setIsValid(true);
    } catch (err) {
      setError((err as Error).message);
      setIsValid(false);
    }
  };

  const handleInputChange = (value: string) => {
    setText(value);
    validateJSON(value);
  };

  const handleGenerateTree = () => {
    if (isValid && text.trim()) {
      try {
        const parsed = JSON.parse(text);
        onJSONParse(parsed);
      } catch (err) {
        setError((err as Error).message);
        setIsValid(false);
      }
    }
  };

  const handleClear = () => {
    setText("");
    setError(null);
    setIsValid(true);
  };

  return (
    <div className="flex flex-col h-full p-4 bg-card/60 rounded-2xl shadow-lg min-w-[260px] w-full max-w-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FileJson className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">JSON Input</h2>
        </div>
        <AnimatePresence>
          {isValid && text.trim() && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center gap-1 text-node-array text-sm"
            >
              <Check className="h-4 w-4" />
              <span>Valid JSON</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {onLoadFromURL && (
        <div className="flex flex-col gap-2 mb-4 w-full">
          <input
            className="w-full px-3 py-2 rounded-lg border border-border shadow-inner bg-white/85 text-black placeholder:text-muted-foreground focus:outline-accent"
            type="url"
            value={url}
            onChange={e => setURL(e.target.value)}
            placeholder="Paste JSON URL (https://...)"
            disabled={!!urlLoading}
            onKeyDown={e => {
              if (e.key === 'Enter' && onLoadFromURL && url) onLoadFromURL(url);
            }}
            style={{fontSize:'1rem'}}
          />
          <button
            onClick={() => onLoadFromURL && url && onLoadFromURL(url)}
            className="w-full px-4 py-2 rounded bg-primary text-white font-bold disabled:opacity-60"
            disabled={!!urlLoading || !url}
          >
            {urlLoading ? "Loading..." : "Fetch"}
          </button>
          <div className="flex w-full gap-2">
            <input
              type="file"
              accept=".json,application/json"
              ref={fileInput}
              style={{ display: 'none' }}
              onChange={async (e) => {
                setFileError(null);
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                try {
                  const text = await file.text();
                  const json = JSON.parse(text);
                  setText(JSON.stringify(json, null, 2));
                  if (onJSONParse) onJSONParse(json);
                } catch (err: any) {
                  setFileError('File does not contain valid JSON.');
                }
              }}
            />
            <button
              type="button"
              className="w-full px-4 py-2 rounded bg-accent text-white font-bold"
              onClick={() => fileInput.current?.click()}
              style={{ fontSize: '1rem' }}
            >
              Upload JSON File
            </button>
          </div>
          {fileError && <div className="text-xs text-red-600 mt-1">{fileError}</div>}
        </div>
      )}
      <div className="flex-1 w-full relative mb-3">
        <Textarea
          value={text}
          onChange={(e) => handleInputChange(e.target.value)}
          className={`h-full w-full font-mono text-sm resize-none bg-code-bg text-code-text border-2 transition-colors ${error ? "border-destructive focus-visible:ring-destructive" : "border-border"}`}
          placeholder="Paste your JSON here..."
        />
      </div>
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-3 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-2"
          >
            <AlertCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-destructive">Invalid JSON</p>
              <p className="text-xs text-destructive/80 mt-1">{error}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex gap-2 mt-4 w-full">
        <Button
          onClick={handleGenerateTree}
          disabled={!isValid || !text.trim()}
          className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
        >
          Generate Tree
        </Button>
        <Button
          onClick={handleClear}
          variant="outline"
          className="hover:bg-secondary"
        >
          Clear
        </Button>
      </div>
    </div>
  );
};
