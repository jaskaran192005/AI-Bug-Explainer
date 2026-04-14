const vscode = require("vscode");
const latestResultByDocument = new Map();

async function postExplainRequest(apiBaseUrl, payload) {
  const response = await fetch(`${apiBaseUrl}/api/explain`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let detail = "Backend request failed";
    try {
      const parsed = await response.json();
      detail = parsed.detail || detail;
    } catch {
      // Keep default detail when server does not return JSON.
    }
    throw new Error(detail);
  }

  return response.json();
}

function formatResult(result) {
  const lines = [];
  lines.push(`Language: ${result.detected_language || "unknown"}`);
  lines.push(`Confidence: ${result.confidence_score || 0}%`);
  lines.push("");
  lines.push(`What is wrong: ${result.plain_explanation || ""}`);
  lines.push(`Root cause: ${result.root_cause || ""}`);
  lines.push(`How to fix: ${result.fix_explanation || ""}`);
  lines.push("");

  if (Array.isArray(result.suggested_fixes) && result.suggested_fixes.length > 0) {
    lines.push("Suggested fixes:");
    result.suggested_fixes.forEach((item, index) => lines.push(`${index + 1}. ${item}`));
    lines.push("");
  }

  if (Array.isArray(result.line_highlights) && result.line_highlights.length > 0) {
    lines.push("Changed lines:");
    result.line_highlights.forEach((item) => {
      lines.push(`- old ${item.original_start_line || "-"}-${item.original_end_line || "-"} -> new ${item.updated_start_line || "-"}-${item.updated_end_line || "-"}`);
    });
    lines.push("");
  }

  lines.push("Fixed code:");
  lines.push("```");
  lines.push(result.fixed_code || "");
  lines.push("```");
  return lines.join("\n");
}

function normalizeLineNumber(value) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return null;
  }
  return Math.max(1, Math.floor(value));
}

function buildRangeForLines(document, startLine, endLine) {
  const validStart = normalizeLineNumber(startLine);
  const validEnd = normalizeLineNumber(endLine);
  if (validStart === null || validEnd === null) {
    return null;
  }
  const clampedStart = Math.min(Math.max(validStart - 1, 0), document.lineCount - 1);
  const clampedEnd = Math.min(Math.max(validEnd - 1, 0), document.lineCount - 1);
  const first = Math.min(clampedStart, clampedEnd);
  const last = Math.max(clampedStart, clampedEnd);
  return new vscode.Range(first, 0, last, document.lineAt(last).text.length);
}

function applyHighlights(editor, lineHighlights, removedLineDecoration, addedLineDecoration) {
  if (!Array.isArray(lineHighlights) || lineHighlights.length === 0) {
    editor.setDecorations(removedLineDecoration, []);
    editor.setDecorations(addedLineDecoration, []);
    return;
  }

  const ranges = lineHighlights
    .map((item) => buildRangeForLines(editor.document, item.original_start_line, item.original_end_line))
    .filter(Boolean);

  editor.setDecorations(removedLineDecoration, ranges);
  editor.setDecorations(addedLineDecoration, []);
}

function applyUpdatedHighlightsAfterApply(editor, lineHighlights, baseStartLine, addedLineDecoration) {
  if (!Array.isArray(lineHighlights) || lineHighlights.length === 0) {
    editor.setDecorations(addedLineDecoration, []);
    return;
  }

  const ranges = lineHighlights
    .map((item) => {
      const start = normalizeLineNumber(item.updated_start_line);
      const end = normalizeLineNumber(item.updated_end_line);
      if (start === null || end === null) return null;
      const absoluteStart = baseStartLine + start;
      const absoluteEnd = baseStartLine + end;
      return buildRangeForLines(editor.document, absoluteStart, absoluteEnd);
    })
    .filter(Boolean);

  editor.setDecorations(addedLineDecoration, ranges);
}

function clearAllHighlights(editor, removedLineDecoration, addedLineDecoration) {
  if (!editor) return;
  editor.setDecorations(removedLineDecoration, []);
  editor.setDecorations(addedLineDecoration, []);
}

