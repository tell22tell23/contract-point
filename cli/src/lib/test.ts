import { analyze } from "./analyzer";

const endpoints = analyze("../backend");

console.log(
    JSON.stringify(endpoints, null, 2),
);
