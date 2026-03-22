import type { FileSystemItem } from "@/store/file-store";

export const initialData: FileSystemItem[] = [
  {
    id: "root",
    name: "Project",
    type: "folder",
    children: [
      {
        id: "src",
        name: "src",
        type: "folder",
        children: [
          {
            id: "main",
            name: "main.py",
            type: "file",
            content: "print('Hello from main.py!')\n",
          },
          {
            id: "utils",
            name: "utils.py",
            type: "file",
            content: "def add(a, b):\n    return a + b\n",
          },
        ],
      },
      {
        id: "readme",
        name: "README.md",
        type: "file",
        content: "# Project Title\n\nThis is a sample project.",
      },
      {
        id: "req",
        name: "requirements.txt",
        type: "file",
        content: "numpy\npandas",
      },
    ],
  },
];
