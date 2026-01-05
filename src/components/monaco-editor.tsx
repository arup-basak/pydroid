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
        fontSize: 14,
        minimap: { enabled: true },
        scrollBeyondLastLine: false,
        wordWrap: "on",
        lineNumbers: "on",
        renderWhitespace: "selection",
        tabSize: 4,
        insertSpaces: true,
        automaticLayout: true,
        formatOnPaste: true,
        formatOnType: true,
        padding: { top: 10 },
        suggestOnTriggerCharacters: true,
        quickSuggestions: true,
        bracketPairColorization: {
          enabled: true,
        },
      }}
      loading={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "100%",
            background: theme === "vs-dark" ? "#1e1e1e" : "#ffffff",
            color: theme === "vs-dark" ? "#ffffff" : "#000000",
          }}
        >
          Loading Monaco Editor...
        </div>
      }
    />
  );
};
