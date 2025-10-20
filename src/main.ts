import { Plugin, WorkspaceLeaf, TFile, Notice } from "obsidian";
import { DashboardView, VIEW_TYPE_ORCHESTRATE } from "./ui/DashboardView";
import { OrchestrateSettingTab, DEFAULT_SETTINGS, OrchestrateSettings } from "./ui/SettingsTab";
import type { Rule } from "./types";

export default class OrchestratePlugin extends Plugin {
  settings!: OrchestrateSettings;

  // 打桩规则数据（可按需替换/扩展）
  private rules: Rule[] = [
    {
      id: "inbox-header",
      name: "Tag & title for new inbox notes",
      enabled: true,
      trigger: { kind: "onFileCreate", pattern: "^inbox/" }
    }
  ];

  async onload() {
    await this.loadSettings();

    // 注册自定义视图（React 仪表盘）
    this.registerView(
      VIEW_TYPE_ORCHESTRATE,
      (leaf: WorkspaceLeaf) => new DashboardView(leaf, () => this.rules, () => this.runAll())
    );

    // 命令面板：打开 Orchestrate 视图（主编辑区）
    this.addCommand({
      id: "open-orchestrate",
      name: "Open Orchestrate",
      callback: async () => {
        const leaf = this.getLeaf(true);
        await leaf.setViewState({ type: VIEW_TYPE_ORCHESTRATE, active: true });
        this.app.workspace.revealLeaf(leaf);
      }
    });

    // （可选）功能：左侧功能区图标，一键打开仪表盘
    this.addRibbonIcon("boxes", "Open Orchestrate", async () => {
      const leaf = this.getLeaf(true);
      await leaf.setViewState({ type: VIEW_TYPE_ORCHESTRATE, active: true });
      this.app.workspace.revealLeaf(leaf);
    });

    // 设置页
    this.addSettingTab(new OrchestrateSettingTab(this.app, this));

    // 事件：文件创建（示例规则）
    this.registerEvent(this.app.vault.on("create", async (file) => {
      const f = file as TFile;
      if (!f || !f.path) return;
      if (this.matches("onFileCreate", f.path)) await this.exampleAction(f);
    }));

    // 事件：文件修改（占位，按需扩展）
    this.registerEvent(this.app.vault.on("modify", async (file) => {
      const f = file as TFile;
      if (!f || !f.path) return;
      if (this.matches("onFileModify", f.path)) {
        // TODO: 在此扩展你的“修改时触发”的动作
      }
    }));

    // （可选）启动后自动在主编辑区打开仪表盘
    // 如果不希望自动打开，注释掉这段即可
    // this.app.workspace.onLayoutReady(async () => {
    //   const leaf = this.getLeaf(true);
    //   await leaf.setViewState({ type: VIEW_TYPE_ORCHESTRATE, active: true });
    //   this.app.workspace.revealLeaf(leaf);
    // });
  }

  onunload() {
    // 插件卸载时的清理（目前无需特殊处理）
  }

  /** 规则匹配：按触发类型 + 可选正则路径模式 */
  private matches(kind: Rule["trigger"]["kind"], path: string) {
    return this.rules.some(r =>
      r.enabled &&
      r.trigger.kind === kind &&
      (!r.trigger.pattern || new RegExp(r.trigger.pattern).test(path))
    );
  }

  /** 示例动作：inbox/ 下新建笔记时，自动加一级标题和一些 Frontmatter（可自行扩展） */
  private async exampleAction(file: TFile) {
    const inInbox = file.path.replace(/\\/g, "/").startsWith(this.settings.inboxFolder + "/");
    if (!inInbox) return;

    const content = await this.app.vault.read(file);
    if (!content.startsWith("# ")) {
      await this.app.vault.modify(file, `# Quick Note\n\n${content}`);
      new Notice(`Orchestrate: prepended header to ${file.path}`);
    }
  }

  /** “运行全部规则”占位（今后可串上真正的引擎执行流程） */
  private async runAll() {
    new Notice("Orchestrate: run all (demo)");
    // TODO: 在此执行当前 rules 的实际动作
  }

  /**
   * 获取主编辑区的 leaf：
   * - 默认复用已存在的 Orchestrate 视图
   * - newLeaf = true 时新开主区标签
   */
  private getLeaf(newLeaf = false): WorkspaceLeaf {
    // 1) 已有同类视图：直接复用并聚焦
    const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE_ORCHESTRATE);
    if (!newLeaf && existing.length) return existing[0];

    // 2) 主区新开一个标签（不是右侧/左侧栏）
    return this.app.workspace.getLeaf(true);
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}
