# AI Bug Explainer VS Code Extension

This extension sends selected code + pasted error text to the AI Bug Explainer backend and returns:

- plain-English explanation
- root cause
- suggested fixes
- corrected code
- wrong vs updated line ranges
- inline red highlights on wrong lines in the editor
- one-click apply of latest fixed code

## Local development

1. Start backend on `http://localhost:8000`.
2. In this folder run `npm install`.
3. Press `F5` in VS Code to launch an Extension Development Host.
4. Run command: `AI Bug Explainer: Analyze Selected Code + Error`.
5. Optional command: `AI Bug Explainer: Apply Latest Fixed Code`.
6. Optional command: `AI Bug Explainer: Clear Highlights`.

## Settings

- `aiBugExplainer.apiBaseUrl` (default: `http://localhost:8000`)
