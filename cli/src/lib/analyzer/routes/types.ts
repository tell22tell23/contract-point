import type * as ts from "@typescript/typescript6";

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH" | "OPTIONS" | "HEAD" | "ALL";

export interface RouteCandidate {
    method: HttpMethod;
    path: string;
    node: ts.Node;
    receiver?: ts.Symbol;
}
