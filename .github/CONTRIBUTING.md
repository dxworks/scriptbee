# Contributing to ScriptBee

Welcome! We are excited that you want to contribute to ScriptBee. This document outlines the guidelines and best
practices for contributing to the project.

## How to Contribute

### Reporting Bugs

If you find a bug, please check if an issue already exists. If not, open a new issue using the **Bug Report** template
for the relevant component (WebApp, Client, Plugins).

### Suggesting Enhancements

We welcome ideas for new features or improvements. Please open an issue using the **Feature Request** template to
discuss your ideas with the maintainers.

### Pull Requests

1. **Fork the repository** and create your branch from `main`.
2. **Implement changes** following the coding standards described below.
3. **Ensure tests pass** and add new tests if necessary.
4. **Write conventional commit messages** (see below).
5. **Submit a Pull Request** with a clear description of the changes and link any related issues.

## Repository Structure

To help you navigate the project, here is a breakdown of the key directories:

- **`DxWorks.ScriptBee.Plugin.Api/`**: The core library containing the interfaces required for developing ScriptBee
  plugins (e.g., `IModelLoader`, `IModelLinker`, `IScriptRunner`).
- **`Plugins/`**: Contains the default plugin implementations and helper functions.
    - `HelperFunctions/`: Default helper functions for script execution.
    - `ScriptRunner/`: Default runners for C#, Javascript, and Python scripts.
- **`ScriptBeeClient/`**: The Angular-based frontend application (UI).
- **`ScriptBeeWebApp/`**: The main backend service implemented in .NET. It includes:
    - `src/Gateway`: Orchestration, project management, and instance allocation.
    - `src/Analysis`: Core logic for model loading and script execution.
    - `src/Workspace`: Model persistence and management.
    - `src/Plugins`: Logic for reading, installing and loading plugins.
- **`integrations/`**: Integration packages and SDKs.
    - `sdks/csharp/DxWorks.ScriptBee.Analysis.Sdk`: The C# **Server SDK** for building custom Analysis Services. It
      provides the endpoint definitions, contracts, validators, use-case interfaces, and a registration extension so
      implementors can focus solely on business logic.
    - `MCP/`: The MCP Server integration.
    - `VS-Code/`: The VS Code extension.
- **`docs/`**: Documentation source files, built with **VitePress**.
- **`scripts/`**: Utility scripts for building, packing, and maintaining the project.

## Coding Standards

### Backend (C#)

- Follow the rules defined in [.editorconfig](../.editorconfig).
- We use **CSharpier** for automatic code formatting.
- Ensure all public APIs are documented.

### Frontend (TypeScript / Angular)

- We use **Oxfmt** (via [Vite+](https://viteplus.dev)) for formatting.
- We use **Oxlint** (via Vite+) for linting TypeScript files.
- We use **ESLint** with `angular-eslint` for linting Angular templates (`.html` files only).
- Components should follow the Angular Style Guide.
- Run `vp lint` or `vp fmt` from any JS/TS project directory, or from the repo root to cover all projects at once.
- For Angular template linting specifically, run `npm run lint:html` inside `ScriptBeeClient` or `Plugins/UI/default-scriptbee-charts`.

### Documentation

- Documentation is located in the [docs](../docs) directory and built with **VitePress**.
- Run the documentation locally:
  ```bash
  cd docs
  npm install
  npm run docs:dev
  ```

## Commit Messages

We use **[Conventional Commits](https://www.conventionalcommits.org/)** for all commit messages.

**Format:** `<type>(<scope>): <description>`

Common types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`.

## Development Setup

- **Backend**: Requires .NET 10 or higher. Open `ScriptBee.slnx` or the individual project folders.
- **Frontend**: Requires Node.js and npm. Each JS/TS project has its own `package.json`. Install dependencies inside the project you are working on (e.g. `cd ScriptBeeClient && npm install`). To lint or format from the repo root, run `npm install` at the root first, then use `vp lint` / `vp fmt`.
- **Docker**: Many components rely on Docker for container orchestration during development (e.g., running MongoDB or
  Analysis instances).

## Release Strategy

ScriptBee uses a namespaced tagging strategy to manage independent component releases within the monorepo.

### Preparing Changelogs

Each releasable subproject has its own changelog. With Python 3.11 or newer, run the updater from any directory in the
repository after dependency updates have been merged or committed:

```bash
python scripts/update_changelog.py
python scripts/update_changelog.py --write
```

By default, the script previews edits without changing files. `--write` updates the relevant `[Unreleased]` sections.
It compares checked-out runtime dependency manifests and lockfiles with each component's latest release tag, adds missing
dependency entries, and updates existing entries to the current resolved versions. Development dependencies are
excluded. The SDK changelog has no release tag, so its last released changelog heading is used to find the baseline
commit. Review and commit changelog edits yourself; the script does not create commits or push branches.

### Tag Naming Convention

| Tag Format               | Component                          | Artifact(s)                             | GitHub Release |
|:-------------------------|:-----------------------------------|:----------------------------------------|:---------------|
| `v<version>`             | Unified Application (Backend + UI) | Docker: `dxworks/scriptbee`             | **Yes (Main)** |
| `analysis@<version>`     | Analysis Microservice              | Docker: `dxworks/scriptbee-analysis`    | No (Silent)    |
| `analysis-sdk@<version>` | Analysis Server SDK (C#)           | NuGet: `DxWorks.ScriptBee.Analysis.Sdk` | **Yes**        |
| `plugin-api@<version>`   | Plugin API                         | NuGet: `DxWorks.ScriptBee.Plugin.Api`   | **Yes**        |
| `bundle@<version>`       | Default Plugin Bundle              | Zip Archive                             | **Yes**        |
| `vs-code@<version>`      | VS Code Extension                  | vsix file                               | **Yes**        |
| `mcp@<version>`          | MCP Server                         | Docker: `dxworks/scriptbee-mcp`         | **Yes**        |

### Release Process

1. **Tagging**: Push a tag matching one of the patterns above (e.g., `git tag v1.2.3 && git push origin v1.2.3`).
2. **Automation**: GitHub Actions will automatically:
    - Run the relevant test suites.
    - Build and publish the artifacts to Docker Hub or NuGet.
    - Draft a GitHub Release with auto-generated release notes (for `v*`, `analysis-sdk@`, `plugin-api@`, and
      `bundle@`).
3. **Manual Finalization**: The maintainer should review the drafted GitHub Release, refine the notes if necessary, and
   publish it.

> All releases are intended to be backward compatible. If a breaking change is required, it must be clearly documented
> in the release notes.

Thank you for your contributions!
