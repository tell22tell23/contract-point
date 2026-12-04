import * as ts from "@typescript/typescript6";
import type { HttpMethod } from "@/lib/analyzer/routes/types";
import type { ProjectInfo } from "../project/types";

export interface ApiEndpoint {
    method: HttpMethod;
    path: string;
    file: string;
}

export interface AnalyzerResult {
    framework: string;
    endpoints: ApiEndpoint[];
}

export interface Program {
    program: ts.Program;
    checker: ts.TypeChecker;
}

export interface AnalysisContext extends Program {
    project: ProjectInfo;
    files: string[];
}
