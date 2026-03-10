import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type Language = "en" | "ka";

interface LangConfig {
  code: Language;
  name: string;
  nativeName: string;
  flag: string;
}

export const languages: LangConfig[] = [
  { code: "en", name: "English", nativeName: "English", flag: "🇬🇧" },
  { code: "ka", name: "Georgian", nativeName: "ქართული", flag: "🇬🇪" },
];

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Profile
    "profile.account": "Account",
    "profile.title": "Profile",
    "profile.parent": "Careo Parent",
    "profile.children": "Children",
    "profile.records": "Records",
    "profile.reminders": "Reminders",
    "profile.general": "General",
    "profile.privacy": "Privacy & Security",
    "profile.privacySub": "Your data stays on this device",
    "profile.dataProtection": "Data Protection",
    "profile.dataProtectionSub": "Local storage only, no cloud",
    "profile.about": "About Careo",
    "profile.aboutSub": "Version 1.0.0",
    "profile.help": "Help & Support",
    "profile.helpSub": "FAQ and contact",
    "profile.language": "Language",
    "profile.languageSub": "Choose your language",
    "profile.accountSection": "Account",
    "profile.clearData": "Clear All Data",
    "profile.clearDataSub": "Remove all children and records",
    "profile.logout": "Log Out",
    "profile.logoutSub": "Sign out of your account",
    "profile.footer": "Made with care for parents",
    // Home
    "home.goodMorning": "Good Morning",
    "home.goodAfternoon": "Good Afternoon",
    "home.goodEvening": "Good Evening",
    "home.myChildren": "My Children",
    "home.recentActivity": "Recent Activity",
    "home.records": "records",
    "home.welcome": "Welcome to Careo",
    "home.welcomeSub": "Add your first child to start organizing\ntheir medical records",
    "home.addChild": "Add Your Child",
    "home.deleteChildTitle": "Delete Child",
    "home.deleteChildMsg": "Are you sure you want to delete {name} and all their records?",
    "home.addRecord": "Add Record",
    "home.setReminder": "Reminder",
    "home.add": "Add",
    "home.childrenStat": "Children",
    "home.recordsStat": "Records",
    "home.remindersStat": "Reminders",
    "home.deleteReminderTitle": "Delete Reminder",
    "home.deleteReminderMsg": "Remove \"{title}\"?",
    // Reminders
    "reminders.title": "Reminders",
    "reminders.upcoming": "Upcoming",
    "reminders.scheduled": "scheduled",
    "reminders.new": "New Reminder",
    "reminders.edit": "Edit Reminder",
    "reminders.schedule": "Schedule",
    "reminders.save": "Save Changes",
    "reminders.empty": "No reminders yet",
    "reminders.emptySub": "Schedule a reminder for upcoming\nappointments or checkups",
    "reminders.formTitle": "Title",
    "reminders.formDescription": "Description",
    "reminders.formDateTime": "Date & Time",
    "reminders.formChild": "Child",
    "reminders.selectChild": "Select child (optional)",
    "reminders.none": "None",
    "reminders.titlePlaceholder": "e.g. Doctor appointment",
    "reminders.descPlaceholder": "Optional note",
    "reminders.missingTitle": "Missing Title",
    "reminders.missingTitleMsg": "Please enter a reminder title.",
    "reminders.missingDate": "Missing Date",
    "reminders.missingDateMsg": "Please enter a date and time.",
    "reminders.invalidDate": "Invalid Date",
    "reminders.invalidDateFormat": "Please use format: YYYY-MM-DD HH:MM",
    "reminders.invalidDateFuture": "Please choose a future date and time.",
    "reminders.permRequired": "Permissions Required",
    "reminders.permMsg": "Please enable notifications in settings.",
    "reminders.error": "Error",
    "reminders.errorMsg": "Failed to schedule notification.",
    "reminders.deleteTitle": "Delete Reminder",
    "reminders.deleteMsg": "Remove \"{title}\"?",
    // Tabs
    "tab.home": "Home",
    "tab.records": "Records",
    "tab.reminders": "Reminders",
    "tab.profile": "Profile",
    // Alerts
    "alert.delete": "Delete",
    "alert.cancel": "Cancel",
    "alert.error": "Error",
    "alert.logoutTitle": "Log Out",
    "alert.logoutMsg": "Are you sure you want to log out?",
    "alert.clearTitle": "Clear All Data",
    "alert.clearMsg": "This will delete all children, records, and reminders. This cannot be undone.",
    "alert.clearConfirm": "Clear Everything",
    // Welcome / Onboarding
    "welcome.tagline": "Your child's medical records in one place",
    "welcome.feature1": "Upload and organize medical records",
    "welcome.feature2": "Share securely with doctors",
    "welcome.feature3": "Never miss an appointment",
    "welcome.getStarted": "Get Started",
    // Login
    "login.title": "Log In",
    "login.enterPhone": "Enter your phone number",
    "login.sendCodeMsg": "We'll send you a verification code",
    "login.sendCode": "Send Code",
    "login.enterOtp": "Enter verification code",
    "login.sentTo": "Sent to +995 {phone}",
    "login.verify": "Verify",
    // Add Child
    "addChild.title": "Add Child",
    "addChild.addPhoto": "Add photo",
    "addChild.name": "Name *",
    "addChild.namePlaceholder": "Enter child's name",
    "addChild.birthDate": "Birth Date",
    "addChild.nameRequired": "Name required",
    "addChild.nameRequiredMsg": "Please enter your child's name.",
    "addChild.saveError": "Failed to save. Please try again.",
    // Child Profile
    "child.newborn": "Newborn",
    "child.months": "{count} months",
    "child.yearOld": "{count} year old",
    "child.yearsOld": "{count} years old",
    "child.records": "Records",
    "child.labTests": "Lab Tests",
    "child.visits": "Visits",
    "child.noRecords": "No records yet",
    "child.noFilterRecords": "No {filter} records yet",
    "child.addRecordHint": "Tap + to add a medical record",
    "child.deleteRecordTitle": "Delete Record",
    "child.deleteRecordMsg": "Are you sure you want to delete \"{title}\"?",
    // Record types
    "type.all": "All",
    "type.lab": "Lab",
    "type.visit": "Visit",
    "type.prescription": "Prescription",
    "type.rx": "Rx",
    "type.other": "Other",
    // Add / Edit Record
    "record.addTitle": "Add Record",
    "record.editTitle": "Edit Record",
    "record.title": "Title *",
    "record.titlePlaceholder": "Record title",
    "record.type": "Type",
    "record.date": "Date",
    "record.file": "File *",
    "record.fileLabel": "File",
    "record.notes": "Notes",
    "record.notesPlaceholder": "Optional notes...",
    "record.saveRecord": "Save Record",
    "record.saveChanges": "Save Changes",
    "record.deleteRecord": "Delete Record",
    "record.tapToReplace": "Tap to replace",
    "record.tapToAttach": "Tap to attach a file",
    "record.replaceFile": "Replace File",
    "record.pdfDocument": "PDF Document",
    "record.child": "Child",
    "record.for": "For: {name}",
    "record.edit": "Edit",
    "record.share": "Share",
    "record.shareTitle": "Share Record",
    "record.titleRequired": "Title required",
    "record.titleRequiredMsg": "Please enter a title for this record.",
    "record.fileRequired": "File required",
    "record.fileRequiredMsg": "Please attach a file to this record.",
    "record.noChild": "No child selected.",
    "record.saveError": "Failed to save record. Please try again.",
    "record.editSaveError": "Failed to save changes. Please try again.",
    "record.deleteMsg": "Are you sure you want to delete \"{title}\"?",
    // File picker
    "file.addFile": "Add File",
    "file.replaceFile": "Replace File",
    "file.chooseSource": "Choose a source",
    "file.takePhoto": "Take Photo",
    "file.chooseGallery": "Choose from Gallery",
    "file.chooseDocument": "Choose Document",
    "file.permRequired": "Permission required",
    "file.permMsg": "Camera access is needed.",
    // Share
    "share.unavailableTitle": "Sharing Unavailable",
    "share.unavailableMsg": "Sharing is not available on this device.",
    // Slider
    "slider.slide1Title": "Secure & Private",
    "slider.slide1Sub": "All your children's medical data stays safely on your device. No cloud uploads, no tracking — complete privacy.",
    "slider.slide1Badge": "Privacy First",
    "slider.slide2Title": "Track Everything",
    "slider.slide2Sub": "Lab results, doctor visits, prescriptions — organize all medical records in one beautiful, easy-to-use place.",
    "slider.slide2Badge": "All-in-One",
    "slider.slide3Title": "Never Miss a Date",
    "slider.slide3Sub": "Set smart reminders for upcoming appointments, vaccinations, and checkups. We'll notify you right on time.",
    "slider.slide3Badge": "Smart Alerts",
    // Time helpers
    "time.past": "Past",
    "time.today": "Today",
    "time.yesterday": "Yesterday",
    "time.daysAgo": "{count}d ago",
    "time.weeksAgo": "{count}w ago",
    "time.lastRecord": "Last record {time}",
    "time.total": "{count} total",
    "time.born": "Born {date}",
    // Child card relative time (compact)
    "time.inHours": "in {count}h",
    "time.inDays": "in {count}d",
    "time.inWeeks": "in {count}w",
    "time.inMonths": "in {count}mo",
    // Record card
    "recordCard.labTest": "Lab Test",
    "recordCard.visit": "Visit",
    "recordCard.prescription": "Prescription",
    "recordCard.other": "Other",
    "recordCard.daysAgo": "{count} days ago",
    "recordCard.weeksAgo": "{count} weeks ago",
  },
  ka: {
    // Profile
    "profile.account": "ანგარიში",
    "profile.title": "პროფილი",
    "profile.parent": "Careo მშობელი",
    "profile.children": "ბავშვები",
    "profile.records": "ჩანაწერები",
    "profile.reminders": "შეხსენებები",
    "profile.general": "ზოგადი",
    "profile.privacy": "კონფიდენციალურობა",
    "profile.privacySub": "თქვენი მონაცემები რჩება მოწყობილობაზე",
    "profile.dataProtection": "მონაცემთა დაცვა",
    "profile.dataProtectionSub": "მხოლოდ ლოკალური შენახვა",
    "profile.about": "Careo-ს შესახებ",
    "profile.aboutSub": "ვერსია 1.0.0",
    "profile.help": "დახმარება",
    "profile.helpSub": "FAQ და კონტაქტი",
    "profile.language": "ენა",
    "profile.languageSub": "აირჩიეთ ენა",
    "profile.accountSection": "ანგარიში",
    "profile.clearData": "ყველა მონაცემის წაშლა",
    "profile.clearDataSub": "წაშალეთ ყველა ბავშვი და ჩანაწერი",
    "profile.logout": "გასვლა",
    "profile.logoutSub": "გამოდით თქვენი ანგარიშიდან",
    "profile.footer": "შექმნილია მშობლებისთვის სიყვარულით",
    // Home
    "home.goodMorning": "დილა მშვიდობისა",
    "home.goodAfternoon": "შუადღე მშვიდობისა",
    "home.goodEvening": "საღამო მშვიდობისა",
    "home.myChildren": "ჩემი ბავშვები",
    "home.recentActivity": "ბოლო აქტივობა",
    "home.records": "ჩანაწერი",
    "home.welcome": "კეთილი იყოს თქვენი მობრძანება",
    "home.welcomeSub": "დაამატეთ თქვენი პირველი ბავშვი\nსამედიცინო ჩანაწერების ორგანიზებისთვის",
    "home.addChild": "ბავშვის დამატება",
    "home.deleteChildTitle": "ბავშვის წაშლა",
    "home.deleteChildMsg": "ნამდვილად გსურთ {name}-ს და მისი ჩანაწერების წაშლა?",
    "home.addRecord": "ჩანაწერის დამატება",
    "home.setReminder": "შეხსენება",
    "home.add": "დამატება",
    "home.childrenStat": "ბავშვები",
    "home.recordsStat": "ჩანაწერები",
    "home.remindersStat": "შეხსენებები",
    "home.deleteReminderTitle": "შეხსენების წაშლა",
    "home.deleteReminderMsg": "წაშალოთ \"{title}\"?",
    // Reminders
    "reminders.title": "შეხსენებები",
    "reminders.upcoming": "მომავალი",
    "reminders.scheduled": "დაგეგმილი",
    "reminders.new": "ახალი შეხსენება",
    "reminders.edit": "შეხსენების რედაქტირება",
    "reminders.schedule": "დაგეგმვა",
    "reminders.save": "ცვლილებების შენახვა",
    "reminders.empty": "შეხსენებები არ არის",
    "reminders.emptySub": "დაგეგმეთ შეხსენება მომავალი\nვიზიტებისა და შემოწმებისთვის",
    "reminders.formTitle": "სათაური",
    "reminders.formDescription": "აღწერა",
    "reminders.formDateTime": "თარიღი და დრო",
    "reminders.formChild": "ბავშვი",
    "reminders.selectChild": "აირჩიეთ ბავშვი (არასავალდებულო)",
    "reminders.none": "არცერთი",
    "reminders.titlePlaceholder": "მაგ. ექიმთან ვიზიტი",
    "reminders.descPlaceholder": "არასავალდებულო შენიშვნა",
    "reminders.missingTitle": "სათაური აკლია",
    "reminders.missingTitleMsg": "გთხოვთ შეიყვანოთ შეხსენების სათაური.",
    "reminders.missingDate": "თარიღი აკლია",
    "reminders.missingDateMsg": "გთხოვთ შეიყვანოთ თარიღი და დრო.",
    "reminders.invalidDate": "არასწორი თარიღი",
    "reminders.invalidDateFormat": "გამოიყენეთ ფორმატი: YYYY-MM-DD HH:MM",
    "reminders.invalidDateFuture": "გთხოვთ აირჩიოთ მომავალი თარიღი.",
    "reminders.permRequired": "ნებართვა საჭიროა",
    "reminders.permMsg": "გთხოვთ ჩართოთ შეტყობინებები პარამეტრებში.",
    "reminders.error": "შეცდომა",
    "reminders.errorMsg": "შეტყობინების დაგეგმვა ვერ მოხერხდა.",
    "reminders.deleteTitle": "შეხსენების წაშლა",
    "reminders.deleteMsg": "წაშალოთ \"{title}\"?",
    // Tabs
    "tab.home": "მთავარი",
    "tab.records": "ჩანაწერები",
    "tab.reminders": "შეხსენებები",
    "tab.profile": "პროფილი",
    // Alerts
    "alert.delete": "წაშლა",
    "alert.cancel": "გაუქმება",
    "alert.error": "შეცდომა",
    "alert.logoutTitle": "გასვლა",
    "alert.logoutMsg": "ნამდვილად გსურთ გასვლა?",
    "alert.clearTitle": "ყველა მონაცემის წაშლა",
    "alert.clearMsg": "ეს წაშლის ყველა ბავშვს, ჩანაწერს და შეხსენებას. ეს ვერ გაუქმდება.",
    "alert.clearConfirm": "ყველაფრის წაშლა",
    // Welcome / Onboarding
    "welcome.tagline": "თქვენი ბავშვის სამედიცინო ჩანაწერები ერთ ადგილას",
    "welcome.feature1": "ატვირთეთ და დაალაგეთ სამედიცინო ჩანაწერები",
    "welcome.feature2": "უსაფრთხოდ გაუზიარეთ ექიმებს",
    "welcome.feature3": "არასოდეს გამოტოვოთ ვიზიტი",
    "welcome.getStarted": "დაწყება",
    // Login
    "login.title": "შესვლა",
    "login.enterPhone": "შეიყვანეთ ტელეფონის ნომერი",
    "login.sendCodeMsg": "ჩვენ გამოგიგზავნით დამადასტურებელ კოდს",
    "login.sendCode": "კოდის გაგზავნა",
    "login.enterOtp": "შეიყვანეთ დამადასტურებელი კოდი",
    "login.sentTo": "გაგზავნილია +995 {phone}",
    "login.verify": "დადასტურება",
    // Add Child
    "addChild.title": "ბავშვის დამატება",
    "addChild.addPhoto": "ფოტოს დამატება",
    "addChild.name": "სახელი *",
    "addChild.namePlaceholder": "შეიყვანეთ ბავშვის სახელი",
    "addChild.birthDate": "დაბადების თარიღი",
    "addChild.nameRequired": "სახელი საჭიროა",
    "addChild.nameRequiredMsg": "გთხოვთ შეიყვანოთ ბავშვის სახელი.",
    "addChild.saveError": "შენახვა ვერ მოხერხდა. სცადეთ თავიდან.",
    // Child Profile
    "child.newborn": "ახალშობილი",
    "child.months": "{count} თვე",
    "child.yearOld": "{count} წლის",
    "child.yearsOld": "{count} წლის",
    "child.records": "ჩანაწერები",
    "child.labTests": "ლაბორატორია",
    "child.visits": "ვიზიტები",
    "child.noRecords": "ჩანაწერები ჯერ არ არის",
    "child.noFilterRecords": "{filter} ჩანაწერები ჯერ არ არის",
    "child.addRecordHint": "დააჭირეთ + სამედიცინო ჩანაწერის დასამატებლად",
    "child.deleteRecordTitle": "ჩანაწერის წაშლა",
    "child.deleteRecordMsg": "ნამდვილად გსურთ \"{title}\"-ს წაშლა?",
    // Record types
    "type.all": "ყველა",
    "type.lab": "ლაბ.",
    "type.visit": "ვიზიტი",
    "type.prescription": "რეცეპტი",
    "type.rx": "რეც.",
    "type.other": "სხვა",
    // Add / Edit Record
    "record.addTitle": "ჩანაწერის დამატება",
    "record.editTitle": "ჩანაწერის რედაქტირება",
    "record.title": "სათაური *",
    "record.titlePlaceholder": "ჩანაწერის სათაური",
    "record.type": "ტიპი",
    "record.date": "თარიღი",
    "record.file": "ფაილი *",
    "record.fileLabel": "ფაილი",
    "record.notes": "შენიშვნები",
    "record.notesPlaceholder": "არასავალდებულო შენიშვნები...",
    "record.saveRecord": "ჩანაწერის შენახვა",
    "record.saveChanges": "ცვლილებების შენახვა",
    "record.deleteRecord": "ჩანაწერის წაშლა",
    "record.tapToReplace": "შეცვლა",
    "record.tapToAttach": "ფაილის მიმაგრება",
    "record.replaceFile": "ფაილის შეცვლა",
    "record.pdfDocument": "PDF დოკუმენტი",
    "record.child": "ბავშვი",
    "record.for": "ბავშვი: {name}",
    "record.edit": "რედაქტირება",
    "record.share": "გაზიარება",
    "record.shareTitle": "ჩანაწერის გაზიარება",
    "record.titleRequired": "სათაური საჭიროა",
    "record.titleRequiredMsg": "გთხოვთ შეიყვანოთ ჩანაწერის სათაური.",
    "record.fileRequired": "ფაილი საჭიროა",
    "record.fileRequiredMsg": "გთხოვთ მიამაგროთ ფაილი.",
    "record.noChild": "ბავშვი არ არის არჩეული.",
    "record.saveError": "ჩანაწერის შენახვა ვერ მოხერხდა. სცადეთ თავიდან.",
    "record.editSaveError": "ცვლილებების შენახვა ვერ მოხერხდა. სცადეთ თავიდან.",
    "record.deleteMsg": "ნამდვილად გსურთ \"{title}\"-ს წაშლა?",
    // File picker
    "file.addFile": "ფაილის დამატება",
    "file.replaceFile": "ფაილის შეცვლა",
    "file.chooseSource": "აირჩიეთ წყარო",
    "file.takePhoto": "ფოტოს გადაღება",
    "file.chooseGallery": "გალერეიდან არჩევა",
    "file.chooseDocument": "დოკუმენტის არჩევა",
    "file.permRequired": "ნებართვა საჭიროა",
    "file.permMsg": "კამერაზე წვდომა საჭიროა.",
    // Share
    "share.unavailableTitle": "გაზიარება მიუწვდომელია",
    "share.unavailableMsg": "გაზიარება ამ მოწყობილობაზე მიუწვდომელია.",
    // Slider
    "slider.slide1Title": "უსაფრთხო და კონფიდენციალური",
    "slider.slide1Sub": "თქვენი ბავშვის სამედიცინო მონაცემები უსაფრთხოდ რჩება მოწყობილობაზე. არანაირი ღრუბელი, არანაირი თვალთვალი.",
    "slider.slide1Badge": "კონფიდენციალურობა",
    "slider.slide2Title": "აღრიცხეთ ყველაფერი",
    "slider.slide2Sub": "ანალიზები, ვიზიტები, რეცეპტები — ყველა სამედიცინო ჩანაწერი ერთ მოხერხებულ ადგილას.",
    "slider.slide2Badge": "ყველა ერთში",
    "slider.slide3Title": "არასოდეს გამოტოვოთ თარიღი",
    "slider.slide3Sub": "დააყენეთ შეხსენებები ვიზიტების, ვაქცინაციებისა და შემოწმებისთვის. დროულად შეგახსენებთ.",
    "slider.slide3Badge": "ჭკვიანი შეხსენება",
    // Time helpers
    "time.past": "გასული",
    "time.today": "დღეს",
    "time.yesterday": "გუშინ",
    "time.daysAgo": "{count}დ წინ",
    "time.weeksAgo": "{count}კვ წინ",
    "time.lastRecord": "ბოლო ჩანაწერი {time}",
    "time.total": "{count} სულ",
    "time.born": "დაიბადა {date}",
    // Child card relative time
    "time.inHours": "{count}სთ-ში",
    "time.inDays": "{count}დ-ში",
    "time.inWeeks": "{count}კვ-ში",
    "time.inMonths": "{count}თვ-ში",
    // Record card
    "recordCard.labTest": "ლაბორატორია",
    "recordCard.visit": "ვიზიტი",
    "recordCard.prescription": "რეცეპტი",
    "recordCard.other": "სხვა",
    "recordCard.daysAgo": "{count} დღის წინ",
    "recordCard.weeksAgo": "{count} კვირის წინ",
  },
};

const STORAGE_KEY = "careo_language";

const localeMap: Record<Language, string> = {
  en: "en-US",
  ka: "ka-GE",
};

interface I18nContextType {
  lang: Language;
  locale: string;
  setLang: (lang: Language) => Promise<void>;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextType>({
  lang: "en",
  locale: "en-US",
  setLang: async () => {},
  t: (key) => key,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((v) => {
      if (v === "en" || v === "ka") setLangState(v);
    });
  }, []);

  const setLang = useCallback(async (l: Language) => {
    setLangState(l);
    await AsyncStorage.setItem(STORAGE_KEY, l);
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => {
      let str = translations[lang][key] ?? translations.en[key] ?? key;
      if (params) {
        Object.entries(params).forEach(([k, v]) => {
          str = str.replace(`{${k}}`, String(v));
        });
      }
      return str;
    },
    [lang]
  );

  const locale = localeMap[lang];

  return (
    <I18nContext.Provider value={{ lang, locale, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
