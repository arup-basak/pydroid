"use client";

import React from "react";
import {
  Folder,
  FolderOpen,
  FileCode,
  FileText,
  File,
  CaretRight,
  CaretDown,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

export type FileSystemItem = {
  id: string;
  name: string;
  type: "file" | "folder";
  children?: FileSystemItem[];
};

const initialData: FileSystemItem[] = [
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
          { id: "main", name: "main.py", type: "file" },
          { id: "utils", name: "utils.py", type: "file" },
        ],
      },
      { id: "readme", name: "README.md", type: "file" },
      { id: "req", name: "requirements.txt", type: "file" },
    ],
  },
];

interface FileTreeProps {
  className?: string;
  onFileSelect?: (file: FileSystemItem) => void;
}

export function FileTree({ className, onFileSelect }: FileTreeProps) {
  return (
    <div className={cn("flex flex-col h-full", className)}>
      <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        Explorer
      </div>
      <ScrollArea className="flex-1">
        <div className="px-2 pb-2">
          {initialData.map((item) => (
            <FileTreeNode
              key={item.id}
              item={item}
              level={0}
              onFileSelect={onFileSelect}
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
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          "w-full justify-start h-8 px-2 font-normal hover:bg-accent/50",
          level > 0 && "pl-[calc(--spacing(4)*var(--level))]"
        )}
        style={{ "--level": level } as React.CSSProperties}
        onClick={handleClick}
      >
        <span className="mr-1 opacity-70 shrink-0 w-4 flex justify-center">
          {item.type === "folder" &&
            (isOpen ? (
              <CaretDown className="w-3 h-3" />
            ) : (
              <CaretRight className="w-3 h-3" />
            ))}
        </span>
        <Icon
          className={cn(
            "mr-2 h-4 w-4 shrink-0",
            item.type === "folder" ? "text-blue-400" : "text-gray-400"
          )}
          weight={item.type === "folder" ? "fill" : "regular"}
        />
        <span className="truncate">{item.name}</span>
      </Button>
      {item.type === "folder" &&
        isOpen &&
        item.children?.map((child) => (
          <FileTreeNode
            key={child.id}
            item={child}
            level={level + 1}
            onFileSelect={onFileSelect}
          />
        ))}
    </div>
  );
}
