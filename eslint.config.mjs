import coreWebVitals from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", "out/**", "next-env.d.ts"] },
  ...coreWebVitals,
  ...typescript,
  // Images are served as they are: a static export has no image optimiser.
  { rules: { "@next/next/no-img-element": "off" } },
  // The classic design is kept exactly as it was.
  {
    files: ["components/*.tsx"],
    rules: {
      "react-hooks/set-state-in-effect": "off",
      "react/jsx-no-comment-textnodes": "off",
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
  // Scene descriptions use short conditional calls.
  { files: ["game/*.js"], rules: { "@typescript-eslint/no-unused-expressions": "off" } },
];

export default config;
