import AsyncStorage from "@react-native-async-storage/async-storage";
import { Child, MedicalRecord, ScheduledNotification } from "@/types";

const KEYS = {
  children: "careo_children",
  records: "careo_records",
  notifications: "careo_notifications",
  loggedIn: "careo_logged_in",
};

async function getList<T>(key: string): Promise<T[]> {
  const raw = await AsyncStorage.getItem(key);
  return raw ? JSON.parse(raw) : [];
}

async function setList<T>(key: string, data: T[]): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(data));
}

// Auth
export async function isLoggedIn(): Promise<boolean> {
  return (await AsyncStorage.getItem(KEYS.loggedIn)) === "true";
}
export async function setLoggedIn(val: boolean): Promise<void> {
  await AsyncStorage.setItem(KEYS.loggedIn, String(val));
}

// Children CRUD
export async function getChildren(): Promise<Child[]> {
  return getList<Child>(KEYS.children);
}
export async function addChild(child: Child): Promise<void> {
  const list = await getChildren();
  list.push(child);
  await setList(KEYS.children, list);
}
export async function deleteChild(id: string): Promise<void> {
  const list = await getChildren();
  await setList(
    KEYS.children,
    list.filter((c) => c.id !== id)
  );
  const records = await getRecords();
  await setList(
    KEYS.records,
    records.filter((r) => r.childId !== id)
  );
}

// Records CRUD
export async function getRecords(
  childId?: string
): Promise<MedicalRecord[]> {
  const list = await getList<MedicalRecord>(KEYS.records);
  return childId ? list.filter((r) => r.childId === childId) : list;
}
export async function getRecord(
  id: string
): Promise<MedicalRecord | undefined> {
  const list = await getList<MedicalRecord>(KEYS.records);
  return list.find((r) => r.id === id);
}
export async function addRecord(record: MedicalRecord): Promise<void> {
  const list = await getList<MedicalRecord>(KEYS.records);
  list.push(record);
  await setList(KEYS.records, list);
}
export async function updateRecord(record: MedicalRecord): Promise<void> {
  const list = await getList<MedicalRecord>(KEYS.records);
  const idx = list.findIndex((r) => r.id === record.id);
  if (idx >= 0) list[idx] = { ...record, updatedAt: new Date().toISOString() };
  await setList(KEYS.records, list);
}
export async function deleteRecord(id: string): Promise<void> {
  const list = await getList<MedicalRecord>(KEYS.records);
  await setList(
    KEYS.records,
    list.filter((r) => r.id !== id)
  );
}

// Notifications CRUD
export async function getNotifications(): Promise<ScheduledNotification[]> {
  return getList<ScheduledNotification>(KEYS.notifications);
}
export async function addNotification(
  n: ScheduledNotification
): Promise<void> {
  const list = await getNotifications();
  list.push(n);
  await setList(KEYS.notifications, list);
}
export async function updateNotification(updated: ScheduledNotification): Promise<void> {
  const list = await getNotifications();
  const idx = list.findIndex((n) => n.id === updated.id);
  if (idx >= 0) list[idx] = updated;
  await setList(KEYS.notifications, list);
}

export async function deleteNotification(id: string): Promise<void> {
  const list = await getNotifications();
  await setList(
    KEYS.notifications,
    list.filter((n) => n.id !== id)
  );
}
