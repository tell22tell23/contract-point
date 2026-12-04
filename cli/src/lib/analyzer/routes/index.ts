import * as ts from '@typescript/typescript6';

import type { RouteCandidate } from './types';
import { detectMethodCalls } from './method-call';
import { detectRouteObjects } from './route-object';
import { detectDeclarativeRoutes } from './declarative';
import { detectMounts, type Mount } from './mount-detector';
import { resolveRoutes } from './resolve-prefix';
import { detectEntrypoints, hasAppRootShape } from '../utils';

export function detectRoutes(
    sourceFiles: readonly ts.SourceFile[],
    checker: ts.TypeChecker
): RouteCandidate[] {
    const routes: RouteCandidate[] = [];
    const mounts: Mount[] = [];
    const entrypoints = new Set<ts.Symbol>();

    for (const sf of sourceFiles) {
        routes.push(
            ...detectMethodCalls(sf, checker),
            ...detectRouteObjects(sf),
            ...detectDeclarativeRoutes(sf),
        );
        mounts.push(...detectMounts(sf, checker));
        detectEntrypoints(sf, checker).forEach((s) => entrypoints.add(s));
    }

    const isRoot = (symbol: ts.Symbol): boolean => {
        const viaEntry = entrypoints.has(symbol);
        const decl = symbol.valueDeclaration;
        const type = decl ? checker.getTypeOfSymbolAtLocation(symbol, decl) : undefined;
        const viaShape = type ? hasAppRootShape(type, checker) : false;

        return viaEntry || viaShape;
    };

    return resolveRoutes(routes, mounts, isRoot);
}

