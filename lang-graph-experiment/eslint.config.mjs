import eslint from "@eslint/js";
import tseslint from "typescript-eslint";
import globals from "globals";
import stylistic from "@stylistic/eslint-plugin";

export default tseslint.config(
    // Global ignores (replaces .eslintignore)
    {
        ignores: ["dist/**", "node_modules/**", "coverage/**", "*.config.mjs"],
    },

    {
        files: ["**/*.ts"],
        plugins: {
            "@stylistic": stylistic,
        },
        languageOptions: {
            parser: tseslint.parser,
        },
        rules: {
            "@stylistic/semi": ["error", "always"],
            "@stylistic/no-extra-semi": "error",
        },
    },

    // Base ESLint rules
    eslint.configs.recommended,

    // TypeScript rules — pick your strictness tier:
    //   recommended          → basic sanity
    //   recommendedTypeChecked → + type-aware rules (needs project)
    //   strict               → opinionated, no type info
    //   strictTypeChecked    → opinionated + type-aware  ← what you want
    //   stylisticTypeChecked → + formatting opinions
    ...tseslint.configs.strictTypeChecked,
    ...tseslint.configs.stylisticTypeChecked,

    // Parser + type-aware config
    {
        languageOptions: {
            globals: {
                ...globals.node, // or globals.browser for frontend
            },
            parserOptions: {
                projectService: true, // auto-finds your tsconfig.json
                tsconfigRootDir: import.meta.dirname,
            },
        },
    },

    // Custom rules that complement your tsconfig
    {
        rules: {
            // Ban `any` entirely (tsconfig's strict doesn't stop explicit `any`)
            "@typescript-eslint/no-explicit-any": "error",

            // No floating promises — unhandled async is a real bug
            "@typescript-eslint/no-floating-promises": "error",

            // No misused promises (async in sync callback, etc.)
            "@typescript-eslint/no-misused-promises": [
                "error",
                {
                    checksVoidReturn: { attributes: false },
                },
            ],

            // Exhaustive switch on unions (pairs with noFallthroughCasesInSwitch)
            "@typescript-eslint/switch-exhaustiveness-check": "error",

            // Ban loose types
            "@typescript-eslint/no-restricted-types": [
                "error",
                {
                    types: {
                        "{}": { message: "Use Record<string, unknown>" },
                        object: { message: "Use Record<string, unknown>" },
                        Function: { message: "Use a specific function type" },
                    },
                },
            ],

            // Force `import type` (pairs with verbatimModuleSyntax)
            "@typescript-eslint/consistent-type-imports": [
                "error",
                {
                    prefer: "type-imports",
                    fixStyle: "inline-type-imports",
                },
            ],

            // Prefer nullish coalescing over || (catches 0/""/false bugs)
            "@typescript-eslint/prefer-nullish-coalescing": "error",

            // No unnecessary type assertions
            "@typescript-eslint/no-unnecessary-type-assertion": "error",

            // No unsafe member access / assignment / call (the big three)
            "@typescript-eslint/no-unsafe-member-access": "error",
            "@typescript-eslint/no-unsafe-assignment": "error",
            "@typescript-eslint/no-unsafe-call": "error",

            // No var (enforces block scoping)
            "no-var": "error",

            // Prefer const
            "prefer-const": "error",
        },
    },

    // Relax for test files if needed
    {
        files: ["**/*.test.ts", "**/*.spec.ts"],
        rules: {
            "@typescript-eslint/no-unsafe-assignment": "off",
            "@typescript-eslint/no-floating-promises": "off",
        },
    }
);
