export type TriggerKind = "onFileCreate" | "onFileModify" | "scheduled";

export interface Rule {
  id: string;
  name: string;
  enabled: boolean;
  trigger: { kind: TriggerKind; pattern?: string; cron?: string };
}
