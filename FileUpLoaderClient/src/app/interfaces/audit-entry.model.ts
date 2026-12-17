export interface AuditEntry {
  id: number;
  occurredAt: string;
  actorName: string | null;
  action: string;
  target: string | null;
  fileCount: number;
}
