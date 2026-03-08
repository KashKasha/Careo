# Careo MVP Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a React Native app where parents store children's medical records locally and share them with doctors.

**Architecture:** Expo managed workflow with file-based routing (expo-router). All data in AsyncStorage with a simple service layer. NativeWind for Tailwind-based styling. Local notifications via expo-notifications.

**Tech Stack:** Expo SDK 55, Expo Router, NativeWind v4, AsyncStorage, expo-image-picker, expo-document-picker, expo-sharing, expo-notifications, lucide-react-native, TypeScript

---

### Task 1: Project Scaffolding

**Files:**
- Create: entire Expo project at `/Users/aka/Careo`

**Step 1: Create Expo project with tabs template**

```bash
cd /Users/aka && rm -rf Careo/.git Careo/docs
npx create-expo-app@latest Careo --template tabs
cd Careo
```

**Step 2: Restore docs from design phase**

```bash
mkdir -p docs/plans
# Copy back the design doc
```

**Step 3: Install core dependencies**

```bash
npx expo install nativewind tailwindcss@^3.4 @react-native-async-storage/async-storage expo-image-picker expo-document-picker expo-sharing expo-notifications expo-file-system lucide-react-native react-native-svg
npm install --save-dev prettier
```

**Step 4: Configure NativeWind**

Create `tailwind.config.js`:
```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#4A90D9",
        "primary-light": "#E8F1FB",
        "primary-dark": "#3A72AD",
        background: "#F8FAFE",
        card: "#FFFFFF",
      },
    },
  },
  plugins: [],
};
```

Add `nativewind/babel` to `babel.config.js`. Create `global.css` with Tailwind directives. Update `metro.config.js` for NativeWind.

**Step 5: Set up project structure**

```
app/
  _layout.tsx          # Root layout with auth guard
  index.tsx            # Welcome screen
  login.tsx            # OTP login
  (tabs)/
    _layout.tsx        # Tab navigator
    index.tsx          # Home (children list)
    notifications.tsx  # Notifications screen
  child/
    [id].tsx           # Child profile (records list)
  record/
    add.tsx            # Add record
    edit/[id].tsx      # Edit record
    [id].tsx           # Record view
    share/[id].tsx     # Share record
  add-child.tsx        # Add child (modal)

components/
  ChildCard.tsx
  RecordCard.tsx
  OTPInput.tsx
  EmptyState.tsx
  Button.tsx
  Header.tsx

services/
  storage.ts           # AsyncStorage CRUD
  notifications.ts     # Local notification scheduling

types/
  index.ts             # TypeScript types

constants/
  theme.ts             # Colors, spacing
```

**Step 6: Commit**

```bash
git add -A
git commit -m "feat: scaffold Expo project with NativeWind and dependencies"
```

---

### Task 2: Types and Theme Constants

**Files:**
- Create: `types/index.ts`
- Create: `constants/theme.ts`

**Step 1: Define TypeScript types**

```ts
// types/index.ts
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
```

**Step 2: Define theme constants**

```ts
// constants/theme.ts
export const colors = {
  primary: "#4A90D9",
  primaryLight: "#E8F1FB",
  primaryDark: "#3A72AD",
  background: "#F8FAFE",
  card: "#FFFFFF",
  text: "#1A1A2E",
  textSecondary: "#6B7280",
  border: "#E5E7EB",
  danger: "#EF4444",
  success: "#10B981",
};
```

**Step 3: Commit**

```bash
git add types/ constants/
git commit -m "feat: add TypeScript types and theme constants"
```

---

### Task 3: Storage Service

**Files:**
- Create: `services/storage.ts`

**Step 1: Implement AsyncStorage CRUD**

