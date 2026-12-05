import { defineConfig } from "vite-plus";

export default defineConfig({
  lint: {
    ignorePatterns: [
      "**/node_modules/**",
      "**/dist/**",
      "**/out/**",
      "**/.angular/**",
      "ScriptBeeWebApp/**",
      "DxWorks.ScriptBee.Plugin.Api/**",
      "Integrations/MCP/**",
      "Integrations/sdks/csharp/**",
      "Integrations/sdks/python/**",
      "quickstart/**",
    ],
    rules: {
      "no-unused-vars": "warn",
      "no-debugger": "error",
      "no-console": "warn",
    },
  },

  fmt: {
    ignorePatterns: [
      "**/node_modules/**",
      "**/dist/**",
      "**/out/**",
      "**/.angular/**",
      "**/.idea/**",
      "bin/**",
      "database/**",
      "TestResults/**",
      "ScriptBeeWebApp/**",
      "DxWorks.ScriptBee.Plugin.Api/**",
      "Integrations/MCP/**",
      "Integrations/sdks/csharp/**",
      "Integrations/sdks/python/**",
      "quickstart/**",
      "scripts/**",
    ],
  },
});
