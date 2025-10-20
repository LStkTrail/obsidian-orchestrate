import { App, PluginSettingTab, Setting } from "obsidian";

export interface OrchestrateSettings {
  inboxFolder: string;
  enableExample: boolean;
}

export const DEFAULT_SETTINGS: OrchestrateSettings = {
  inboxFolder: "inbox",
  enableExample: true
};

export class OrchestrateSettingTab extends PluginSettingTab {
  plugin: any;
  constructor(app: App, plugin: any) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName("Inbox folder")
      .setDesc("Folder path watched by default rules.")
      .addText(t => t
        .setValue(this.plugin.settings.inboxFolder)
        .onChange(async v => {
          this.plugin.settings.inboxFolder = v.trim() || "inbox";
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName("Enable example rule")
      .addToggle(t => t
        .setValue(this.plugin.settings.enableExample)
        .onChange(async v => {
          this.plugin.settings.enableExample = v;
          await this.plugin.saveSettings();
        }));
  }
}
