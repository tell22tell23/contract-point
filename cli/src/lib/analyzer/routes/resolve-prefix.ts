import type * as ts from "@typescript/typescript6";
import type { RouteCandidate } from "./types";
import type { Mount } from "./mount-detector";

export function joinPaths(...parts: string[]): string {
    const joined = parts
        .filter(Boolean)
        .join("/")
        .replace(/\/+/g, "/")
        .replace(/(.)\/$/, "$1");

    return joined.startsWith("/") ? joined : `/${joined}`;
}

export function resolveRoutes(
    routes: RouteCandidate[],
    mounts: Mount[],
    isRoot: (symbol: ts.Symbol) => boolean,
): RouteCandidate[] {
    const byChild = new Map<ts.Symbol, Mount[]>();

    for (const mount of mounts) {
        const list = byChild.get(mount.child) ?? [];
        list.push(mount);
        byChild.set(mount.child, list);
    }

    const prefixesFor = (
        symbol: ts.Symbol,
        seen = new Set<ts.Symbol>(),
    ): string[] => {
        if (seen.has(symbol)) return [];

        const parents = byChild.get(symbol);
        if (!parents?.length) return isRoot(symbol) ? [""] : [];

        const next = new Set(seen).add(symbol);

        return [
            ...new Set(
                parents.flatMap((mount) =>
                    prefixesFor(mount.parent, next).map((prefix) =>
                        joinPaths(prefix, mount.prefix),
                    ),
                ),
            ),
        ];
    };

    return routes.flatMap((route) => {
        const prefixes = route.receiver
            ? prefixesFor(route.receiver)
            : [""];

        return prefixes.map((prefix) => ({
            ...route,
            path: joinPaths(prefix, route.path),
        }));
    });
}
