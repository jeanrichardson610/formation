import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

/**
 * Flat config, importing eslint-config-next's presets directly rather than
 * going through FlatCompat + the old .eslintrc-style `extends: ["next/core-web-vitals"]`
 * string. The compat shim works, but it's an extra layer translating a
 * legacy config format at runtime for no benefit once you're fully on flat
 * config — this skips it.
 *
 * @type {import('eslint').Linter.Config[]}
 */
const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    ignores: [".next/**", "out/**", "node_modules/**"],
  },
];

export default eslintConfig;
