import fs from "fs";
import path from "path";
import os from "os";
import type { ValidationResult } from "./types";

export function projectExists(projectLocation: string): boolean {
    const projectsDir = path.join(os.homedir(), ".contract", "projects");

    if (!fs.existsSync(projectsDir)) {
        return false;
    }

    const targetLocation = path.resolve(projectLocation);

    const projects = fs.readdirSync(projectsDir, {
        withFileTypes: true,
    });

    for (const project of projects) {
        if (!project.isDirectory()) continue;

        const projectJsonPath = path.join(
            projectsDir,
            project.name,
            "project.json"
        );

        if (!fs.existsSync(projectJsonPath)) continue;

        try {
            const config = JSON.parse(
                fs.readFileSync(projectJsonPath, "utf-8")
            );

            if (
                typeof config.location === "string" &&
                    path.resolve(config.location) === targetLocation
            ) {
                return true;
            }
        } catch {
            continue;
        }
    }

    return false;
}

export function validateProject(location: string): ValidationResult {
    const root = path.resolve(location);

    const exists = projectExists(root);
    if (exists) {
        return {
            valid: false,
            reason: "Project already exists in the contract-sentry configuration.",
        };
    }

    if (!fs.existsSync(root)) {
        return {
            valid: false,
            reason: "Project location does not exist.",
        };
    }

    let stats: fs.Stats;

    try {
        stats = fs.statSync(root);
    } catch {
        return {
            valid: false,
            reason: "Unable to access project location.",
        };
    }

    if (!stats.isDirectory()) {
        return {
            valid: false,
            reason: "Project location must be a directory.",
        };
    }

    const packageJsonPath = path.join(root, "package.json");

    if (!fs.existsSync(packageJsonPath)) {
        return {
            valid: false,
            reason: "No package.json found. Expected a Node.js/Bun JavaScript project.",
        };
    }

    try {
        const packageJson = JSON.parse(
            fs.readFileSync(packageJsonPath, "utf-8")
        );

        if (
            typeof packageJson !== "object" ||
            packageJson === null ||
            Array.isArray(packageJson)
        ) {
            throw new Error("Invalid package.json structure.");
        }

        if (
            typeof packageJson.name !== "string" ||
            !packageJson.name.trim()
        ) {
            return {
                valid: false,
                reason: "package.json must contain a valid project name.",
            };
        }
    } catch {
        return {
            valid: false,
            reason: "Failed to parse package.json.",
        };
    }

    return {
        valid: true,
        root,
    };
}
