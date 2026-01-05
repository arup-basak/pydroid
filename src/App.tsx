import { useState } from "react";
import { MonacoEditor } from "./components/monaco-editor";
import { usePydroid } from "./hooks/use-pydroid";
import { Button } from "./components/ui/button";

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
		<div className="flex flex-col h-screen bg-amber-200">
			<div className="flex-1 flex flex-col p-4 gap-4">
				<div className="flex-1 min-h-0">
					<MonacoEditor
						value={code}
						onChange={(value) => setCode(value || "")}
						height={400}
					/>
				</div>

				<div className="flex gap-2">
					<Button
						onClick={runCode}
						disabled={isLoading || !pyodide || isRunning || !code.trim()}
					>
						{isRunning ? "Running..." : "Run Code"}
					</Button>
					{isLoading && (
						<span className="px-4 py-2 text-gray-600">Loading Pyodide...</span>
					)}
					{error && (
						<span className="px-4 py-2 text-red-600">
							Error: {error.message}
						</span>
					)}
				</div>

				{output && (
					<div className="bg-white rounded p-4 border border-gray-300 min-h-[100px] max-h-[200px] overflow-auto">
						<div className="font-mono text-sm whitespace-pre-wrap">
							{output}
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
