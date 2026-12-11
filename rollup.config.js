import typescript from "@rollup/plugin-typescript";
import { dts } from "rollup-plugin-dts";

export default [
  {
    input: "src/index.ts",
    output: [
      {
        file: "dist/esm/index.js",
        format: "esm",
      },
      {
        file: "dist/cjs/index.js",
        format: "cjs",
      },
    ],
    external: [
      "node:fs/promises",
      "node:path",
      "fast-xml-parser",
      "fast-xml-builder",
    ],
    plugins: [typescript()],
  },
  {
    input: "src/element.ts",
    output: [
      {
        file: "dist/esm/element.js",
        format: "esm",
      },
      {
        file: "dist/cjs/element.js",
        format: "cjs",
      },
    ],
    plugins: [typescript()],
  },
  {
    input: "src/index.ts",
    output: {
      file: "dist/types/index.d.ts",
      format: "es",
    },
    external: ["node:fs/promises", "path"],
    plugins: [dts()],
  },
  {
    input: "src/element.ts",
    output: {
      file: "dist/types/element.d.ts",
      format: "es",
    },
    external: ["node:fs/promises", "path"],
    plugins: [dts()],
  },
];
