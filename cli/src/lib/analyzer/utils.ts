import * as ts from "@typescript/typescript6";
import fs from "node:fs";
import path from "node:path";
import type { Program } from "./types";
import { HTTP_METHODS } from "./routes/constant";

const VALID_EXTENSIONS = new Set([
    ".ts", ".tsx", ".js", ".jsx"
]);

const IGNORED_DIRS = new Set([
    "node_modules",
    ".git",
    "dist",
    "build",
    "coverage",
    ".next",
    ".nuxt",
]);

export interface ScannedSourceFile {
    absolutePath: string;
    relativePath: string;
    sourceFile: ts.SourceFile;
}

export function scanSourceFiles(dir: string): ScannedSourceFile[] {
    const files: ScannedSourceFile[] = [];

    const scan = (dir: string): void => {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);

            if (entry.isDirectory()) {
                if (IGNORED_DIRS.has(entry.name)) continue;
                scan(fullPath);
            }
            if (
                !entry.isFile() ||
                    !VALID_EXTENSIONS.has(path.extname(entry.name))
            ) {
                continue
            }

            const sourceFile = createSourceFile(fullPath);

            files.push({
                absolutePath: fullPath,
                relativePath: path.relative(dir, fullPath),
                sourceFile,
            });
        }
    }

    scan(dir);

    return files;
}

export function createSourceFile(filePath: string): ts.SourceFile {
    const source = fs.readFileSync(filePath, "utf-8");

    return ts.createSourceFile(
        filePath,
        source,
        ts.ScriptTarget.Latest,
        true,
        ts.getScriptKindFromFileName(filePath),
    );
}

export function getSourceFilePaths(dir: string) {
    const files: string[] = [];

    const scan = (dir: string): void => {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);

            if (entry.isDirectory()) {
                if (IGNORED_DIRS.has(entry.name)) continue;
                scan(fullPath);
            }
            if (
                !entry.isFile() ||
                    !VALID_EXTENSIONS.has(path.extname(entry.name))
            ) {
                continue
            }

            files.push(fullPath);
        }
    }

    scan(dir);

    return files;
}

export function createProgram(filePaths: string[]): Program {
    const program = ts.createProgram(filePaths, {
        target: ts.ScriptTarget.ESNext,
        module: ts.ModuleKind.ESNext,
        moduleResolution: ts.ModuleResolutionKind.Bundler,
        allowJs: true,          // needed since you scan .js/.jsx
        jsx: ts.JsxEmit.Preserve,
        skipLibCheck: true,
        noEmit: true,
    });

    return {
        program,
        checker: program.getTypeChecker(),
    };
}

export function isAnyType(type: ts.Type): boolean {
    return (type.flags & ts.TypeFlags.Any) !== 0;
}

const APP_ROOT_MEMBERS = ["listen"] as const;
const SERVE_MEMBERS = new Set(["listen", "fetch", "handle", "callback"]);

export function hasAppRootShape(type: ts.Type, checker: ts.TypeChecker): boolean {
    if (isAnyType(type)) { return true; }
    return APP_ROOT_MEMBERS.some((name) => type.getProperty(name) !== undefined);
}

export function detectEntrypoints(
    sourceFile: ts.SourceFile,
    checker: ts.TypeChecker,
): Set<ts.Symbol> {
    const entrypoints = new Set<ts.Symbol>();

    const add = (expr: ts.Expression) => {
        const symbol = resolveSymbol(expr, checker);
        if (symbol) { entrypoints.add(symbol); }
    }

    const visit = (node: ts.Node) => {
        if (
            ts.isPropertyAccessExpression(node) &&
                SERVE_MEMBERS.has(node.name.text)
        ) {
            add(node.expression);
        }

        if (ts.isExportAssignment(node)) {
            add(node.expression);
        }

        if (
            ts.isBinaryExpression(node) &&
            node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
            ts.isPropertyAccessExpression(node.left) &&
            node.left.expression.getText() === "module" &&
            node.left.name.text === "exports"
        ) {
            add(node.right);
        }

        ts.forEachChild(node, visit);
    }

    visit(sourceFile);
    return entrypoints;
}

export function resolveSymbol(
    expr: ts.Expression,
    checker: ts.TypeChecker
): ts.Symbol | undefined {
    let symbol = checker.getSymbolAtLocation(expr);
    if (symbol && (symbol.flags & ts.SymbolFlags.Alias) !== 0) {
        symbol = checker.getAliasedSymbol(symbol);
    }
    return symbol;
}

export function hasRouterShape(type: ts.Type, checker: ts.TypeChecker): boolean {
    return [...HTTP_METHODS].some((m) => {
        const property = type.getProperty(m.toLowerCase())

        if (!property) { return false; }

        const declaration = property.valueDeclaration ?? property.declarations?.[0];

        if (!declaration) { return false; }

        const propertyType = checker.getTypeOfSymbolAtLocation(
            property,
            declaration
        );

        return propertyType.getCallSignatures().length > 0;
    });
}
