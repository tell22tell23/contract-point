import path from "node:path";

import type { ProjectInfo } from "@/lib/project/types";

import type {
    ApiEndpoint,
    AnalyzerResult,
} from "./types";

import {
    createSourceFile,
    getSourceFiles,
} from "./utils";

import { detectElysiaRoutes } from "./detectors/elysia";

export function analyzeProject(
    project: ProjectInfo,
): AnalyzerResult {
    const sourceFiles = getSourceFiles(project.root);

    const endpoints: ApiEndpoint[] = [];

    for (const file of sourceFiles) {
        const sourceFile = createSourceFile(file);

        const relativeFile = path.relative(project.root, file);

        switch (project.framework) {
            case "Elysia":
                endpoints.push(
                    ...detectElysiaRoutes(sourceFile, relativeFile),
                );
                break;

            default:
                throw new Error(
                    `Unsupported framework: ${project.framework}`,
                );
        }
    }

    return {
        framework: project.framework,
        endpoints,
    };
}
