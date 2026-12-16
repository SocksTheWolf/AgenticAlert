import js from "@eslint/js";
import globals from "globals";
import { defineConfig } from "eslint/config";

export default defineConfig([
  { files: ["site/agenticalert.user.js"], plugins: { js }, extends: ["js/recommended"],
    languageOptions: { globals: globals.browser, sourceType: "commonjs" }, rules: {
      "no-useless-escape": "off"
    }
  },
]);
