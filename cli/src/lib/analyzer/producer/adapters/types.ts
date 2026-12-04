import type { ProjectInfo } from "@/lib/project/types";
import type { ApiEndpoint } from "@/lib/analyzer/types";

export interface SourceAdapter {
    name: string;

    supports(project: ProjectInfo): boolean;

    analyze(
        sourceFile: ts.SourceFile,
        relativeFile: string,
    ): ApiEndpoint[];
}

