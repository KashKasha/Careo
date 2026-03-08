export interface Child {
  id: string;
  name: string;
  birthDate: string; // ISO date
  avatarUri?: string;
  createdAt: string;
}

export type RecordType = "lab" | "visit" | "prescription" | "other";

export interface MedicalRecord {
  id: string;
  childId: string;
  title: string;
  type: RecordType;
  date: string; // ISO date
  fileUri: string;
  mimeType: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ScheduledNotification {
  id: string;
  childId: string;
  recordId?: string;
  title: string;
  body: string;
  scheduledAt: string; // ISO date
}
