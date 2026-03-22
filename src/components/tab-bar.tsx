"use client";

import { useFileStore, findFileById } from "@/store/file-store";
import { cn } from "@/lib/utils";
import { X, File, FileCode, FileText } from "@phosphor-icons/react";

export function TabBar() {
  const { openFiles, activeFileId, fileSystem, selectFile, closeFile } =
    useFileStore();

  if (openFiles.length === 0) {
    return (
      <div className="h-9 bg-muted/20 border-b border-border/40 shrink-0" />
    );
  }

  return (
    <div className="flex items-center bg-muted/20 border-b border-border/40 overflow-x-auto no-scrollbar shrink-0">
      {openFiles.map((fileId) => {
        const file = findFileById(fileSystem, fileId);
        if (!file) return null;

        const isActive = fileId === activeFileId;

        let Icon = File;
        if (file.name.endsWith(".py")) Icon = FileCode;
        else if (file.name.endsWith(".md") || file.name.endsWith(".txt"))
          Icon = FileText;

        const iconColor = file.name.endsWith(".py")
          ? "text-yellow-400"
          : file.name.endsWith(".md")
            ? "text-sky-400"
            : "text-muted-foreground/60";

        return (
          <div
            key={fileId}
            onClick={() => selectFile(fileId)}
            className={cn(
              "flex items-center gap-1.5 px-3 text-[13px] border-r border-border/30 cursor-pointer min-w-[100px] max-w-[180px] h-9 select-none transition-colors group relative",
              isActive
                ? "bg-background text-foreground"
                : "text-muted-foreground hover:text-foreground/80 hover:bg-muted/30"
            )}
            title={file.name}
          >
            {isActive && (
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-primary" />
            )}
            <Icon
              weight={isActive ? "fill" : "regular"}
              className={cn("w-3.5 h-3.5 shrink-0", isActive ? iconColor : "text-muted-foreground/50")}
            />
            <span className="truncate flex-1 text-[12px]">{file.name}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                closeFile(fileId);
              }}
              className={cn(
                "opacity-0 group-hover:opacity-100 hover:bg-muted-foreground/20 rounded p-0.5 transition-opacity",
                isActive && "opacity-60"
              )}
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
