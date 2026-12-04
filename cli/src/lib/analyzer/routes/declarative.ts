import * as ts from '@typescript/typescript6';

import type { RouteCandidate } from './types';
import { HTTP_METHODS } from './constant';

// PATH regex
const PATH_REGEX = /^\/[a-zA-Z0-9\-\/:_]*$/;

function getPropertyName(
    name: ts.PropertyName
): string | undefined {
    if (
        ts.isIdentifier(name) ||
        ts.isStringLiteral(name) ||
        ts.isNumericLiteral(name)
    ) {
        return name.text;
    }

    return undefined;
}

function extractRoutes(
    node: ts.ObjectLiteralExpression
): RouteCandidate[] {
    const routes: RouteCandidate[] = [];

    for (const property of node.properties) {
        if (!ts.isPropertyAssignment(property)) { continue; }

        const path = getPropertyName(property.name);
        if (!path || !PATH_REGEX.test(path)) { continue; }

        if (!ts.isObjectLiteralExpression(property.initializer)) { continue; }

        for (const methodProperty of property.initializer.properties) {
            if (!ts.isPropertyAssignment(methodProperty)) { continue; }

            const method = getPropertyName(methodProperty.name);
            if (!method || !HTTP_METHODS.has(method.toUpperCase() as any)) { continue; }

            routes.push({
                method: method.toUpperCase() as RouteCandidate["method"],
                path,
                node: methodProperty,
            });
        }
    }

    return routes;
}

export function detectDeclarativeRoutes(
    sourceFile: ts.SourceFile
): RouteCandidate[] {
    const routes: RouteCandidate[] = [];

    const visit = (node: ts.Node): void => {
        if (ts.isObjectLiteralExpression(node)) {
            routes.push(...extractRoutes(node));
        }

        ts.forEachChild(node, visit);
    };

    visit(sourceFile);

    return routes;
}
