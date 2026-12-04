import * as ts from "@typescript/typescript6";
import fs from "node:fs";
import path from "node:path";

const VALID_EXTENSIONS = new Set([
    ".ts", ".tsx", ".js", ".jsx"
]);

const IGNORED_DIRS = new Set([
    "node_modules",
    ".git",
    "dist",
    "build",
    "coverage",
    ".next",
    ".nuxt",
]);

export interface ScannedSourceFile {
    absolutePath: string;
    relativePath: string;
    sourceFile: ts.SourceFile;
}

export function scanSourceFiles(dir: string): ScannedSourceFile[] {
    const files: ScannedSourceFile[] = [];

    const scan = (dir: string): void => {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);

            if (entry.isDirectory()) {
                if (IGNORED_DIRS.has(entry.name)) continue;
                scan(fullPath);
            }
            if (
                !entry.isFile() ||
                    !VALID_EXTENSIONS.has(path.extname(entry.name))
            ) {
                continue
            }

            const sourceFile = createSourceFile(fullPath);

            files.push({
                absolutePath: fullPath,
                relativePath: path.relative(dir, fullPath),
                sourceFile,
            });
        }
    }

    scan(dir);

    return files;
}
