import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

import type { ProjectInfo } from "./types";

function detectLanguage(root: string, packageJson: any): ProjectInfo["language"] {
    const dependencies = {
        ...packageJson.dependencies,
        ...packageJson.devDependencies,
    };

    if (
        fs.existsSync(path.join(root, "tsconfig.json")) ||
        "typescript" in dependencies
    ) {
        return "typescript";
    }

    return "javascript";
}

function detectPackageManager(
    root: string
): ProjectInfo["packageManager"] {
    const lockfiles = [
        ["bun.lock", "bun"],
        ["bun.lockb", "bun"],
        ["pnpm-lock.yaml", "pnpm"],
        ["yarn.lock", "yarn"],
        ["package-lock.json", "npm"],
    ] as const;

    for (const [file, manager] of lockfiles) {
        if (fs.existsSync(path.join(root, file))) {
            return manager;
        }
    }

    return undefined;
}

function detectFramework(packageJson: any): string | undefined {
    const dependencies = {
        ...packageJson.dependencies,
        ...packageJson.devDependencies,
    };

    const frameworks: Record<string, string> = {
        next: "Next.js",
        react: "React",
        vue: "Vue",
        nuxt: "Nuxt",
        svelte: "Svelte",
        express: "Express",
        elysia: "Elysia",
        fastify: "Fastify",
        hono: "Hono",
    };

    for (const [dependency, framework] of Object.entries(frameworks)) {
        if (dependency in dependencies) {
            return framework;
        }
    }

    return undefined;
}

function detectGit(root: string): ProjectInfo["git"] {
    try {
        const gitRoot = execFileSync(
            "git",
            ["rev-parse", "--show-toplevel"],
            {
                cwd: root,
                encoding: "utf-8",
                stdio: ["ignore", "pipe", "ignore"],
            }
        ).trim();

        const branch = execFileSync(
            "git",
            ["branch", "--show-current"],
            {
                cwd: root,
                encoding: "utf-8",
                stdio: ["ignore", "pipe", "ignore"],
            }
        ).trim();

        return {
            initialized: true,
            root: gitRoot,
            branch: branch || undefined,
        };
    } catch {
        return {
            initialized: false,
        };
    }
}

export function discoverProject(root: string): ProjectInfo {
    const packageJson = JSON.parse(
        fs.readFileSync(path.join(root, "package.json"), "utf-8")
    );

    return {
        name: packageJson.name,
        root,

        language: detectLanguage(root, packageJson),

        packageManager: detectPackageManager(root),

        framework: detectFramework(packageJson),

        git: detectGit(root),

        packageJson: {
            name: packageJson.name,
            version: packageJson.version,
        },
    };
}
