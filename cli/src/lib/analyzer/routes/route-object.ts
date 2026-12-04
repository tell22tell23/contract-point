import * as ts from "@typescript/typescript6";

import type { RouteCandidate } from "./types";
import { HTTP_METHODS } from "./constant";

function getPropertyValue(
    node: ts.ObjectLiteralExpression,
    propertyName: string
): ts.Expression | undefined {
    for (const property of node.properties) {
        if (!ts.isPropertyAssignment(property)) {
            continue;
        }

        const name = property.name;

        if (
            (ts.isIdentifier(name) || ts.isStringLiteral(name)) &&
            name.text === propertyName
        ) {
            return property.initializer;
        }
    }
    return undefined;
}

export function detectRouteObjects(
    sourceFile: ts.SourceFile
): RouteCandidate[] {
    const routes: RouteCandidate[] = [];

    const visit = (node: ts.Node): void => {
        if (ts.isObjectLiteralExpression(node)) {
            const methodNode = getPropertyValue(node, "method");
            const pathNode = getPropertyValue(node, "path");

            if (
                methodNode && pathNode &&
                ts.isStringLiteral(methodNode) && ts.isStringLiteral(pathNode)
            ) {
                const method = methodNode.text.toUpperCase() as RouteCandidate["method"];

                if (HTTP_METHODS.has(method)) {
                    routes.push({
                        method,
                        path: pathNode.text,
                        node,
                    });
                }
            }
        }

        ts.forEachChild(node, visit);
    }

    visit(sourceFile);

    return routes;
}

