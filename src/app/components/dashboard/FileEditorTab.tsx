"use client";

import { useState } from "react";
import { Check, FileCode2, FolderOpen, RotateCcw, Save } from "lucide-react";
import { INITIAL_FILES, type MockFile } from "./data";

export default function FileEditorTab() {
  const [savedFiles, setSavedFiles] = useState<MockFile[]>(INITIAL_FILES);
  const [drafts, setDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(INITIAL_FILES.map((f) => [f.id, f.content])),
  );
  const [activeId, setActiveId] = useState<string>(INITIAL_FILES[0].id);
  const [savedToast, setSavedToast] = useState(false);

  const activeFile =
    savedFiles.find((f) => f.id === activeId) ?? savedFiles[0];
  const currentText = drafts[activeFile.id] ?? activeFile.content;
  const isDirty = currentText !== activeFile.content;

  const handleSave = () => {
    setSavedFiles((prev) =>
      prev.map((f) =>
        f.id === activeFile.id ? { ...f, content: currentText } : f,
      ),
    );
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1800);
  };

  const handleRevert = () => {
    setDrafts((prev) => ({ ...prev, [activeFile.id]: activeFile.content }));
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
      {/* File Browser Menu */}
      <div className="flex h-[430px] flex-col rounded-2xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
        <div className="mb-3 flex items-center gap-2 border-b border-[var(--border)] pb-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
          <FolderOpen className="size-3.5 text-[var(--amber)]" aria-hidden="true" />
          <span>Episode Files</span>
        </div>

        <div className="space-y-1.5">
          {savedFiles.map((file) => {
            const selected = file.id === activeFile.id;
            const dirty = (drafts[file.id] ?? file.content) !== file.content;
            return (
              <button
                key={file.id}
                type="button"
                onClick={() => setActiveId(file.id)}
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left font-mono text-xs transition-colors ${
                  selected
                    ? "border-[var(--amber)] bg-[var(--surface)] text-[var(--ink)]"
                    : "border-transparent bg-transparent text-[var(--muted)] hover:bg-[var(--surface)]/60 hover:text-[var(--ink)]"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <FileCode2 className="size-3.5 shrink-0 text-[var(--teal)]" aria-hidden="true" />
                  <span className="truncate">{file.name}</span>
                </span>
                {dirty && (
                  <span
                    className="size-2 shrink-0 rounded-full bg-[var(--amber)]"
                    title="Unsaved changes"
                  />
                )}
              </button>
            );
          })}
        </div>

        <p className="mt-auto rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-alt)]/50 p-3 font-mono text-[10px] leading-relaxed text-[var(--muted)]">
          Interactive demo editor. Changes stay in memory and do not affect production files.
        </p>
      </div>

      {/* Editor Pane */}
      <div className="flex h-[430px] flex-col rounded-2xl border border-[var(--border)] bg-[#0e100e] text-[#f3efe6]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-mono text-xs font-bold text-[#f3efe6]">
                {activeFile.folder} / {activeFile.name}
              </p>
              {isDirty && (
                <span className="rounded border border-[#f6bc53]/40 bg-[#f6bc53]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#f6bc53]">
                  Unsaved
                </span>
              )}
              {savedToast && (
                <span className="inline-flex items-center gap-1 rounded border border-[#4eb89f]/40 bg-[#4eb89f]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#4eb89f]">
                  <Check className="size-2.5" aria-hidden="true" />
                  Saved in demo
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-[#b8b1a5]">
              {activeFile.description}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!isDirty}
              onClick={handleRevert}
              className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 font-mono text-[11px] text-[#b8b1a5] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              Revert
            </button>
            <button
              type="button"
              disabled={!isDirty}
              onClick={handleSave}
              className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-full bg-[#f6bc53] px-3.5 font-mono text-[11px] font-bold text-[#080908] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Save className="size-3" aria-hidden="true" />
              Save demo changes
            </button>
          </div>
        </div>

        <textarea
          value={currentText}
          onChange={(e) =>
            setDrafts((prev) => ({ ...prev, [activeFile.id]: e.target.value }))
          }
          aria-label={`Edit ${activeFile.name}`}
          spellCheck={false}
          className="h-full w-full flex-1 resize-none bg-transparent p-4 font-mono text-[12px] leading-relaxed text-[#f3efe6] focus:outline-none"
        />
      </div>
    </div>
  );
}
