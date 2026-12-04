import * as ts from '@typescript/typescript6';
import { hasRouterShape, resolveSymbol } from '../utils';

export interface Mount {
    parent: ts.Symbol;
    child: ts.Symbol;
    prefix: string;
}

function removeRedundantMounts(mounts: Mount[]): Mount[] {
    const uniqueMounts = new Map<string, Mount>();

    for (const mount of mounts) {
        const key = `${mount.parent.getName()}->${mount.child.getName()}@${mount.prefix}`;
        if (!uniqueMounts.has(key)) {
            uniqueMounts.set(key, mount);
        }
    }

    return Array.from(uniqueMounts.values());
}

export function detectMounts(
    sourceFile: ts.SourceFile,
    checker: ts.TypeChecker
): Mount[] {
    const mounts: Mount[] = [];

    const visit = (node: ts.Node) => {
        if (
            ts.isCallExpression(node) &&
                ts.isPropertyAccessExpression(node.expression) &&
                node.expression.name.text === "use"
        ) {
            const args = node.arguments;
            const hasPrefix = args[0] && ts.isStringLiteral(args[0]);
            const prefix = hasPrefix ? (args[0] as ts.StringLiteral).text : "";
            const rest = hasPrefix ? args.slice(1) : args;

            const parent = resolveSymbol(node.expression.expression, checker);
            if (!parent) return;

            for (const arg of rest) {
                if (!ts.isIdentifier(arg) && !ts.isPropertyAccessExpression(arg)) continue;

                const type = checker.getTypeAtLocation(arg);
                if (!hasRouterShape(type, checker)) continue;

                const child = resolveSymbol(arg, checker);
                if (child) mounts.push({ parent, child, prefix });
            }
        }
        ts.forEachChild(node, visit);
    };

    visit(sourceFile);

    for (const mount of mounts) {
        console.log(`Detected mount: ${mount.parent.getName()} -> ${mount.child.getName()} with prefix "${mount.prefix}"`);
    }

    return removeRedundantMounts(mounts);
}
