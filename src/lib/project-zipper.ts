import { zip, strToU8 } from "fflate";
import type { FileSystemItem } from "@/store/file-store";

/**
 * Recursively converts the FileSystemItem structure into an fflate-compatible object.
 */
function buildZipTree(items: FileSystemItem[], tree: Record<string, any> = {}) {
  for (const item of items) {
    if (item.type === "file") {
      // fflate expects Uint8Array for files
      const content = item.content || "";
      tree[item.name] = strToU8(content);
    } else if (item.type === "folder" && item.children) {
      // fflate handles folders by nested objects
      const folderTree: Record<string, any> = {};
      buildZipTree(item.children, folderTree);
      tree[item.name] = folderTree;
    }
  }
  return tree;
}

/**
 * Zips the current project file system.
 * Returns a Promise that resolves to the zip file as a Uint8Array.
 */
export async function zipProject(
  fileSystem: FileSystemItem[]
): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const tree = buildZipTree(fileSystem);

    zip(tree, (err, data) => {
      if (err) {
        reject(err);
      } else {
        resolve(data);
      }
    });
  });
}
