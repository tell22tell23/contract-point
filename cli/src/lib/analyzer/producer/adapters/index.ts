import type { SourceAdapter } from "./types";
import type { ProjectInfo } from "@/lib/project/types";

import { elysiaAdapter } from "./elysia";
import { nativeAdapter } from "./native";

const adapters: SourceAdapter[] = [
    elysiaAdapter,
    nativeAdapter,
];

export function getApplicableAdapters(project: ProjectInfo) {
    return adapters.filter((adapter) =>
        adapter.supports(project),
    );
}
