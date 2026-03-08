# Careo MVP Design

## Overview
Careo helps parents store children's medical records in one place and share them with doctors easily.

## Tech Stack
- Expo SDK 53 (managed workflow) + Expo Router (file-based navigation)
- NativeWind v4 (Tailwind CSS for RN)
- AsyncStorage for local data persistence
- expo-image-picker + expo-document-picker for uploads
- expo-sharing for sharing records
- expo-notifications (local scheduled notifications)
- TypeScript

## Data Model (AsyncStorage)
```ts
Child: { id, name, birthDate, avatarUri? }
Record: { id, childId, title, type: 'lab'|'visit'|'prescription'|'other', date, fileUri, mimeType, notes?, createdAt, updatedAt }
Notification: { id, childId, recordId?, title, body, scheduledAt }
```

## Screens (8 screens)
1. Welcome — value prop + "Get Started"
2. OTP Login — mock phone input + 6-digit code
3. Home — children list + FAB to add child
4. Child Profile — records list for selected child
5. Add/Edit Record — photo/PDF picker + title/type/date/notes fields
6. Record View — preview image/PDF + metadata
7. Share — native share sheet
8. Add Child — bottom sheet modal from Home

## Features
- **Mock OTP auth** — any 6 digits works, stores logged-in flag
- **Child profiles** — name, birthdate, optional avatar
- **Medical records** — upload photo/PDF, categorize, add notes
- **Record editing** — edit title, type, date, notes, replace file
- **Record preview** — inline image view, PDF viewer
- **Share** — native OS share sheet (file + context)
- **Local notifications** — schedule reminders for upcoming appointments/checkups
- **Delete** — swipe-to-delete on records and children

## Visual Design
- Primary: Soft Blue #4A90D9
- Background: #F8FAFE
- Cards: white, rounded-2xl, soft shadow
- Buttons: 56px height, rounded-full primary
- Typography: system font, 3 sizes (14/16/24)
- Spacing: 16/24px rhythm
- Icons: lucide-react-native

## Not in MVP
- No real backend/cloud sync
- No doctor-side app
- No multi-language