function activate(context) {
  const removedLineDecoration = vscode.window.createTextEditorDecorationType({
    isWholeLine: true,
    backgroundColor: "rgba(239, 68, 68, 0.14)",
    borderColor: "rgba(239, 68, 68, 0.7)",
    borderWidth: "1px 0 1px 3px",
    borderStyle: "solid",
  });
  const addedLineDecoration = vscode.window.createTextEditorDecorationType({
    isWholeLine: true,
    backgroundColor: "rgba(34, 197, 94, 0.16)",
    borderColor: "rgba(34, 197, 94, 0.7)",
    borderWidth: "1px 0 1px 3px",
    borderStyle: "solid",
  });

  const analyzeCommand = vscode.commands.registerCommand("aiBugExplainer.analyzeSelection", async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showErrorMessage("Open a file and select code first.");
      return;
    }

    const useSelection = !editor.selection.isEmpty;
    const targetRange = useSelection
      ? new vscode.Range(editor.selection.start, editor.selection.end)
      : new vscode.Range(0, 0, editor.document.lineCount - 1, editor.document.lineAt(editor.document.lineCount - 1).text.length);
    const code = editor.document.getText(targetRange).trim();

    if (!code) {
      vscode.window.showErrorMessage("No code found to analyze.");
      return;
    }

    const errorText = await vscode.window.showInputBox({
      prompt: "Paste the runtime/compiler error",
      placeHolder: "Example: TypeError: Cannot read properties of undefined",
      ignoreFocusOut: true,
    });

    if (!errorText || !errorText.trim()) {
      vscode.window.showWarningMessage("Error text is required for accurate analysis.");
      return;
    }

    const config = vscode.workspace.getConfiguration("aiBugExplainer");
    const apiBaseUrl = config.get("apiBaseUrl", "http://localhost:8000");
    const language = editor.document.languageId || "";

    await vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title: "AI Bug Explainer", cancellable: false },
      async () => {
        const result = await postExplainRequest(apiBaseUrl, {
          error_text: errorText,
          language,
          code,
        });

        latestResultByDocument.set(editor.document.uri.toString(), {
          fixedCode: result.fixed_code || "",
          targetRange,
          lineHighlights: Array.isArray(result.line_highlights) ? result.line_highlights : [],
        });

        applyHighlights(editor, result.line_highlights, removedLineDecoration, addedLineDecoration);

        const document = await vscode.workspace.openTextDocument({
          content: formatResult(result),
          language: "markdown",
        });
        await vscode.window.showTextDocument(document, { preview: false });

        const applyAction = "Apply fixed code";
        const clearAction = "Clear highlights";
        const action = await vscode.window.showInformationMessage(
          "Analysis completed. Highlights added in editor.",
          applyAction,
          clearAction
        );
        if (action === applyAction) {
          await vscode.commands.executeCommand("aiBugExplainer.applyLatestFix");
        } else if (action === clearAction) {
          await vscode.commands.executeCommand("aiBugExplainer.clearHighlights");
        }
      }
    );
  });

  const applyLatestFixCommand = vscode.commands.registerCommand("aiBugExplainer.applyLatestFix", async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showErrorMessage("Open the analyzed file to apply fixes.");
      return;
    }

    const data = latestResultByDocument.get(editor.document.uri.toString());
    if (!data || !data.fixedCode) {
      vscode.window.showWarningMessage("No analyzed fix is available for this file.");
      return;
    }

    const applied = await editor.edit((editBuilder) => {
      editBuilder.replace(data.targetRange, data.fixedCode);
    });

    if (!applied) {
      vscode.window.showErrorMessage("Could not apply fixed code.");
      return;
    }

    clearAllHighlights(editor, removedLineDecoration, addedLineDecoration);
    applyUpdatedHighlightsAfterApply(editor, data.lineHighlights, data.targetRange.start.line, addedLineDecoration);
    vscode.window.showInformationMessage("Fixed code applied.");
  });

  const clearHighlightsCommand = vscode.commands.registerCommand("aiBugExplainer.clearHighlights", async () => {
    const editor = vscode.window.activeTextEditor;
    clearAllHighlights(editor, removedLineDecoration, addedLineDecoration);
    if (editor) {
      latestResultByDocument.delete(editor.document.uri.toString());
    }
    vscode.window.showInformationMessage("AI Bug Explainer highlights cleared.");
  });

  context.subscriptions.push(removedLineDecoration, addedLineDecoration, analyzeCommand, applyLatestFixCommand, clearHighlightsCommand);
}

function deactivate() {}

module.exports = { activate, deactivate };
