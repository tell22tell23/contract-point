import * as ts from "@typescript/typescript6";

import type { RouteCandidate, HttpMethod } from "./types";
import { HTTP_METHODS } from "./constant";
import { hasRouterShape, isAnyType, resolveSymbol } from "../utils";


function findRouteCall(
    expression: ts.Expression,
): ts.CallExpression | undefined {
    let current = expression;
    while (
        ts.isCallExpression(current) &&
        ts.isPropertyAccessExpression(current.expression)
    ) {
        if (current.expression.name.text === "route") {
            return current;
        }

        current = current.expression.expression;
    }

    return undefined;
}

function hasHandlerArg(
    args: readonly ts.Expression[],
    checker: ts.TypeChecker,
    startIndex = 1,
): boolean {
    return args.slice(startIndex).some((arg) => {
        if (ts.isArrowFunction(arg) || ts.isFunctionExpression(arg)) { return true };
        return checker.getTypeAtLocation(arg).getCallSignatures().length > 0;
    });
}

export function detectMethodCalls(
    sourceFile: ts.SourceFile,
    checker: ts.TypeChecker,
): RouteCandidate[] {
    const routes: RouteCandidate[] = [];

    const visit = (node: ts.Node) => {
        if (ts.isCallExpression(node) &&
            ts.isPropertyAccessExpression(node.expression)
        ) {
            const method = node.expression.name.text.toUpperCase() as HttpMethod;
            if (!HTTP_METHODS.has(method)) {
                ts.forEachChild(node, visit);
                return;
            }

            const reciverExpression = node.expression.expression;

            const routeCall = findRouteCall(reciverExpression);
            let paths: Array<string> = [];
            let recieverExpressionForSymbol: ts.Expression;
            let validHandler: boolean;

            if (routeCall) {
                const routePath = routeCall.arguments[0];
                if (routePath && ts.isStringLiteral(routePath)) {
                    paths.push(routePath.text);
                }

                if (ts.isPropertyAccessExpression(routeCall.expression)) {
                    recieverExpressionForSymbol = routeCall.expression.expression;
                } else {
                    return;
                }
                validHandler = hasHandlerArg(node.arguments, checker, 0);
            } else {
                const [first] = node.arguments;
                if (first && ts.isArrayLiteralExpression(first)) {
                    first.elements.forEach((el) => {
                        if (ts.isStringLiteral(el)) {
                            paths.push(el.text);
                        }
                    });
                }
                if (first && ts.isStringLiteral(first)) {
                    paths.push(first.text);
                }

                recieverExpressionForSymbol = reciverExpression;
                validHandler = hasHandlerArg(node.arguments, checker);
            }


            const receiverType = checker.getTypeAtLocation(recieverExpressionForSymbol);
            const validReceiver =
                isAnyType(receiverType) ||
                    hasRouterShape(receiverType, checker);

            if (
                paths &&
                    validHandler &&
                    validReceiver
            ) {
                for (const path of paths) {
                    if (!path.startsWith("/")) { continue; }
                    routes.push({
                        method,
                        path,
                        node,
                        receiver: resolveSymbol(recieverExpressionForSymbol, checker),
                    });
                }
            }
        }
        ts.forEachChild(node, visit);
    }

    visit(sourceFile);

    return routes;
}
