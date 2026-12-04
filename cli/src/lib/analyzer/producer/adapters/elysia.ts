import type { FrameworkAdapter } from "../types";
import { detectElysiaRoutes } from "./elysia-routes";

export const elysiaAdapter: FrameworkAdapter = {
    name: "Elysia",

    supports(project) {
        return project.framework === "Elysia";
    },

    analyze(sourceFile, relativeFile) {
        return detectElysiaRoutes(sourceFile, relativeFile);
    },
};
