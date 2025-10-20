import { ItemView, WorkspaceLeaf } from "obsidian";
import React from "react";
import { createRoot, Root } from "react-dom/client";
import type { Rule } from "../types";

export const VIEW_TYPE_ORCHESTRATE = "orchestrate-view";

function Dashboard({ rules, onRunAll }: { rules: Rule[]; onRunAll: () => void }) {
  return (
    <div className="orchestrate">
      <h2>Orchestrate</h2>
      <div className="grid">
        <section className="card">
          <h3>Rules</h3>
          <ul>
            {rules.map(r => (
              <li key={r.id} className="mono">
                {r.enabled ? "✅" : "⛔"} {r.name} <span>({r.trigger.kind})</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="card">
          <h3>Quick Actions</h3>
          <button className="mod-cta" onClick={onRunAll}>Run all rules</button>
        </section>
      </div>
    </div>
  );
}

export class DashboardView extends ItemView {
  private root: Root | null = null;
  private getRules: () => Rule[];
  private runAll: () => void;

  constructor(leaf: WorkspaceLeaf, getRules: () => Rule[], runAll: () => void) {
    super(leaf);
    this.getRules = getRules;
    this.runAll = runAll;
  }

  getViewType() { return VIEW_TYPE_ORCHESTRATE; }
  getDisplayText() { return "Orchestrate"; }
  getIcon() { return "boxes"; }

  async onOpen() {
    const el = this.containerEl.children[1];
    const mount = document.createElement("div");
    el.empty();
    el.appendChild(mount);
    this.root = createRoot(mount);
    this.root.render(<Dashboard rules={this.getRules()} onRunAll={this.runAll} />);
  }

  async onClose() {
    this.root?.unmount();
  }
}
