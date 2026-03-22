"use client";

import React from "react";
import {
  Folder,
  FolderOpen,
  FileCode,
  FileText,
  File,
  CaretDown,
} from "@phosphor-icons/react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

import { useFileStore, type FileSystemItem } from "@/store/file-store";

interface FileTreeProps {
  className?: string;
}

export function FileTree({ className }: FileTreeProps) {
  const { fileSystem, selectFile } = useFileStore();

  const handleFileSelect = (file: FileSystemItem) => {
    selectFile(file.id);
  };

  return (
    <div className={cn("flex flex-col h-full", className)}>
      <div className="px-4 py-2.5 text-[11px] font-semibold text-muted-foreground/70 uppercase tracking-widest border-b border-border/30">
        Explorer
      </div>
      <ScrollArea className="flex-1">
        <div className="px-1.5 py-1.5">
          {fileSystem.map((item) => (
            <FileTreeNode
              key={item.id}
              item={item}
              level={0}
              onFileSelect={handleFileSelect}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

function FileTreeNode({
  item,
  level,
  onFileSelect,
}: {
  item: FileSystemItem;
  level: number;
  onFileSelect?: (file: FileSystemItem) => void;
}) {
  const [isOpen, setIsOpen] = React.useState(true);
  const activeFileId = useFileStore((s) => s.activeFileId);
  const isActive = item.type === "file" && item.id === activeFileId;

  const Icon =
    item.type === "folder"
      ? isOpen
        ? FolderOpen
        : Folder
      : item.name.endsWith(".py")
        ? FileCode
        : item.name.endsWith(".md") || item.name.endsWith(".txt")
          ? FileText
          : File;

  const iconColor =
    item.type === "folder"
      ? "text-blue-400"
      : item.name.endsWith(".py")
        ? "text-yellow-400"
        : item.name.endsWith(".md")
          ? "text-sky-400"
          : "text-muted-foreground/60";

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (item.type === "folder") {
      setIsOpen(!isOpen);
    } else {
      onFileSelect?.(item);
    }
  };

  return (
    <div>
      <button
        type="button"
        className={cn(
          "w-full flex items-center h-7 px-2 text-[13px] rounded-md transition-colors cursor-pointer select-none",
          "hover:bg-accent/50",
          isActive && "bg-primary/10 text-primary",
          level > 0 && "pl-[calc(--spacing(4)*var(--level))]"
        )}
        style={{ "--level": level + 1 } as React.CSSProperties}
        onClick={handleClick}
      >
        <motion.span
          className="mr-0.5 opacity-50 shrink-0 w-4 flex justify-center"
          animate={{ rotate: isOpen ? 0 : -90 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
        >
          {item.type === "folder" && <CaretDown className="w-3 h-3" />}
        </motion.span>
        <Icon
          className={cn("mr-1.5 h-4 w-4 shrink-0", iconColor)}
          weight={item.type === "folder" ? "fill" : "regular"}
        />
        <span className="truncate">{item.name}</span>
      </button>
      <AnimatePresence initial={false}>
        {item.type === "folder" && isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            style={{ overflow: "hidden" }}
          >
            {item.children?.map((child) => (
              <FileTreeNode
                key={child.id}
                item={child}
                level={level + 1}
                onFileSelect={onFileSelect}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
