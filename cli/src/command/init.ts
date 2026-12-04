import { discoverProject } from "@/lib/project/discovery";
import { validateProject } from "@/lib/project/validator";
import { analyzeSource } from "@/lib/analyzer/producer";

export function init(
    projectLocation: string,
    projectName?: string,
) {
    const validation = validateProject(projectLocation);
    if (!validation.valid || !validation.root) {
        throw new Error(
            validation.reason ??
                "The project could not be validated.",
        );
    }

    const project = discoverProject(validation.root);

    if (projectName) {
        project.name = projectName;
    }

    console.log("Project discovered successfully!");

    console.log(`\nName:             ${project.name}`);
    console.log(`Root:             ${project.root}`);
    console.log(`Language:         ${project.language}`);
    console.log(`Package Manager:  ${project.packageManager ?? "Unknown"}`);
    console.log(`Framework:        ${project.framework ?? "Unknown"}`);
    console.log(`Git:              ${project.git.initialized ? "Yes" : "No"}`);
    console.log(`Branch:           ${project.git.branch ?? "Unknown"}`);

    console.log("\nAnalyzing API endpoints...");

    const endpoints = analyzeSource(project);

    for (const endpoint of endpoints) {
        console.log(
            `${endpoint.method.padEnd(7)} ${endpoint.path}`,
        );
    }

    return {
        project,
    };
}
