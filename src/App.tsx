import { zipProject } from "@/lib/project-zipper";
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
import { TabBar } from "@/components/tab-bar";
import { useFileStore, findFileById } from "@/store/file-store";
import {
  Play,
  TerminalWindow,
  DownloadSimple,
  CircleNotch,
  Code,
} from "@phosphor-icons/react";

function collectPythonCode(items: import("@/store/file-store").FileSystemItem[]): string {
  let code = "";
  for (const item of items) {
    if (item.type === "file" && item.name.endsWith(".py") && item.content) {
      code += item.content + "\n";
    }
    if (item.children) {
      code += collectPythonCode(item.children);
    }
  }
  return code;
}

export default function App() {
  const { fileSystem, activeFileId, updateFileContent } = useFileStore();

  const activeFile = activeFileId
    ? findFileById(fileSystem, activeFileId)
    : null;
  const code = activeFile?.content || "";

  const downloadProject = async () => {
    try {
      const zipData = await zipProject(fileSystem);
      const blob = new Blob([zipData as any], { type: "application/zip" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "project.zip";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to download project:", error);
    }
  };

  const [output, setOutput] = useState<string>("");
  const [isRunning, setIsRunning] = useState(false);
  const { pyodide, isLoading, error } = usePydroid();

  const runCode = async () => {
    if (!pyodide) return;

    setIsRunning(true);
    setOutput("");

    try {
      // Collect all Python source code and auto-install imported packages
      const allPythonCode = collectPythonCode(fileSystem);
      if (allPythonCode) {
        await pyodide.loadPackagesFromImports(allPythonCode);
      }

      const zipData = await zipProject(fileSystem);

      pyodide.runPython(`
import sys
from io import StringIO
sys.stdout = StringIO()
      `);

      pyodide.FS.writeFile("/project.zip", zipData);

      const setupScript = `
import zipfile
import os
import shutil

if os.path.exists("/home/pyodide/project"):
    shutil.rmtree("/home/pyodide/project")
os.makedirs("/home/pyodide/project", exist_ok=True)

with zipfile.ZipFile("/project.zip", 'r') as zip_ref:
    zip_ref.extractall("/home/pyodide/project")

entry_point = None
for root, dirs, files in os.walk("/home/pyodide/project"):
    if "main.py" in files:
        entry_point = os.path.join(root, "main.py")
        break

if entry_point:
    entry_dir = os.path.dirname(entry_point)
    parent_dir = os.path.dirname(entry_dir)
    for p in [entry_dir, parent_dir, "/home/pyodide/project"]:
        if p not in sys.path:
            sys.path.insert(0, p)
`;

      pyodide.runPython(setupScript);

      const runScript = `
if entry_point and os.path.exists(entry_point):
    with open(entry_point, 'r') as f:
        exec(f.read(), {'__name__': '__main__'})
else:
    print("No main.py found in the project. Please create a main.py file.")
`;
      pyodide.runPython(runScript);

      const capturedOutput = pyodide.runPython("sys.stdout.getvalue()");

      pyodide.runPython(`
import sys
sys.stdout = sys.__stdout__
      `);

      setOutput(capturedOutput || "Project executed successfully (no output)");
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setOutput(`Error: ${errorMessage}`);
      console.error(err);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="h-screen w-full bg-background text-foreground overflow-hidden flex flex-col">
      {/* Header */}
      <header className="h-12 border-b border-border/50 flex items-center px-4 justify-between bg-card/80 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-primary/15 flex items-center justify-center">
            <Code weight="bold" className="w-4 h-4 text-primary" />
          </div>
          <span className="font-semibold text-sm tracking-tight">PyDroid</span>
          <span className="text-muted-foreground/60 text-xs font-medium">
            Playground
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isLoading && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mr-2">
              <CircleNotch className="w-3.5 h-3.5 animate-spin" />
              <span>Loading Python...</span>
            </div>
          )}
          <Button
            onClick={downloadProject}
            variant="ghost"
            size="sm"
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <DownloadSimple weight="bold" className="w-4 h-4" />
            Export
          </Button>
          <Button
            onClick={runCode}
            disabled={isLoading || !pyodide || isRunning}
            size="sm"
            className="gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-sm shadow-primary/20"
          >
            {isRunning ? (
              <>
                <CircleNotch weight="bold" className="w-3.5 h-3.5 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Play weight="fill" className="w-3.5 h-3.5" />
                Run
              </>
            )}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup>
          {/* File Explorer */}
          <ResizablePanel
            defaultSize={200}
            minSize={15}
            maxSize={300}
            className="bg-card/40"
          >
            <FileTree />
          </ResizablePanel>
          <ResizableHandle />

          {/* Editor + Terminal */}
          <ResizablePanel defaultSize={80}>
            <ResizablePanelGroup orientation="vertical">
              {/* Editor */}
              <ResizablePanel
                defaultSize={75}
                className="relative flex flex-col"
              >
                <TabBar />
                <div className="flex-1 relative">
                  {activeFile ? (
                    <MonacoEditor
                      value={code}
                      onChange={(value) => {
                        if (activeFileId && value !== undefined) {
                          updateFileContent(activeFileId, value);
                        }
                      }}
                      height="100%"
                    />
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-muted-foreground/50 gap-3 select-none bg-[oklch(0.12_0.005_260)]">
                      <Code weight="thin" className="w-16 h-16" />
                      <p className="text-sm font-medium">No file open</p>
                      <p className="text-xs">
                        Select a file from the explorer to start editing
                      </p>
                    </div>
                  )}
                </div>
              </ResizablePanel>
              <ResizableHandle />

              {/* Terminal */}
              <ResizablePanel
                defaultSize={25}
                minSize={10}
                className="bg-[oklch(0.11_0.005_260)]"
              >
                <div className="h-full flex flex-col">
                  <div className="flex items-center gap-2 px-4 py-1.5 border-b border-border/40 text-[11px] font-medium uppercase tracking-widest text-muted-foreground/70 shrink-0">
                    <TerminalWindow weight="bold" size={14} />
                    Terminal
                    {isRunning && (
                      <span className="flex gap-0.5 ml-1">
                        <span className="w-1 h-1 rounded-full bg-primary loading-dot" />
                        <span className="w-1 h-1 rounded-full bg-primary loading-dot" />
                        <span className="w-1 h-1 rounded-full bg-primary loading-dot" />
                      </span>
                    )}
                  </div>
                  <div className="flex-1 p-4 font-mono text-[13px] leading-relaxed overflow-auto whitespace-pre-wrap thin-scrollbar">
                    {output ? (
                      <span
                        className={
                          output.startsWith("Error:")
                            ? "text-destructive"
                            : "text-foreground/90"
                        }
                      >
                        {output}
                      </span>
                    ) : (
                      <span className="text-muted-foreground/40 italic text-xs">
                        Press Run to execute your code...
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