```ts
// services/storage.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Child, MedicalRecord, ScheduledNotification } from "@/types";

const KEYS = {
  children: "careo_children",
  records: "careo_records",
  notifications: "careo_notifications",
  loggedIn: "careo_logged_in",
};

// Generic helpers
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

// Children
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
  await setList(KEYS.children, list.filter((c) => c.id !== id));
  // Also delete child's records
  const records = await getRecords();
  await setList(KEYS.records, records.filter((r) => r.childId !== id));
}

// Records
export async function getRecords(childId?: string): Promise<MedicalRecord[]> {
  const list = await getList<MedicalRecord>(KEYS.records);
  return childId ? list.filter((r) => r.childId === childId) : list;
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
  await setList(KEYS.records, list.filter((r) => r.id !== id));
}
export async function getRecord(id: string): Promise<MedicalRecord | undefined> {
  const list = await getList<MedicalRecord>(KEYS.records);
  return list.find((r) => r.id === id);
}

// Notifications
export async function getNotifications(): Promise<ScheduledNotification[]> {
  return getList<ScheduledNotification>(KEYS.notifications);
}
export async function addNotification(n: ScheduledNotification): Promise<void> {
  const list = await getNotifications();
  list.push(n);
  await setList(KEYS.notifications, list);
}
export async function deleteNotification(id: string): Promise<void> {
  const list = await getNotifications();
  await setList(KEYS.notifications, list.filter((n) => n.id !== id));
}
```

**Step 2: Commit**

```bash
git add services/
git commit -m "feat: add AsyncStorage CRUD service layer"
```

---

### Task 4: Notification Service

**Files:**
- Create: `services/notifications.ts`

**Step 1: Implement local notification scheduling**

```ts
// services/notifications.ts
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestPermissions(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

export async function scheduleNotification(
  title: string,
  body: string,
  date: Date
): Promise<string> {
  const id = await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
  });
  return id;
}

export async function cancelNotification(id: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(id);
}

export async function cancelAll(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
```

**Step 2: Commit**

```bash
git add services/notifications.ts
git commit -m "feat: add local notification service"
```

---

### Task 5: Shared UI Components

**Files:**
- Create: `components/Button.tsx`
- Create: `components/Header.tsx`
- Create: `components/EmptyState.tsx`
- Create: `components/ChildCard.tsx`
- Create: `components/RecordCard.tsx`
- Create: `components/OTPInput.tsx`

**Step 1: Build Button component**

Large (56px), rounded-full primary button with loading state. Variants: primary, outline, danger.

**Step 2: Build Header component**

Back button + title + optional right action. Uses safe area insets.

**Step 3: Build EmptyState component**

Centered icon + title + subtitle + optional CTA button. Used on empty children list and empty records.

**Step 4: Build ChildCard component**

Avatar circle (initials fallback) + name + birth date + record count + chevron. Swipe-to-delete with Danger action.

**Step 5: Build RecordCard component**

Type icon + title + date + file type badge. Swipe-to-delete.

**Step 6: Build OTPInput component**

6 individual digit boxes, auto-advance focus, paste support.

**Step 7: Commit**

```bash
git add components/
git commit -m "feat: add shared UI components"
```

---

### Task 6: Welcome Screen

**Files:**
- Create: `app/index.tsx`

**Step 1: Build welcome screen**

- App name "Careo" with tagline
- Simple illustration area (icon-based, no external assets)
- "Get Started" primary button → navigates to /login
- Check if already logged in → redirect to /(tabs)

**Step 2: Commit**

```bash
git add app/index.tsx
git commit -m "feat: add welcome screen"
```

---

### Task 7: OTP Login Screen

**Files:**
- Create: `app/login.tsx`

**Step 1: Build mock OTP login**

- Phone number input with country code (+995 Georgia default)
- "Send Code" button → shows OTP input
- Any 6 digits accepted → setLoggedIn(true) → router.replace("/(tabs)")
- Clean, centered layout with soft blue accents

**Step 2: Commit**

```bash
git add app/login.tsx
git commit -m "feat: add mock OTP login screen"
```

---

### Task 8: Root Layout with Auth Guard

**Files:**
- Modify: `app/_layout.tsx`

**Step 1: Set up root layout**

- Wrap with NativeWind provider
- Check auth state on mount
- If not logged in → redirect to welcome
- If logged in → show tabs
- Stack navigator for modal screens (add-child)

**Step 2: Commit**

```bash
git add app/_layout.tsx
git commit -m "feat: add root layout with auth guard"
```

---

### Task 9: Home Screen (Children List)

**Files:**
- Create: `app/(tabs)/index.tsx`
- Modify: `app/(tabs)/_layout.tsx`

**Step 1: Build home screen**

