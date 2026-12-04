import type { HttpMethod } from "./types";

export const HTTP_METHODS: Set<HttpMethod>
    = new Set(["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS", "HEAD", "ALL"]);
