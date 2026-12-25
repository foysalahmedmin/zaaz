import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import prettier from "eslint-plugin-prettier";

const eslintConfig = [
  { ignores: [".next", "next-env.d.ts", "**/*.d.ts"] },
  ...nextVitals,
  ...nextTypescript,
  {
    plugins: { prettier },
    rules: {
      "no-console": "warn",
      "@typescript-eslint/no-unused-vars": "warn",
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/consistent-type-imports": "warn",
      "react/no-unescaped-entities": "off",
      "@next/next/no-img-element": "warn",
      // Meant for the React Compiler, which this app does not use
      "react-hooks/refs": "warn",
      "react-hooks/set-state-in-effect": "warn",
    },
  },
];

export default eslintConfig;