- FlatList of ChildCard components
- FAB (floating action button) → open add-child modal
- Empty state when no children
- Pull-to-refresh
- Tap child → navigate to /child/[id]

**Step 2: Set up tab layout**

- Two tabs: Home (house icon) and Notifications (bell icon)
- Soft blue active tab color
- Clean minimal tab bar

**Step 3: Commit**

```bash
git add app/(tabs)/
git commit -m "feat: add home screen with children list and tab layout"
```

---

### Task 10: Add Child Modal

**Files:**
- Create: `app/add-child.tsx`

**Step 1: Build add child form**

- Name input (required)
- Birth date picker
- Optional avatar from camera/gallery
- "Add Child" button → save to storage → dismiss modal
- Presented as modal (presentation: "modal" in Stack)

**Step 2: Commit**

```bash
git add app/add-child.tsx
git commit -m "feat: add child creation modal"
```

---

### Task 11: Child Profile Screen (Records List)

**Files:**
- Create: `app/child/[id].tsx`

**Step 1: Build child profile**

- Header with child name + avatar + age
- Filter pills: All / Lab / Visit / Prescription / Other
- FlatList of RecordCard components sorted by date
- FAB → navigate to /record/add?childId=[id]
- Empty state for no records
- Swipe-to-delete on records

**Step 2: Commit**

```bash
git add app/child/
git commit -m "feat: add child profile with records list"
```

---

### Task 12: Add Record Screen

**Files:**
- Create: `app/record/add.tsx`

**Step 1: Build add record form**

- Title input
- Type selector (4 options as pill buttons)
- Date picker
- File picker button (camera / gallery / document)
- File preview thumbnail after selection
- Notes textarea (optional)
- "Save Record" button → copy file to app dir → save to storage → go back

**Step 2: Commit**

```bash
git add app/record/add.tsx
git commit -m "feat: add record creation screen"
```

---

### Task 13: Edit Record Screen

**Files:**
- Create: `app/record/edit/[id].tsx`

**Step 1: Build edit record form**

- Same layout as add record, pre-populated with existing data
- Can change title, type, date, notes
- Can replace file (shows current file preview)
- "Save Changes" button → updateRecord() → go back
- "Delete Record" button at bottom (danger style, with confirmation alert)

**Step 2: Commit**

```bash
git add app/record/edit/
git commit -m "feat: add record editing screen"
```

---

### Task 14: Record View Screen

**Files:**
- Create: `app/record/[id].tsx`

**Step 1: Build record view**

- Header with record title + type badge + date
- Full-width image preview (if image) or PDF indicator
- Notes section
- Bottom bar: "Edit" button + "Share" button
- Edit → navigate to /record/edit/[id]
- Share → navigate to /record/share/[id]

**Step 2: Commit**

```bash
git add app/record/[id].tsx
git commit -m "feat: add record view screen"
```

---

### Task 15: Share Screen

**Files:**
- Create: `app/record/share/[id].tsx`

**Step 1: Build share flow**

- Preview card showing: child name + record title + date + type
- "Share" button → expo-sharing native share sheet
- Shares the file with a message: "Careo: {childName} - {recordTitle} ({date})"

**Step 2: Commit**

```bash
git add app/record/share/
git commit -m "feat: add record sharing screen"
```

---

### Task 16: Notifications Screen

**Files:**
- Create: `app/(tabs)/notifications.tsx`

**Step 1: Build notifications screen**

- "Schedule Reminder" button at top
- Modal/form: title, body, date/time picker, optional child selector
- List of scheduled notifications with date and description
- Swipe-to-delete to cancel notifications
- Empty state when none scheduled

**Step 2: Commit**

```bash
git add app/(tabs)/notifications.tsx
git commit -m "feat: add notifications screen with scheduling"
```

---

### Task 17: Create GitHub Repository

**Step 1: Create remote repo and push**

```bash
cd /Users/aka/Careo
gh repo create Careo --public --source=. --push --description "Careo - Your child's medical records in one place"
```

**Step 2: Verify**

```bash
gh repo view --web
```

---

### Task 18: Open iOS Simulator Preview

**Step 1: Start Expo dev server and open iOS simulator**

```bash
cd /Users/aka/Careo
npx expo start --ios
```

This will boot the iPhone simulator and load the app.

---
