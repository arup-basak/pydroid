import { create } from "zustand";

export type FileSystemItem = {
  id: string;
  name: string;
  type: "file" | "folder";
  children?: FileSystemItem[];
  content?: string;
};

import { initialData } from "@/constant/content";

interface FileStore {
  fileSystem: FileSystemItem[];
  activeFileId: string | null;
  openFiles: string[];
  setFileSystem: (fileSystem: FileSystemItem[]) => void;
  setActiveFileId: (id: string | null) => void;
  updateFileContent: (id: string, content: string) => void;
  // Selectors/Helpers
  selectFile: (id: string) => void;
  closeFile: (id: string) => void;
}

export const useFileStore = create<FileStore>((set) => ({
  fileSystem: initialData,
  activeFileId: null,
  openFiles: [],

  setFileSystem: (fileSystem) => set({ fileSystem }),

  setActiveFileId: (id) => set({ activeFileId: id }),

  selectFile: (id) => {
    set((state) => {
      if (!state.openFiles.includes(id)) {
        return { activeFileId: id, openFiles: [...state.openFiles, id] };
      }
      return { activeFileId: id };
    });
  },

  closeFile: (id) => {
    set((state) => {
      const newOpenFiles = state.openFiles.filter((fileId) => fileId !== id);

      // If we closed the active file, switch to the last opened one or null
      let newActiveId = state.activeFileId;
      if (state.activeFileId === id) {
        newActiveId =
          newOpenFiles.length > 0
            ? newOpenFiles[newOpenFiles.length - 1]
            : null;
      }

      return {
        openFiles: newOpenFiles,
        activeFileId: newActiveId,
      };
    });
  },

  updateFileContent: (id, content) => {
    const updateRecursive = (items: FileSystemItem[]): FileSystemItem[] => {
      return items.map((item) => {
        if (item.id === id) {
          return { ...item, content };
        }
        if (item.children) {
          return { ...item, children: updateRecursive(item.children) };
        }
        return item;
      });
    };

    set((state) => ({
      fileSystem: updateRecursive(state.fileSystem),
    }));
  },
}));

// Helper to find a file by ID (can be used in components)
export const findFileById = (
  items: FileSystemItem[],
  id: string
): FileSystemItem | null => {
  for (const item of items) {
    if (item.id === id) return item;
    if (item.children) {
      const found = findFileById(item.children, id);
      if (found) return found;
    }
  }
  return null;
};
