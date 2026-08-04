import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

/**
 * Flat config, importing eslint-config-next's presets directly rather than
 * going through FlatCompat + the old .eslintrc-style `extends: ["next/core-web-vitals"]`
 * string. The compat shim works, but it's an extra layer translating a
 * legacy config format at runtime for no benefit once you're fully on flat
 * config — this skips it.
 *
 * Also why package.json's `lint` script calls `eslint .` instead of
 * `next lint`: current Next.js versions have a CLI bug where `next lint`
 * mis-parses the npm script's own name as a positional directory argument,
 * failing with "Invalid project directory provided, no such directory:
 * .../lint" (see https://github.com/vercel/next.js/issues/64402). Calling
 * eslint directly sidesteps Next's CLI wrapper — this config works
 * standalone either way.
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
