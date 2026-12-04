import type { ProjectInfo } from "@/lib/project/types";
import type { ApiEndpoint } from "../types";
import { createAnalysisContext } from "../context";
import { detectRoutes } from "@/lib/analyzer/routes";

export function analyzeSource(
    project: ProjectInfo,
): ApiEndpoint[] {
    const { files, checker, program }= createAnalysisContext(project);
    const endpoints: ApiEndpoint[] = [];

    const sourceFiles = program
    .getSourceFiles()
    .filter((sf) => !sf.isDeclarationFile && !program.isSourceFileFromExternalLibrary(sf));

    const candidates = detectRoutes(sourceFiles, checker);

    for (const candidate of candidates) {
        endpoints.push({
            method: candidate.method,
            path: candidate.path,
            file: candidate.node.getSourceFile().fileName,
        });
    }

    return endpoints
}
