export interface ProjectInfo {
    name: string;
    root: string;

    language: "javascript" | "typescript";

    packageManager?: "npm" | "yarn" | "pnpm" | "bun";

    framework?: string;

    git: {
        initialized: boolean;
        root?: string;
        branch?: string;
    };

    packageJson: {
        name: string;
        version?: string;
    };
}

export interface ValidationResult {
    valid: boolean;
    reason?: string;
    root?: string;
}
