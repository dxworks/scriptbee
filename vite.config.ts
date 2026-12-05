import { defineConfig } from 'vite-plus';

export default defineConfig({
  lint: {
    ignorePatterns: [
      '**/node_modules/**',
      '**/dist/**',
      '**/out/**',
      '**/.angular/**',
      'ScriptBeeWebApp/**',
      'DxWorks.ScriptBee.Plugin.Api/**',
      'Integrations/MCP/**',
      'Integrations/sdks/csharp/**',
      'Integrations/sdks/python/**',
      'quickstart/**',
    ],
    rules: {
      'no-debugger': 'error',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
    overrides: [
      {
        files: ['**/*.test.ts', '**/*.spec.ts'],
        rules: {
          'no-console': 'off',
        },
      },
      {
        files: ['**/main.ts', '**/bootstrap.ts'],
        rules: {
          'no-console': 'off',
        },
      },
    ],
  },

  fmt: {
    singleQuote: true,
    semi: true,
    printWidth: 160,
    trailingComma: 'es5',
    ignorePatterns: [
      '**/node_modules/**',
      '**/dist/**',
      '**/out/**',
      '**/.angular/**',
      '**/.idea/**',
      'bin/**',
      'database/**',
      'TestResults/**',
      'ScriptBeeWebApp/**',
      'DxWorks.ScriptBee.Plugin.Api/**',
      'Integrations/MCP/**',
      'Integrations/sdks/csharp/**',
      'Integrations/sdks/python/**',
      'quickstart/**',
      'scripts/**',
    ],
  },
});
