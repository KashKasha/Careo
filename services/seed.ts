import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Child, MedicalRecord, ScheduledNotification } from "@/types";

const SEED_KEY = "careo_seeded_v4";

const dummyChildren: Child[] = [
  {
    id: "child1",
    name: "ლუკა ბერიძე",
    birthDate: "2023-06-15",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "child2",
    name: "ნინო კაპანაძე",
    birthDate: "2025-01-20",
    createdAt: "2026-02-01T00:00:00.000Z",
  },
];

const dummyRecords: MedicalRecord[] = [
  {
    id: "rec1",
    childId: "child1",
    title: "სისხლის საერთო ანალიზი",
    type: "lab",
    date: "2026-03-05",
    fileUri: "",
    mimeType: "application/pdf",
    notes: "ჰემოგლობინის დონე ნორმალურია. ლეიკოციტები ნორმის ფარგლებში.",
    createdAt: "2026-03-05T10:00:00.000Z",
    updatedAt: "2026-03-05T10:00:00.000Z",
  },
  {
    id: "rec2",
    childId: "child1",
    title: "პედიატრთან ვიზიტი",
    type: "visit",
    date: "2026-03-01",
    fileUri: "",
    mimeType: "image/jpeg",
    notes: "განვითარება ნორმალურია. წონა: 14.5კგ, სიმაღლე: 95სმ. შემდეგი ვიზიტი 3 თვეში.",
    createdAt: "2026-03-01T14:00:00.000Z",
    updatedAt: "2026-03-01T14:00:00.000Z",
  },
  {
    id: "rec3",
    childId: "child1",
    title: "ამოქსიცილინი 250მგ",
    type: "prescription",
    date: "2026-02-20",
    fileUri: "",
    mimeType: "image/jpeg",
    notes: "ყურის ინფექციისთვის. 5მლ დღეში ორჯერ, 7 დღის განმავლობაში.",
    createdAt: "2026-02-20T09:00:00.000Z",
    updatedAt: "2026-02-20T09:00:00.000Z",
  },
  {
    id: "rec4",
    childId: "child1",
    title: "ვაქცინაციის ჩანაწერი",
    type: "other",
    date: "2026-02-10",
    fileUri: "",
    mimeType: "application/pdf",
    notes: "MMR ვაქცინა გაკეთდა. გვერდითი ეფექტები არ აღინიშნა.",
    createdAt: "2026-02-10T11:00:00.000Z",
    updatedAt: "2026-02-10T11:00:00.000Z",
  },
  {
    id: "rec5",
    childId: "child1",
    title: "ალერგიის ტესტი",
    type: "lab",
    date: "2026-01-15",
    fileUri: "",
    mimeType: "application/pdf",
    notes: "მტვრის ტკიპისადმი მსუბუქი მგრძნობელობა. საკვები ალერგია არ გამოვლინდა.",
    createdAt: "2026-01-15T10:00:00.000Z",
    updatedAt: "2026-01-15T10:00:00.000Z",
  },
  {
    id: "rec6",
    childId: "child1",
    title: "ყელ-ყურ-ცხვირის ექიმთან ვიზიტი",
    type: "visit",
    date: "2026-02-18",
    fileUri: "",
    mimeType: "image/jpeg",
    createdAt: "2026-02-18T15:00:00.000Z",
    updatedAt: "2026-02-18T15:00:00.000Z",
  },
  {
    id: "rec7",
    childId: "child2",
    title: "ახალშობილის სკრინინგი",
    type: "lab",
    date: "2025-01-25",
    fileUri: "",
    mimeType: "application/pdf",
    notes: "ყველა შედეგი ნორმალურია.",
    createdAt: "2025-01-25T08:00:00.000Z",
    updatedAt: "2025-01-25T08:00:00.000Z",
  },
  {
    id: "rec8",
    childId: "child2",
    title: "1 თვის შემოწმება",
    type: "visit",
    date: "2025-02-20",
    fileUri: "",
    mimeType: "image/jpeg",
    notes: "ჯანმრთელი განვითარება. წონის მატება ნორმალურია.",
    createdAt: "2025-02-20T10:00:00.000Z",
    updatedAt: "2025-02-20T10:00:00.000Z",
  },
  {
    id: "rec9",
    childId: "child2",
    title: "ვიტამინი D წვეთები",
    type: "prescription",
    date: "2025-02-20",
    fileUri: "",
    mimeType: "image/jpeg",
    notes: "400 IU ყოველდღიურად. გაგრძელება 1 წლამდე.",
    createdAt: "2025-02-20T10:30:00.000Z",
    updatedAt: "2025-02-20T10:30:00.000Z",
  },
];

const dummyNotifications: ScheduledNotification[] = [
  {
    id: "notif1",
    childId: "child1",
    title: "პედიატრთან ვიზიტი",
    body: "ლუკას 3-თვიანი შემოწმება დოქტ. ციკლაურთან",
    scheduledAt: "2026-06-15T10:00:00.000Z",
  },
  {
    id: "notif2",
    childId: "child1",
    title: "ალერგიის ტესტის შედეგები",
    body: "ლაბორატორიიდან მტვრის ალერგიის შედეგების გატანა",
    scheduledAt: "2026-04-20T14:00:00.000Z",
  },
  {
    id: "notif3",
    childId: "child2",
    title: "ვაქცინაცია - 6 თვე",
    body: "ნინოს დაგეგმილი DPT და პოლიო ვაქცინები",
    scheduledAt: "2026-07-20T09:00:00.000Z",
  },
];

export async function seedDummyData(): Promise<void> {
  const seeded = await AsyncStorage.getItem(SEED_KEY);
  if (seeded) return;

  await AsyncStorage.setItem("careo_children", JSON.stringify(dummyChildren));
  await AsyncStorage.setItem("careo_records", JSON.stringify(dummyRecords));
  await AsyncStorage.setItem("careo_notifications", JSON.stringify(dummyNotifications));
  await AsyncStorage.setItem("careo_logged_in", "true");
  await AsyncStorage.setItem(SEED_KEY, "true");
}

export async function clearSeed(): Promise<void> {
  await AsyncStorage.removeItem(SEED_KEY);
}
