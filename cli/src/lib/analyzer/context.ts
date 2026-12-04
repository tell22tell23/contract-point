import type { ProjectInfo } from "../project/types";
import type { AnalysisContext } from "./types";
import { createProgram, getSourceFilePaths } from "./utils";

export function createAnalysisContext(project: ProjectInfo): AnalysisContext {
    const files = getSourceFilePaths(project.root);
    const { program, checker } = createProgram(files);

    return {
        project,
        files,
        program,
        checker,
    };
}
