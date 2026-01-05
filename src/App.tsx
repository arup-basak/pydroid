import { useState } from "react";
import { MonacoEditor } from "./components/monaco-editor";
import { usePydroid } from "./hooks/use-pydroid";
import { Button } from "./components/ui/button";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { FileTree } from "@/components/file-tree";
import { Play, TerminalWindow } from "@phosphor-icons/react";

export default function App() {
  const [code, setCode] = useState("");
  const [output, setOutput] = useState<string>("");
  const [isRunning, setIsRunning] = useState(false);
  const { pyodide, isLoading, error } = usePydroid();

  const runCode = async () => {
    if (!pyodide || !code.trim()) return;

    setIsRunning(true);
    setOutput("");

    try {
      // Capture stdout
      pyodide.runPython(`
import sys
from io import StringIO
sys.stdout = StringIO()
      `);

      // Run the user's code
      const result = pyodide.runPython(code);

      // Get captured output
      const capturedOutput = pyodide.runPython("sys.stdout.getvalue()");

      // Restore stdout
      pyodide.runPython(`
import sys
sys.stdout = sys.__stdout__
      `);

      const outputText =
        capturedOutput || (result !== undefined ? String(result) : "");
      setOutput(outputText || "Code executed successfully (no output)");
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setOutput(`Error: ${errorMessage}`);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="h-screen w-full bg-background text-foreground overflow-hidden flex flex-col">
      {/* Top Bar / Navigation could go here */}
      <div className="h-12 border-b flex items-center px-4 justify-between bg-card">
        <div className="flex items-center gap-2 font-semibold text-lg">
          <span className="text-primary">PyDroid</span>
          <span className="text-muted-foreground font-normal text-sm">
            / Playground
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={runCode}
            disabled={isLoading || !pyodide || isRunning || !code.trim()}
            size="sm"
            className="gap-2"
          >
            {isLoading ? (
              "Loading..."
            ) : (
              <>
                <Play weight="bold" />
                {isRunning ? "Running..." : "Run"}
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup>
          <ResizablePanel
            defaultSize={200}
            minSize={15}
            maxSize={300}
            className="bg-muted/30 border-r"
          >
            <FileTree />
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel defaultSize={80}>
            <ResizablePanelGroup>
              <ResizablePanel defaultSize={70} className="relative">
                <MonacoEditor
                  value={code}
                  onChange={(value) => setCode(value || "")}
                  height="100%"
                />
              </ResizablePanel>
              <ResizableHandle />
              <ResizablePanel defaultSize={30} minSize={10} className="bg-card">
                <div className="h-full flex flex-col">
                  <div className="flex items-center gap-2 px-4 py-2 border-b bg-muted/20 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    <TerminalWindow size={16} />
                    Output
                  </div>
                  <div className="flex-1 p-4 font-mono text-sm overflow-auto whitespace-pre-wrap">
                    {output ? (
                      output
                    ) : (
                      <span className="text-muted-foreground italic">
                        Run code to see output...
                      </span>
                    )}
                    {error && (
                      <div className="text-destructive mt-2">
                        System Error: {error.message}
                      </div>
                    )}
                  </div>
                </div>
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}
