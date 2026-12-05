import {defineConfig} from "vite-plus";

export default defineConfig({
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
      "docs/**",
      "*.cs",
      "*.csproj",
      "*.slnx",
      "*.props",
    ],
  },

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
  },
});
