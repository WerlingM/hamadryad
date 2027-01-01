/**
 * @file Keeps photos in a folder on disk. The default, used in local development and by the
 * compose stack.
 */

import { access, mkdir, open, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { PhotoStore } from "./types";

const isMissing = (err: unknown) => (err as NodeJS.ErrnoException).code === "ENOENT";

/**
 * Creates a store backed by a folder.
 *
 * @param directory - Folder for the photos; created on the first save.
 * @returns The store.
 */
export function createFilesystemStore(directory: string): PhotoStore {
  const locate = (name: string) => path.join(directory, name);
  return {
    async save(name, data) {
      await mkdir(directory, { recursive: true });
      await writeFile(locate(name), data, { flag: "wx" });
    },
    async open(name) {
      try {
        const file = await open(locate(name));
        // The stream closes the file when it ends or is destroyed.
        return { size: (await file.stat()).size, body: file.createReadStream() };
      } catch (err) {
        if (isMissing(err)) return null;
        throw err;
      }
    },
    exists: (name) =>
      access(locate(name)).then(
        () => true,
        () => false
      ),
    async remove(name) {
      await unlink(locate(name)).catch((err) => {
        if (!isMissing(err)) throw err;
      });
    },
  };
}
