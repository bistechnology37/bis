import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Next 16 bundles eslint-plugin-react-hooks v6, whose new React-Compiler
      // readiness rules are advisory (they flag compiler-optimisable patterns,
      // not bugs). This codebase is hand-written and does not run the React
      // Compiler, so we disable the compiler-specific advisories while keeping
      // the correctness rules (rules-of-hooks, exhaustive-deps) active.
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/preserve-manual-memoization": "off",
      "react-hooks/immutability": "off",
      "react-hooks/incompatible-library": "off",
      // Unused vars are warnings; a leading underscore marks intentional ones.
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
