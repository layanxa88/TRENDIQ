import React, { createContext, useContext, useState, useEffect } from 'react'

interface LanguageContextType {
  language: 'en' | 'ar'
  setLanguage: (lang: 'en' | 'ar') => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

const translations: Record<'en' | 'ar', Record<string, string>> = {
  en: {
    // Navigation
    dashboard: 'Dashboard',
    createMeeting: 'Create Meeting',
    history: 'History',
    settings: 'Settings',
    logout: 'Logout',
    
    // Meeting
    meetingTitle: 'Meeting Title',
    description: 'Description',
    category: 'Category',
    date: 'Date',
    selectCategory: 'Select Category',
    time: 'Time',
    attendees: 'Attendees',
    save: 'Save',
    cancel: 'Cancel',
    create: 'Create',
    createMeetingBtn: 'Create Meeting',
    addAttendee: 'Add Attendee',
    typeAttendeeName: 'Type attendee name...',
    previousMeetingTasks: 'Previous Meeting Tasks',
    noPreviousTasks: 'No previous meeting tasks available',
    back: 'Back',
    setupMeeting: 'Setup Meeting',
    setupMeetingDesc: 'Configure your session and unlock AI-powered insights.',
    typeCategoryName: 'Type your category name...',
    selectCategoryPlaceholder: 'Select category...',
    add: 'Add',
    whatMeetingAbout: 'What is this meeting about?',
    loadingTasks: 'Loading tasks...',
    meetingRequired: 'Meeting title is required',
    categoryRequired: 'Meeting category is required',
    dailyStandup: 'Daily Standup',
    ceoMeeting: 'CEO Meeting',
    crossDepartment: 'Cross Department',
    sprintPlanning: 'Sprint Planning',
    oneOnOneMeeting: '1:1 Meeting',
    clientMeeting: 'Client Meeting',
    addCustomCategory: 'Add Custom Category',
    aiSmartFeatures: 'AI Smart Features',
    enableSmartTranscriptionTaskExtraction: 'Enable smart transcription and task extraction',
    welcomeBack: 'Welcome back',
    whatsHappeningToday: "Here's what's happening today.",
    uploadMeetingRecording: 'Upload Meeting Recording',
    uploadDescription: 'Upload a recording or paste a recording link from a completed meeting.',
    supportedFormats: 'Supported formats: MP3, WAV, MP4, MOV, M4A, OGG, WebM.',
    selectFiles: 'Select Files',
    or: 'or',
    record: 'Record',
    googleMeetJoinRecord: 'Google Meet Join & Record',
    enterGoogleMeetLink: 'Enter Google Meet Link',
    joinRecordBtn: 'Join & Record',
    stopRecording: 'Stop Recording',
    analyzing: 'Analyzing...',
    pleaseSelectFile: 'Please select a recording file or paste a recording link.',
    failedToStartRecording: 'Failed to start recording. Please allow screen recording permissions.',
    recordingSaved: 'Recording saved! Click "Analyze Meeting" to process.',
    recordingStarted: 'Recording started! Join the meeting in the new tab.',
    newMeeting: 'New Meeting',
    recentMeetings: 'Recent Meetings',
    noMeetings: 'No meetings yet. Create your first meeting!',
    analyze: 'Analyze',
    
    // Tasks
    tasks: 'Tasks',
    summary: 'Summary',
    transcript: 'Transcript',
    noTasks: 'No tasks yet. Select text from the transcript to create tasks.',
    newTasks: 'New Tasks',
    meetingTasks: 'Meeting Tasks',
    currentMeeting: 'Current Meeting',
    previousMeetings: 'Previous Meetings',
    viewMeeting: 'View Meeting',
    selectText: 'Select text from transcript to add tasks',
    include: 'Include',
    remove: 'Remove',
    assignTo: 'Assign to',
    due: 'Due',
    saveTasks: 'Save Tasks',
    approveSync: 'Approve & Sync to Asana',
    existingTasks: 'Existing meeting tasks',
    selectedTasks: 'New tasks to save',
    
    // Time
    start: 'Start',
    end: 'End',
    startTime: 'Start Time',
    endTime: 'End Time',
    selectDate: 'Select Date',
    
    // AI
    aiEnabled: 'AI Enabled',
    optional: 'optional',
    aiGeneratedSummary: 'AI-Generated Summary',
    editableContent: 'Editable Content',
    
    // Settings
    general: 'General',
    aiIntegration: 'AI Integration',
    security: 'Security',
    profile: 'Profile',
    email: 'Email',
    fullName: 'Full Name',
    changePhoto: 'Change Photo',
    integrations: 'Integrations',
    asana: 'Asana',
    googleCalendar: 'Google Calendar',
    voiceMapping: 'Voice Mapping',
    addMapping: 'Add Voice Mapping',
    manageSubscription: 'Manage Subscription',
    
    // Dashboard
    joinRecord: 'Join & Record',
    analyzeMeeting: 'Analyze Meeting',
    uploadRecording: 'Upload Recording',
    pasteLink: 'Paste Recording Link',
    
    // Common
    edit: 'Edit',
    delete: 'Delete',
    loading: 'Loading...',
    search: 'Search',
    filter: 'Filter',
    all: 'All',
    active: 'Active',
    completed: 'Completed',
    inProgress: 'In Progress',
    pending: 'Pending',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    done: 'Done',
    todo: 'To Do',
  },
  ar: {
    // Navigation
    dashboard: 'لوحة التحكم',
    createMeeting: 'إنشاء اجتماع',
    history: 'السجل',
    settings: 'الإعدادات',
    logout: 'تسجيل الخروج',
    
    // Meeting
    meetingTitle: 'عنوان الاجتماع',
    description: 'الوصف',
    category: 'الفئة',
    date: 'التاريخ',
    selectCategory: 'اختر الفئة',
    time: 'الوقت',
    attendees: 'المشاركون',
    save: 'حفظ',
    cancel: 'إلغاء',
    create: 'إنشاء',
    createMeetingBtn: 'إنشاء اجتماع',
    addAttendee: 'إضافة مشارك',
    typeAttendeeName: 'اكتب اسم المشارك...',
    previousMeetingTasks: 'مهام الاجتماعات السابقة',
    noPreviousTasks: 'لا توجد مهام من اجتماعات سابقة',
    back: 'رجوع',
    setupMeeting: 'إعداد الاجتماع',
    setupMeetingDesc: 'قم بتكوين جلستك وافتح رؤى مدعومة بالذكاء الاصطناعي.',
    typeCategoryName: 'اكتب اسم الفئة...',
    selectCategoryPlaceholder: 'اختر الفئة...',
    add: 'إضافة',
    whatMeetingAbout: 'ما هذا الاجتماع عن؟',
    loadingTasks: 'جاري تحميل المهام...',
    meetingRequired: 'عنوان الاجتماع مطلوب',
    categoryRequired: 'فئة الاجتماع مطلوبة',
    dailyStandup: 'الاجتماع اليومي',
    ceoMeeting: 'اجتماع الرئيس التنفيذي',
    crossDepartment: 'اجتماع بين الأقسام',
    sprintPlanning: 'تخطيط السبرينت',
    oneOnOneMeeting: 'اجتماع فردي',
    clientMeeting: 'اجتماع العميل',
    addCustomCategory: 'إضافة فئة مخصصة',
    aiSmartFeatures: 'ميزات الذكاء الاصطناعي الذكية',
    enableSmartTranscriptionTaskExtraction: 'تفعيل النسخ الذكي واستخراج المهام',
    
    // Tasks
    tasks: 'المهام',
    summary: 'الملخص',
    transcript: 'المحضر',
    noTasks: 'لا توجد مهام بعد. حدد نصًا من المحضر لإنشاء مهام.',
    newTasks: 'مهام جديدة',
    meetingTasks: 'مهام الاجتماع',
    currentMeeting: 'الاجتماع الحالي',
    previousMeetings: 'الاجتماعات السابقة',
    viewMeeting: 'عرض الاجتماع',
    selectText: 'حدد نصًا من المحضر لإضافة مهام',
    include: 'تضمين',
    remove: 'إزالة',
    assignTo: 'تعيين إلى',
    due: 'موعد الاستحقاق',
    saveTasks: 'حفظ المهام',
    approveSync: 'موافقة ومزامنة مع أسانا',
    existingTasks: 'مهام الاجتماع الموجودة',
    selectedTasks: 'المهام الجديدة للحفظ',
    
    // Time
    start: 'البدء',
    end: 'النهاية',
    startTime: 'وقت البدء',
    endTime: 'وقت الانتهاء',
    selectDate: 'اختر التاريخ',
    
    // AI
    aiEnabled: 'الذكاء الاصطناعي مفعّل',
    optional: 'اختياري',
    aiGeneratedSummary: 'ملخص مولد بالذكاء الاصطناعي',
    editableContent: 'محتوى قابل للتعديل',
    
    // Settings
    general: 'عام',
    aiIntegration: 'تكامل الذكاء الاصطناعي',
    security: 'الأمان',
    profile: 'الملف الشخصي',
    email: 'البريد الإلكتروني',
    fullName: 'الاسم الكامل',
    changePhoto: 'تغيير الصورة',
    integrations: 'التكاملات',
    asana: 'أسانا',
    googleCalendar: 'تقويم جوجل',
    voiceMapping: 'ربط الأصوات',
    addMapping: 'إضافة ربط صوت',
    manageSubscription: 'إدارة الاشتراك',
    
    // Dashboard
    joinRecord: 'انضمام وتسجيل',
    analyzeMeeting: 'تحليل الاجتماع',
    welcomeBack: 'مرحباً بعودتك',
    whatsHappeningToday: 'إليك ما يحدث اليوم.',
    uploadMeetingRecording: 'رفع تسجيل الاجتماع',
    uploadDescription: 'ارفع تسجيلاً أو الصق رابط تسجيل من اجتماع منتهي.',
    supportedFormats: 'الصيغ المدعومة: MP3, WAV, MP4, MOV, M4A, OGG, WebM.',
    selectFiles: 'اختيار الملفات',
    or: 'أو',
    record: 'تسجيل',
    googleMeetJoinRecord: 'الانضمام والتسجيل من Google Meet',
    enterGoogleMeetLink: 'أدخل رابط Google Meet',
    joinRecordBtn: 'انضمام وتسجيل',
    stopRecording: 'إيقاف التسجيل',
    analyzing: 'جاري التحليل...',
    pleaseSelectFile: 'الرجاء اختيار ملف تسجيل أو لصق رابط تسجيل.',
    failedToStartRecording: 'فشل بدء التسجيل. الرجاء السماح بأذونات تسجيل الشاشة.',
    recordingSaved: 'تم حفظ التسجيل! اضغط "تحليل الاجتماع" للمعالجة.',
    recordingStarted: 'بدأ التسجيل! انضم للاجتماع في التبويب الجديد.',
    newMeeting: 'اجتماع جديد',
    recentMeetings: 'الاجتماعات الحديثة',
    noMeetings: 'لا توجد اجتماعات بعد. أنشئ اجتماعك الأول!',
    analyze: 'تحليل',
    
    // Common
    edit: 'تعديل',
    delete: 'حذف',
    loading: 'جاري التحميل...',
    search: 'بحث',
    filter: 'تصفية',
    all: 'الكل',
    active: 'نشط',
    completed: 'مكتمل',
    inProgress: 'قيد التنفيذ',
    pending: 'معلق',
    high: 'عالي',
    medium: 'متوسط',
    low: 'منخفض',
    done: 'تم',
    todo: 'للقيام به',
  },
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<'en' | 'ar'>(() => {
    return (localStorage.getItem('app_language') as 'en' | 'ar') || 'en'
  })

  useEffect(() => {
    localStorage.setItem('app_language', language)
  }, [language])

  const t = (key: string) => {
    return translations[language][key] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return context
}
