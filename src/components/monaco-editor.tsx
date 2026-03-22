import Editor, { type OnChange, type OnMount } from "@monaco-editor/react";
import type * as monaco from "monaco-editor";
import type React from "react";
import { useRef } from "react";

interface MonacoEditorProps {
  value?: string;
  onChange?: (value: string | undefined) => void;
  height?: number | string;
  theme?: "vs-dark" | "vs-light";
}

export const MonacoEditor: React.FC<MonacoEditorProps> = ({
  value = '# Write your Python code here\n\ndef hello_world():\n    print("Hello, World!")\n\nhello_world()',
  onChange,
  height = 600,
  theme = "vs-dark",
}) => {
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;

    // Configure Python-specific settings
    monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: true,
      noSyntaxValidation: true,
    });
  };

  const handleEditorChange: OnChange = (value) => {
    if (onChange) {
      onChange(value);
    }
  };

  return (
    <Editor
      height={height}
      defaultLanguage="python"
      value={value}
      theme={theme}
      onChange={handleEditorChange}
      onMount={handleEditorDidMount}
      options={{
        fontSize: 13,
        fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Menlo, Monaco, 'Courier New', monospace",
        fontLigatures: true,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        wordWrap: "on",
        lineNumbers: "on",
        renderWhitespace: "selection",
        tabSize: 4,
        insertSpaces: true,
        automaticLayout: true,
        formatOnPaste: true,
        formatOnType: true,
        padding: { top: 12, bottom: 12 },
        suggestOnTriggerCharacters: true,
        quickSuggestions: true,
        bracketPairColorization: {
          enabled: true,
        },
        smoothScrolling: true,
        cursorBlinking: "smooth",
        cursorSmoothCaretAnimation: "on",
        renderLineHighlight: "gutter",
        overviewRulerBorder: false,
        hideCursorInOverviewRuler: true,
        scrollbar: {
          verticalScrollbarSize: 6,
          horizontalScrollbarSize: 6,
        },
      }}
      loading={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "100%",
            background: "#1e1e2e",
            color: "#6c7086",
            fontSize: "13px",
          }}
        >
          Loading editor...
        </div>
      }
    />
  );
};
