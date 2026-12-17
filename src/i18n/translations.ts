export type AppLanguage = 'es' | 'en' | 'zh';

export const LANGUAGE_LOCALE: Record<AppLanguage, string> = {
  es: 'es-ES',
  en: 'en-US',
  zh: 'zh-CN',
};

export interface TranslationDictionary {
  common: {
    close: string;
    cancel: string;
    confirm: string;
    save: string;
    print: string;
    yes: string;
    no: string;
    none: string;
    general: string;
    particular: string;
    min: string;
    hrs: string;
    toothPiece: string;
    notAssigned: string;
    pendingRecord: string;
    noPhone: string;
    noEmail: string;
    addressPending: string;
  };
  header: {
    navAria: string;
    patientPortalNav: string;
    clinicManagementNav: string;
    light: string;
    dark: string;
    switchToLight: string;
    switchToDark: string;
    voiceDarkActive: string;
    voiceLightActive: string;
    blindMode: string;
    enableBlindMode: string;
    disableBlindMode: string;
    voiceBlindOn: string;
    voiceBlindOff: string;
    patientView: string;
    patientShort: string;
    doctorView: string;
    doctorShort: string;
    voicePatientPortal: string;
    voiceClinicManagement: string;
    voiceSwitchPatient: string;
    voiceSwitchDoctor: string;
    languageGroupLabel: string;
    voiceLangEs: string;
    voiceLangEn: string;
    voiceLangZh: string;
    accountAccessNav: string;
    rolePatient: string;
    roleDoctor: string;
    roleGuest: string;
    logout: string;
    voiceLogout: string;
    logoutGuest: string;
    voiceLogoutGuest: string;
  };
  auth: {
    badge: string;
    headline: string;
    subheadline: string;
    tabRegister: string;
    tabLogin: string;
    registerTitle: string;
    registerSubtitle: string;
    loginTitle: string;
    loginSubtitle: string;
    accountTypeLabel: string;
    rolePatientTitle: string;
    rolePatientDesc: string;
    roleDoctorTitle: string;
    roleDoctorDesc: string;
    fullNameLabel: string;
    fullNamePh: string;
    emailLabel: string;
    emailPh: string;
    passwordLabel: string;
    passwordPh: string;
    confirmPasswordLabel: string;
    confirmPasswordPh: string;
    dniLabel: string;
    dniPh: string;
    phoneLabel: string;
    phonePh: string;
    specialtyLabel: string;
    specialtyPh: string;
    doctorClaimTitle: string;
    doctorClaimDesc: string;
    doctorClaimLabel: string;
    doctorClaimPh: string;
    doctorCodeLabel: string;
    doctorCodePh: string;
    doctorCodeHint: string;
    showPasswordAria: string;
    hidePasswordAria: string;
    submitRegisterBtn: string;
    submittingRegisterBtn: string;
    submitLoginBtn: string;
    submittingLoginBtn: string;
    alreadyHaveAccount: string;
    goToLoginLink: string;
    noAccountYet: string;
    goToRegisterLink: string;
    securityNote: string;
    checkingSession: string;
    quickControlsLabel: string;
    darkModeBtn: string;
    lightModeBtn: string;
    blindModeBtn: string;
    blindModeActiveLabel: string;
    blindModeInactiveLabel: string;
    voiceLoggedIn: (name: string) => string;
    voiceLoggedOut: string;
    guestBtn: string;
    guestDesc: string;
    guestFullName: string;
    guestBannerLabel: string;
    guestDemoReason: string;
    guestVoiceEntered: string;
    errors: Record<string, string>;
  };
  app: {
    clinicSubtitle: string;
    patientPortalActive: string;
    clinicDashboardLabel: string;
    patientHeadline: string;
    clinicHeadline: string;
    patientBannerDesc: string;
    clinicBannerDesc: string;
    footerBrand: string;
    footerDesc: string;
    footerFdi: string;
    footerIcd: string;
    footerGdpr: string;
    darkThemeEnabled: string;
    lightThemeEnabled: string;
    blindModeWelcome: string;
    blindModeDisabled: string;
    patientViewOpened: string;
    doctorViewOpened: string;
    languageChangedMsg: string;
    bookingConfirmedVoice: (name: string, date: string, time: string) => string;
    surveySuccessVoice: string;
    videoKicker: string;
    videoTitle: string;
    videoAuthor: string;
    videoSummary: string;
    videoStepsTitle: string;
    videoStep1Title: string;
    videoStep1Desc: string;
    videoStep2Title: string;
    videoStep2Desc: string;
    videoStep3Title: string;
    videoStep3Desc: string;
    videoNote: string;
    videoIframeTitle: string;
  };
  patient: {
    dniLabel: string;
    phoneLabel: string;
    insuranceLabel: string;
    viewAsPatient: string;
    tabBook: string;
    tabHistory: string;
    tabAppointments: string;
    tabPrescriptions: string;
    tabXrays: string;
    bookingSuccessTitle: string;
    bookingSuccessDesc: string;
    bookingCode: string;
    bookingService: string;
    bookingDentist: string;
    bookingDateTime: string;
    bookingChannel: string;
    bookingChannelOnlineComplete: string;
    atTime: string;
    bookAnother: string;
    viewInMyAppointments: string;
    galleryAria: string;
    galleryHeroTitle: string;
    galleryHeroSubtitle: string;
    galleryHeroVoice: string;
    galleryHeroAlt: string;
    galleryHeroFallback: string;
    galleryHeroKicker: string;
    galleryHeroCardTitle: string;
    galleryHeroCardDesc: string;
    galleryCheckupVoice: string;
    galleryCheckupAlt: string;
    galleryCheckupFallback: string;
    galleryCheckupKicker: string;
    galleryCheckupTitle: string;
    galleryCheckupDesc: string;
    galleryCheckupSelected: string;
    galleryCheckupSelect: string;
    galleryTechVoice: string;
    galleryTechAlt: string;
    galleryTechFallback: string;
    galleryTechKicker: string;
    galleryTechTitle: string;
    galleryTechDesc: string;
    galleryTechSelected: string;
    galleryTechSelect: string;
    step1Title: string;
    step1Hint: string;
    popularCheckupTitle: string;
    popularBadge: string;
    popularCheckupDesc: string;
    popularSelected: string;
    popularChoose: string;
    orChooseSpecific: string;
    step2Title: string;
    step3Title: string;
    bookingDateLabel: string;
    availableSlotsFor: (name: string) => string;
    slotVoice: (time: string) => string;
    preliminarySummary: string;
    summarySentence: (service: string, date: string, time: string, dentist: string) => string;
    step4Title: string;
    step4Badge: string;
    fullNameReq: string;
    dniReq: string;
    phoneReq: string;
    emailReq: string;
    mainSymptomLabel: string;
    quickChipHint: string;
    symptomChips: { label: string; clean: string }[];
    symptomPlaceholder: string;
    painSliderLabel: string;
    painNone: string;
    painMild: string;
    painModerate: string;
    painSevere: string;
    bleedingGumsQ: string;
    toothSensitivityQ: string;
    anestheticReactionQ: string;
    allergiesLabel: string;
    allergiesPlaceholder: string;
    consentText: string;
    confirmBookingBtn: string;
    criticalAlertsTitle: string;
    allergiesPrefix: string;
    diseasesPrefix: string;
    bruxismPrefix: string;
    bruxismYes: string;
    clinicalOdontogramTitle: string;
    lastUpdate: string;
    initialRecord: string;
    treatmentPlanTitle: string;
    proceduresCompleted: (done: number, total: number) => string;
    colProcedure: string;
    colTooth: string;
    colCategory: string;
    colPriority: string;
    colEstCost: string;
    colStatus: string;
    noPlannedTreatments: string;
    evolutionHistoryTitle: string;
    bpShort: string;
    hrShort: string;
    o2Short: string;
    tempShort: string;
    diagnosisPrefix: string;
    examSummaryPrefix: string;
    nextStepsPrefix: string;
    noPreviousConsults: string;
    myAppointmentsTitle: string;
    newAppointmentBtn: string;
    doctorPrefix: string;
    channelPrefix: string;
    rateCareBtn: string;
    myPrescriptionsTitle: string;
    validForPharmacy: string;
    rxNumber: string;
    datePrefix: string;
    dosePrefix: string;
    indicationPrefix: string;
    viewPrintRx: string;
    noPrescriptions: string;
    myXraysTitle: string;
    highResViewer: string;
    openInViewer: string;
    noXrays: string;
    closeExpandedAria: string;
    reminderBannerTitle: string;
    reminderInTwoDays: (date: string, time: string) => string;
    reminderTomorrow: (date: string, time: string) => string;
    reminderToday: (date: string, time: string) => string;
    reminderUpcomingScheduled: (days: number, date: string, time: string) => string;
    reminderCountdownTwoDays: string;
    reminderCountdownTomorrow: string;
    reminderCountdownToday: string;
    reminderCountdownDays: (days: number) => string;
    reminderScheduledLabel: (reminderDate: string, aptDate: string, time: string) => string;
    sendReminderBtn: string;
    resendReminderBtn: string;
    reminderSentTitle: string;
    reminderSentMessage: (daysLabel: string, date: string, time: string, recipient: string) => string;
    reminderAutoBadge: string;
    enableBrowserAlertsBtn: string;
    browserAlertsEnabled: string;
    viewAppointmentAlertBtn: string;
    noAppointmentsYet: string;
    guestBookingNoticeTitle: string;
    guestBookingNoticeDesc: string;
    guestAppointmentsEmpty: string;
    guestGoToAuthBtn: string;
    gmailConnectTitle: string;
    gmailConnectDesc: string;
    gmailSignInBtn: string;
    gmailConnectingBtn: string;
    gmailConnectedBadge: (email: string) => string;
    gmailDisconnectBtn: string;
    gmailSentBadge: string;
    gmailConfirmModalTitle: string;
    gmailConfirmModalDesc: string;
    gmailSenderLabel: string;
    gmailNotConnectedWarn: string;
    gmailToLabel: string;
    gmailSubjectLabel: string;
    gmailBodyLabel: string;
    gmailConfirmSendBtn: string;
    gmailSendingBtn: string;
    gmailEmailSubject: (date: string, time: string) => string;
    gmailEmailBody: (
      patientName: string,
      service: string,
      dentist: string,
      date: string,
      time: string,
      countdown: string
    ) => string;
    gmailSentSuccessToast: (email: string) => string;
    gmailErrorInvalidEmail: string;
    gmailErrorAuthExpired: string;
    gmailErrorSignInFailed: string;
    gmailErrorSendFailed: string;
  };
  clinic: {
    stageAgendaKicker: string;
    stageAgendaTitle: string;
    stage01Kicker: string;
    stage01Title: string;
    stage02Kicker: string;
    stage02Title: string;
    stage03Kicker: string;
    stage03Title: string;
    stageRecordsKicker: string;
    stageRecordsTitle: string;
    stageDbKicker: string;
    stageDbTitle: string;
    currentLocation: string;
    switchActivePatient: string;
    preModuleTitle: string;
    preModuleDesc: string;
    registerPatientBtn: string;
    waitingRoomTitle: (count: number) => string;
    waitingRoomDesc: string;
    reasonPrefix: string;
    evalConsult: string;
    preFormDone: string;
    painBadge: (level: number) => string;
    callToBoxBtn: string;
    dailyScheduleTitle: string;
    colTime: string;
    colPatient: string;
    colService: string;
    colDentist: string;
    colChannel: string;
    colStatus: string;
    colAction: string;
    viewRecordBtn: string;
    boxAttentionTitle: (name: string) => string;
    boxAttentionDesc: string;
    finishToPostBtn: string;
    vitalsTitle: string;
    vitalBp: string;
    vitalHr: string;
    vitalO2: string;
    vitalTemp: string;
    vitalsOkNote: string;
    medicalHistoryAlertsTitle: string;
    recordPrefix: string;
    knownAllergies: string;
    noKnownAllergies: string;
    systemicDiseases: string;
    noneReported: string;
    preIntakeReason: string;
    painShort: string;
    bleedingShort: string;
    sensitivityShort: string;
    sessionOdontogramTitle: string;
    sessionOdontogramDesc: string;
    diagnosisTitle: string;
    primaryDiagnosis: string;
    diagnosisOptions: { value: string; label: string }[];
    examNotesLabel: string;
    examNotesPlaceholder: string;
    addPlanTitle: string;
    toothFdiLabel: string;
    estCostLabel: string;
    procedureLabel: string;
    priorityLabel: string;
    addToPlanBtn: string;
    postModuleTitle: string;
    postModuleDesc: string;
    checkoutBillingBtn: string;
    rxCardTitle: string;
    rxCountDesc: (count: number) => string;
    issuePrintRxBtn: string;
    xrayCardTitle: string;
    xrayCountDesc: (count: number) => string;
    openXrayViewerBtn: string;
    followUpTitle: string;
    followUpDesc: string;
    suggestedNextApt: string;
    qualitySurveysTitle: string;
    avgNps: string;
    surveyCompleted: string;
    surveyPending: string;
    newInterconsultTitle: string;
    targetSpecialty: string;
    specialties: { value: string; label: string }[];
    interReason: string;
    interReasonPlaceholder: string;
    interSummary: string;
    interSummaryPlaceholder: string;
    registerInterBtn: string;
    activeInterconsults: (count: number) => string;
    referredBy: string;
    noInterconsults: string;
    searchPatientsPlaceholder: string;
    recordsFound: (count: number) => string;
    globalRegistryTitle: string;
    colRecordNum: string;
    colCriticalAllergies: string;
    colConsults: string;
    openRecordBtn: string;
    fullRecordTitle: (name: string, rec: string) => string;
    birthPrefix: string;
    odontogramStatusLabel: string;
    newPatientModalTitle: string;
    newPatientModalDesc: string;
    closeNewPatientAria: string;
    intakeChannelLabel: string;
    clinicReception: string;
    phoneCall: string;
    fullNamePh: string;
    noInsuranceOption: string;
    reasonQuickReasons: string[];
    reasonPh: string;
    registerWaitingRoomBtn: string;
  };
  calendar: {
    title: string;
    subtitle: string;
    desc: string;
    filterByDoctor: string;
    allDentistsOption: string;
    totalAppointments: string;
    totalAppointmentsSub: string;
    upcomingAppointments: string;
    upcomingAppointmentsSub: string;
    completedAppointments: string;
    completedAppointmentsSub: string;
    prevMonth: string;
    nextMonth: string;
    todayBtn: string;
    monthView: string;
    listView: string;
    months: string[];
    weekdays: string[];
    aptCount: (count: number) => string;
    moreCount: (count: number) => string;
    statusLegend: string;
    legendCompleted: string;
    legendInCare: string;
    legendWaiting: string;
    legendScheduled: string;
    selectedDayAgenda: string;
    appointmentsChip: (count: number) => string;
    doneBadge: string;
    markDoneBtn: string;
    noAptsForDay: (date: string) => string;
    selectAnotherDay: string;
    exactTimeNote: string;
    listTitle: string;
    listDesc: string;
    filterLabel: string;
    filterAll: (n: number) => string;
    filterUpcoming: (n: number) => string;
    filterCompleted: (n: number) => string;
    colDateTime: string;
    colTreatmentCheckup: string;
    colDuration: string;
    colClassification: string;
    badgeDone: string;
    badgeScheduled: string;
    shortRecordBtn: string;
    markDoneTitle: string;
  };
  database: {
    kpiPatients: string;
    kpiPatientsSub: string;
    kpiAppointments: string;
    kpiAppointmentsSub: (done: number, upcoming: number) => string;
    kpiTreatments: string;
    kpiTreatmentsSub: string;
    kpiStorage: string;
    storageSupabase: string;
    storageLocal: string;
    storageSupabaseSub: string;
    storageLocalSub: string;
    closeBannerAria: string;
    tabPatients: (n: number) => string;
    tabAppointments: (n: number) => string;
    tabCloud: string;
    jsonBackupBtn: string;
    newPatientBtn: string;
    searchPatientsPlaceholder: string;
    allStatuses: string;
    exportCsvBtn: string;
    colContact: string;
    colClinicalStatus: string;
    colRecords: string;
    colActions: string;
    consShort: string;
    tratShort: string;
    openInDoctorTooltip: string;
    recordBtn: string;
    deletePatientMinTooltip: string;
    deletePatientTooltip: string;
    noPatientsFound: string;
    noPatientsHint: string;
    searchAptsPlaceholder: string;
    colDateTime: string;
    noAptsFound: string;
    noAptsHint: string;
    supabaseTitle: string;
    connectedBadge: string;
    localBadge: string;
    projectUrlLabel: string;
    anonKeyLabel: string;
    testingBtn: string;
    saveTestBtn: string;
    syncingBtn: string;
    uploadCurrentBtn: string;
    disconnectBtn: string;
    localBackupTitle: string;
    localBackupDesc: string;
    downloadJsonBtn: string;
    importJsonBtn: string;
    confirmResetBtn: string;
    resetSampleBtn: string;
    sqlScriptTitle: string;
    sqlScriptDesc: string;
    copiedBtn: string;
    copySqlBtn: string;
    modalTitle: string;
    assignedDentistLabel: string;
    savePatientBtn: string;
    feedbackPatientAdded: (name: string, rec: string) => string;
    feedbackPatientsCsv: string;
    feedbackAptsCsv: string;
    feedbackJsonExported: string;
    feedbackJsonInvalid: string;
    feedbackJsonLoaded: (pats: number, apts: number) => string;
    feedbackJsonReadError: string;
    feedbackTestingConn: string;
    feedbackPatientDeleted: (name: string) => string;
    feedbackAptDeleted: (name: string, date: string) => string;
    feedbackSupabaseDisconnected: string;
    feedbackSampleRestored: string;
  };
  odontogram: {
    title: string;
    subtitle: string;
    readOnlyBadge: string;
    toolPaletteLabel: string;
    q1Label: string;
    upperArchLabel: string;
    q2Label: string;
    q4Label: string;
    lowerArchLabel: string;
    q3Label: string;
    q1Name: string;
    q2Name: string;
    q3Name: string;
    q4Name: string;
    surfacesWithFindings: string;
    allSurfacesHealthy: string;
    markAbsentBtn: string;
    implantBtn: string;
    endoBtn: string;
    clearHealthyBtn: string;
    noteLabel: (id: number) => string;
    notePlaceholder: string;
    legendTitle: string;
    legendCaries: string;
    legendFilling: string;
    legendCrown: string;
    legendEndo: string;
    legendImplant: string;
    legendAbsent: string;
    legendSealant: string;
    toothVoicePrefix: string;
    conditionVoicePrefix: string;
    surfacesVoicePrefix: string;
    healthyToothVoice: string;
    toolVoicePrefix: string;
    selectedVoiceSuffix: string;
  };
  modals: {
    rxTitleExisting: string;
    rxTitleNew: string;
    closeRxAria: string;
    allergyWarningTitle: string;
    allergyWarningDesc: string;
    clinicLetterhead: string;
    clinicSubtitle: string;
    rxDocType: string;
    folioPrefix: string;
    rxPatientLabel: string;
    rxIdLabel: string;
    rxRecordLabel: string;
    rxAllergiesLabel: string;
    noKnownAllergies: string;
    rxHeading: string;
    doseFreqLabel: string;
    durationLabel: string;
    indicationsLabel: string;
    removeMedTooltip: string;
    generalCareHeading: string;
    legalNote: string;
    dentistTitleLicense: string;
    quickAddTitle: string;
    selectMedPlaceholder: string;
    addToRxBtn: string;
    extraIndicationsLabel: string;
    saveToRecordBtn: string;
    invoiceTitle: string;
    closeInvoiceAria: string;
    fiscalReceipt: string;
    holderLabel: string;
    coverageLabel: string;
    colConcept: string;
    colQty: string;
    colPrice: string;
    colTotal: string;
    subtotalLabel: string;
    insuranceDiscountLabel: (pct: number) => string;
    totalToPayLabel: string;
    paymentMethodLabel: string;
    copayLabel: string;
    cov0: string;
    cov30: string;
    cov100: string;
    paymentSuccess: string;
    registerPaymentBtn: (amount: string) => string;
    defaultConsultItem: string;
    surveyTitle: string;
    surveySubtitle: string;
    closeSurveyAria: string;
    surveyThanksTitle: string;
    surveyThanksDesc: string;
    q1Label: string;
    q2Label: string;
    q3Label: string;
    q4Label: string;
    npsLow: string;
    npsHigh: string;
    commentsLabel: string;
    commentsPlaceholder: string;
    skipBtn: string;
    submitSurveyBtn: string;
    punctualityOpts: Record<'Excelente' | 'Aceptable' | 'Con demora', string>;
    starAria: (topic: string, star: number) => string;
    xrayTitle: string;
    closeXrayAria: string;
    availableStudies: string;
    noStudiesLoaded: string;
    zoomInTitle: string;
    zoomOutTitle: string;
    negativeBtn: string;
    negativeTitle: string;
    resetViewTitle: string;
    radiologyStudyLabel: string;
    unselectedStudy: string;
    typePrefix: string;
    opticalAdjustments: string;
    brightnessLabel: string;
    contrastLabel: string;
    findingsTitle: string;
    defaultFindings: string;
    requestedByPrefix: string;
    closeViewerBtn: string;
  };
  domain: {
    flowStatus: Record<string, string>;
    aptStatus: Record<string, string>;
    channels: Record<string, string>;
    conditions: Record<string, string>;
    priorities: Record<string, string>;
    treatmentStatuses: Record<string, string>;
    paymentMethods: Record<string, string>;
    services: Record<string, { name: string; description: string; category: string }>;
    dentists: Record<string, { specialty: string; assignedBox: string }>;
  };
}

export const TRANSLATIONS: Record<AppLanguage, TranslationDictionary> = {
  es: {
    common: {
      close: 'Cerrar',
      cancel: 'Cancelar',
      confirm: 'Confirmar',
      save: 'Guardar',
      print: 'Imprimir',
      yes: 'Sí',
      no: 'No',
      none: 'Ninguna',
      general: 'General',
      particular: 'Particular',
      min: 'min',
      hrs: 'hrs',
      toothPiece: 'Pieza',
      notAssigned: 'No asignada',
      pendingRecord: 'Pendiente de registro',
      noPhone: 'Sin teléfono',
      noEmail: 'sin-correo@clinica.es',
      addressPending: 'Dirección por registrar',
    },
    header: {
      navAria: 'Navegación principal',
      patientPortalNav: 'Portal Paciente',
      clinicManagementNav: 'Gestión Clínica',
      light: 'Claro',
      dark: 'Oscuro',
      switchToLight: 'Cambiar a tema claro',
      switchToDark: 'Cambiar a tema oscuro',
      voiceDarkActive: 'Tema oscuro activo. Pulsa para cambiar a tema claro',
      voiceLightActive: 'Tema claro activo. Pulsa para cambiar a tema oscuro',
      blindMode: 'Modo Ciego',
      enableBlindMode: 'Activar modo ciego con voz y sonidos',
      disableBlindMode: 'Desactivar modo ciego con voz y sonidos',
      voiceBlindOn: 'Modo ciego activado. Pulsa para desactivar sonidos y voz',
      voiceBlindOff: 'Modo ciego desactivado. Pulsa para activar lectura por voz y sonidos en botones',
      patientView: 'Vista Paciente',
      patientShort: 'Paciente',
      doctorView: 'Vista Doctor',
      doctorShort: 'Doctor',
      voicePatientPortal: 'Ir al Portal del Paciente',
      voiceClinicManagement: 'Ir a Gestión Clínica del Doctor',
      voiceSwitchPatient: 'Cambiar a Vista Paciente',
      voiceSwitchDoctor: 'Cambiar a Vista Doctor',
      languageGroupLabel: 'Selector de idioma',
      voiceLangEs: 'Cambiar idioma a Español',
      voiceLangEn: 'Cambiar idioma a Inglés',
      voiceLangZh: 'Cambiar idioma a Chino',
      accountAccessNav: 'Registro & Inicio de Sesión',
      rolePatient: 'Paciente',
      roleDoctor: 'Doctor / Clínica',
      roleGuest: 'Invitado (Sin registro)',
      logout: 'Cerrar Sesión',
      voiceLogout: 'Cerrar sesión de tu cuenta',
      logoutGuest: 'Salir de Invitado',
      voiceLogoutGuest: 'Salir del modo invitado',
    },
    auth: {
      badge: 'Acceso Clínico Seguro · Cuentas Verificadas',
      headline: 'Bienvenido a DentisFlow',
      subheadline:
        'Crea tu cuenta en modo registro o introduce tus credenciales para acceder a tu portal personal de paciente o al panel médico.',
      tabRegister: 'Crear Cuenta (Registro)',
      tabLogin: 'Iniciar Sesión',
      registerTitle: 'Registro de Nueva Cuenta',
      registerSubtitle: 'Completa tus datos reales para crear tu perfil privado y protegido con contraseña.',
      loginTitle: 'Iniciar Sesión en tu Cuenta',
      loginSubtitle: 'Introduce el correo electrónico y la contraseña de tu cuenta registrada.',
      accountTypeLabel: 'Tipo de Cuenta:',
      rolePatientTitle: 'Cuenta Paciente',
      rolePatientDesc: 'Agendar citas, ver tu odontograma, recetas e historial propio',
      roleDoctorTitle: 'Cuenta Doctor / Clínica',
      roleDoctorDesc: 'Agenda médica, consulta clínica, expedientes y base de datos',
      fullNameLabel: 'Nombre Completo *',
      fullNamePh: 'Ej: Ana Sofía Martínez',
      emailLabel: 'Correo Electrónico *',
      emailPh: 'tu.correo@ejemplo.com',
      passwordLabel: 'Contraseña (mín. 8 caracteres) *',
      passwordPh: 'Mínimo 8 caracteres',
      confirmPasswordLabel: 'Confirmar Contraseña *',
      confirmPasswordPh: 'Repite tu contraseña',
      dniLabel: 'DNI / Documento',
      dniPh: '12345678-A',
      phoneLabel: 'Teléfono Móvil',
      phonePh: '+34 600 000 000',
      specialtyLabel: 'Especialidad Clínica',
      specialtyPh: 'Ej: Odontología General, Endodoncia...',
      doctorClaimTitle: 'Primera Configuración de Clínica',
      doctorClaimDesc:
        'Aún no se ha configurado un código médico. Define aquí el código que protegerá futuros registros de doctores.',
      doctorClaimLabel: 'Definir Código de Acceso Médico (mín. 6 caracteres) *',
      doctorClaimPh: 'Crea un código privado para doctores',
      doctorCodeLabel: 'Código de Autorización de Clínica *',
      doctorCodePh: 'Introduce el código autorizado de la clínica',
      doctorCodeHint: 'Solicita este código a la dirección médica de la clínica para activar una cuenta de doctor.',
      showPasswordAria: 'Mostrar contraseña',
      hidePasswordAria: 'Ocultar contraseña',
      submitRegisterBtn: 'Crear Cuenta y Entrar',
      submittingRegisterBtn: 'Creando cuenta...',
      submitLoginBtn: 'Iniciar Sesión',
      submittingLoginBtn: 'Verificando datos...',
      alreadyHaveAccount: '¿Ya tienes una cuenta registrada?',
      goToLoginLink: 'Iniciar Sesión aquí',
      noAccountYet: '¿Aún no tienes cuenta?',
      goToRegisterLink: 'Ir al Modo Registro',
      securityNote: 'Contraseñas cifradas en servidor y acceso separado según tu rol de Paciente o Doctor.',
      checkingSession: 'Verificando sesión...',
      quickControlsLabel: 'Accesibilidad y tema:',
      darkModeBtn: 'Modo Oscuro',
      lightModeBtn: 'Modo Claro',
      blindModeBtn: 'Modo Ciego',
      blindModeActiveLabel: 'Modo Ciego Activo',
      blindModeInactiveLabel: 'Modo Ciego',
      voiceLoggedIn: (name) => `Sesión iniciada correctamente para ${name}`,
      voiceLoggedOut: 'Sesión cerrada',
      guestBtn: 'Entrar como Invitado',
      guestDesc: 'Explora la clínica, servicios y doctores sin registrarte (requiere cuenta para agendar citas)',
      guestFullName: 'Paciente Invitado',
      guestBannerLabel: 'Modo Invitado (Sin registro · Sesión local)',
      guestDemoReason: 'Chequeo preventivo de muestra (Modo Invitado)',
      guestVoiceEntered: 'Entraste en modo invitado sin registro',
      errors: {
        INVALID_CREDENTIALS: 'Correo electrónico o contraseña incorrectos.',
        EMAIL_EXISTS: 'Ya existe una cuenta registrada con ese correo electrónico.',
        INVALID_INPUT: 'Por favor completa correctamente tu nombre, correo válido y tipo de cuenta.',
        PASSWORD_TOO_SHORT: 'La contraseña debe tener al menos 8 caracteres.',
        PASSWORD_MISMATCH: 'Las contraseñas no coinciden.',
        DOCTOR_CODE_REQUIRED: 'Debes introducir el código de autorización médica de la clínica.',
        INVALID_DOCTOR_CODE: 'El código de autorización médica es incorrecto.',
        DOCTOR_CODE_CLAIM_REQUIRED: 'Define un código médico de al menos 6 caracteres para proteger la clínica.',
        TOO_MANY_ATTEMPTS: 'Demasiados intentos seguidos. Espera unos minutos e inténtalo de nuevo.',
        UNAUTHORIZED: 'Tu sesión ha expirado. Inicia sesión nuevamente.',
        NETWORK_ERROR: 'No se pudo conectar con el servidor de autenticación.',
      },
    },
    app: {
      clinicSubtitle: 'Clínica Dental Digital',
      patientPortalActive: 'Portal del Paciente Activo',
      clinicDashboardLabel: 'Panel de Control Clínico',
      patientHeadline: 'Agendamiento de Citas en Línea & Expediente Clínico Dental',
      clinicHeadline: 'Gestión Médica: Pre-Consulta, Consulta & Odontograma, Post-Consulta',
      patientBannerDesc:
        'Agende un chequeo dental general o elija un tratamiento específico, complete su formulario previo de triaje y revise su historial clínico con odontograma interactivo, recetas y radiografías.',
      clinicBannerDesc:
        'Control del flujo de atención clínica: calendario, triaje previo, sala de espera, odontograma por caras FDI, recetas médicas, facturación y base de datos.',
      footerBrand: 'DentisFlow Clínicas',
      footerDesc: 'Plataforma Odontológica Médica Especializada',
      footerFdi: 'Sistema Odontológico FDI',
      footerIcd: 'CIE-10 Dental',
      footerGdpr: 'RGPD & Datos Sanitarios',
      darkThemeEnabled: 'Tema oscuro activado',
      lightThemeEnabled: 'Tema claro activado',
      blindModeWelcome:
        'Modo ciego activado. Al entrar en cualquier botón o sección escucharás un sonido y su lectura por voz.',
      blindModeDisabled: 'Modo ciego desactivado',
      patientViewOpened: 'Vista del Portal del Paciente abierta',
      doctorViewOpened: 'Vista de Gestión Clínica del Doctor abierta',
      languageChangedMsg: 'Idioma cambiado a Español',
      bookingConfirmedVoice: (name, date, time) => `Cita confirmada para ${name} el ${date} a las ${time}`,
      surveySuccessVoice: 'Encuesta de satisfacción enviada con éxito',
      videoKicker: 'Video Educativo Clínico · Endodoncia & Restauración',
      videoTitle: '¿De qué trata este video? Tratamiento de Conductos y Restauración Dental',
      videoAuthor: 'Publicado por Dr. Abdom Fora',
      videoSummary:
        'Este video muestra paso a paso cómo se realiza un tratamiento de conductos (endodoncia) seguido de la restauración estética de la pieza dental. Su objetivo es salvar un diente dañado por caries profunda o infección sin necesidad de extraerlo.',
      videoStepsTitle: 'Puntos clave del procedimiento mostrado:',
      videoStep1Title: '1. Limpieza y desinfección interna',
      videoStep1Desc: 'Se retira el tejido pulpar inflamado o infectado y se limpian cuidadosamente los conductos radiculares.',
      videoStep2Title: '2. Sellado del conducto (Endodoncia)',
      videoStep2Desc: 'Los conductos limpios se rellenan y sellan herméticamente para impedir la entrada de nuevas bacterias.',
      videoStep3Title: '3. Restauración dental definitiva',
      videoStep3Desc: 'Se reconstruye la parte visible del diente con material restaurador para devolverle su forma, fuerza y función al masticar.',
      videoNote: 'Si presentas dolor agudo o sensibilidad prolongada al frío o calor, solicita una valoración en nuestro portal.',
      videoIframeTitle: 'Tratamiento de Conductos y Restauración Dental - Dr. Abdom Fora',
    },
    patient: {
      dniLabel: 'DNI',
      phoneLabel: 'Tel',
      insuranceLabel: 'Seguro',
      viewAsPatient: 'Ver como paciente:',
      tabBook: 'Agendar Cita en Línea',
      tabHistory: 'Mi Historial Clínico & Odontograma',
      tabAppointments: 'Mis Citas',
      tabPrescriptions: 'Mis Recetas Médicas',
      tabXrays: 'Mis Radiografías',
      bookingSuccessTitle: '¡Cita Agendada Exitosamente!',
      bookingSuccessDesc:
        'Hemos registrado su cita en el sistema clínico. Sus datos y el formulario médico previo ya están vinculados a su expediente.',
      bookingCode: 'Código de Cita:',
      bookingService: 'Tratamiento / Servicio:',
      bookingDentist: 'Odontólogo(a):',
      bookingDateTime: 'Fecha y Hora:',
      bookingChannel: 'Canal de Ingreso:',
      bookingChannelOnlineComplete: 'Portal en Línea (Pre-consulta completa)',
      atTime: 'a las',
      bookAnother: 'Agendar Otra Cita',
      viewInMyAppointments: 'Ver en Mis Citas',
      galleryAria: 'Galería de nuestra clínica dental',
      galleryHeroTitle: 'Instalaciones Odontológicas de Vanguardia',
      galleryHeroSubtitle: 'Boxes con luz natural, escáner intraoral 3D y entorno relajado para tu comodidad.',
      galleryHeroVoice: 'Ampliar imagen de instalaciones odontológicas de vanguardia',
      galleryHeroAlt: 'Sala de atención odontológica moderna con luz natural en DentisFlow',
      galleryHeroFallback: 'Instalaciones DentisFlow',
      galleryHeroKicker: 'Clínica Dental · Luz Natural · Equipos Digitales',
      galleryHeroCardTitle: 'Espacios Pensados para tu Tranquilidad',
      galleryHeroCardDesc: 'Sillones ergonómicos, ambiente sereno y atención personalizada desde tu llegada.',
      galleryCheckupVoice: 'Seleccionar Chequeo y Explicación Paso a Paso',
      galleryCheckupAlt: 'Odontóloga explicando diagnóstico dental a paciente con modelo',
      galleryCheckupFallback: 'Chequeo Dental Cercano',
      galleryCheckupKicker: 'Primera visita · Diagnóstico claro',
      galleryCheckupTitle: 'Chequeo y Explicación Paso a Paso',
      galleryCheckupDesc: 'Revisamos tu salud bucal con calma y resolvemos tus dudas antes de cualquier tratamiento.',
      galleryCheckupSelected: 'Chequeo seleccionado',
      galleryCheckupSelect: 'Seleccionar chequeo general',
      galleryTechVoice: 'Seleccionar Limpieza Dental con Tecnología Digital',
      galleryTechAlt: 'Escáner intraoral 3D e instrumental dental esterilizado',
      galleryTechFallback: 'Tecnología Dental 3D',
      galleryTechKicker: 'Escáner 3D · Higiene profesional',
      galleryTechTitle: 'Tecnología Digital Sin Molestias',
      galleryTechDesc: 'Escaneo digital preciso y limpieza con ultrasonido suave para cuidar tu esmalte.',
      galleryTechSelected: 'Limpieza seleccionada',
      galleryTechSelect: 'Seleccionar limpieza dental',
      step1Title: 'Seleccione el Motivo / Tratamiento Requerido',
      step1Hint: '¿Primera vez o dudas? Recomendamos: Chequeo Dental General',
      popularCheckupTitle: 'Cita Normal / Chequeo General',
      popularBadge: 'Más Elegida',
      popularCheckupDesc:
        '¿Sientes alguna molestia, dolor o simplemente quieres que el dentista te revise la boca para decirte qué tienes? Incluye exploración completa, diagnóstico con odontograma interactivo y explicación clara de posibles tratamientos sin compromiso.',
      popularSelected: '✓ Seleccionado',
      popularChoose: 'Elegir Chequeo',
      orChooseSpecific: 'O si ya conoces el tratamiento exacto que necesitas, elige una opción:',
      step2Title: 'Seleccione su Odontólogo(a)',
      step3Title: 'Fecha y Horario Disponible',
      bookingDateLabel: 'Fecha de la Cita:',
      availableSlotsFor: (name) => `Horarios Disponibles para ${name}:`,
      slotVoice: (time) => `Horario ${time} horas`,
      preliminarySummary: 'Resumen preliminar:',
      summarySentence: (srv, date, time, dentist) =>
        `Cita de ${srv} el ${date} a las ${time} hrs con ${dentist}.`,
      step4Title: 'Formulario Médico Previo & Triaje (Pre-Consulta)',
      step4Badge: 'Triaje clínico & consentimiento informado',
      fullNameReq: 'Nombre Completo *',
      dniReq: 'DNI / Documento *',
      phoneReq: 'Teléfono Móvil *',
      emailReq: 'Correo Electrónico *',
      mainSymptomLabel: 'Motivo o síntoma principal por el cual nos visita:',
      quickChipHint: 'Puedes escribir o hacer clic en una opción rápida abajo:',
      symptomChips: [
        { label: '🔍 Chequeo dental general', clean: 'Chequeo dental general' },
        { label: '🦷 Molestia o dolor al comer o masticar', clean: 'Molestia o dolor al comer o masticar' },
        { label: '❄️ Sensibilidad intensa al frío o dulce', clean: 'Sensibilidad intensa al frío o dulce' },
        { label: '🩸 Sangrado o inflamación de encías', clean: 'Sangrado o inflamación de encías' },
        { label: '💥 Muela rota o empaste caído', clean: 'Muela rota o empaste caído' },
        { label: '📋 Presupuesto y diagnóstico completo', clean: 'Presupuesto y diagnóstico completo' },
      ],
      symptomPlaceholder:
        'Describa brevemente qué siente (ej. dolor al masticar en muela derecha, revisión general preventiva, presupuesto...)',
      painSliderLabel: 'Nivel de dolor actual en escala 0 a 10:',
      painNone: 'Sin dolor',
      painMild: 'Leve',
      painModerate: 'Moderado',
      painSevere: 'Severo',
      bleedingGumsQ: '¿Le sangran las encías al cepillarse?',
      toothSensitivityQ: '¿Siente sensibilidad al frío o calor?',
      anestheticReactionQ: '¿Mala reacción a la anestesia previa?',
      allergiesLabel: 'Alergias a medicamentos o materiales (Penicilina, Látex, AINEs, etc.):',
      allergiesPlaceholder: 'Indique si tiene alguna alergia o deje en blanco si no tiene ninguna',
      consentText:
        'Acepto el consentimiento informado para la evaluación diagnóstica odontológica y autorizo el tratamiento de mis datos de salud de acuerdo a la ley de protección de datos clínicos.',
      confirmBookingBtn: 'Confirmar y Agendar Cita en Línea',
      criticalAlertsTitle: 'Alertas Médicas Críticas Registradas',
      allergiesPrefix: 'Alergias:',
      diseasesPrefix: 'Enfermedades:',
      bruxismPrefix: 'Bruxismo:',
      bruxismYes: 'Sí (Usa férula)',
      clinicalOdontogramTitle: 'Odontograma Clínico del Paciente',
      lastUpdate: 'Última actualización:',
      initialRecord: 'Registro inicial',
      treatmentPlanTitle: 'Plan de Tratamiento Odontológico',
      proceduresCompleted: (done, total) => `${done} de ${total} procedimientos completados`,
      colProcedure: 'Procedimiento',
      colTooth: 'Pieza Dental',
      colCategory: 'Categoría',
      colPriority: 'Prioridad',
      colEstCost: 'Costo Est.',
      colStatus: 'Estado',
      noPlannedTreatments: 'No hay tratamientos planificados en curso.',
      evolutionHistoryTitle: 'Evolución Clínica & Consultas Pasadas',
      bpShort: 'T/A:',
      hrShort: 'FC:',
      o2Short: 'SatO2:',
      tempShort: 'Temp:',
      diagnosisPrefix: 'Diagnóstico:',
      examSummaryPrefix: 'Evolución y examen:',
      nextStepsPrefix: 'Próximos pasos:',
      noPreviousConsults:
        'Este paciente no tiene consultas previas registradas. La primera sesión creará el registro clínico inicial.',
      myAppointmentsTitle: 'Historial de Citas del Paciente',
      newAppointmentBtn: '+ Nueva Cita',
      doctorPrefix: 'Doctor:',
      channelPrefix: 'Canal:',
      rateCareBtn: 'Calificar Atención',
      myPrescriptionsTitle: 'Recetas y Prescripciones Médicas Emitidas',
      validForPharmacy: 'Válidas para farmacia',
      rxNumber: 'Receta #',
      datePrefix: 'Fecha:',
      dosePrefix: 'Dosis:',
      indicationPrefix: 'Indicación:',
      viewPrintRx: 'Ver Receta Completa / Imprimir',
      noPrescriptions: 'No hay recetas emitidas aún para este paciente.',
      myXraysTitle: 'Estudios Radiográficos & Tomografías',
      highResViewer: 'Visor de alta resolución',
      openInViewer: 'Abrir en Visor Clínico',
      noXrays: 'No hay estudios radiográficos cargados.',
      closeExpandedAria: 'Cerrar vista ampliada',
      reminderBannerTitle: 'Aviso de Recordatorio de Cita',
      reminderInTwoDays: (date, time) =>
        `Tienes tu cita en 2 días (${date}) a las ${time} hrs.`,
      reminderTomorrow: (date, time) =>
        `Tu cita es mañana (${date}) a las ${time} hrs.`,
      reminderToday: (date, time) =>
        `Tu cita es hoy (${date}) a las ${time} hrs.`,
      reminderUpcomingScheduled: (days, date, time) =>
        `Tienes tu cita en ${days} días (${date}) a las ${time} hrs.`,
      reminderCountdownTwoDays: 'En 2 días',
      reminderCountdownTomorrow: 'Mañana',
      reminderCountdownToday: 'Hoy',
      reminderCountdownDays: (days) => `En ${days} días`,
      reminderScheduledLabel: (reminderDate, aptDate, time) =>
        `Aviso programado 2 días antes (${reminderDate}): cita el ${aptDate} a las ${time} hrs.`,
      sendReminderBtn: 'Enviar Aviso de Cita (2 días antes)',
      resendReminderBtn: 'Reenviar Aviso de Cita',
      reminderSentTitle: 'Aviso de Cita Enviado',
      reminderSentMessage: (daysLabel, date, time, recipient) =>
        `Aviso enviado para ${recipient}: tienes tu cita ${daysLabel} el ${date} a las ${time} hrs.`,
      reminderAutoBadge: 'Aviso enviado',
      enableBrowserAlertsBtn: 'Activar Aviso en Navegador',
      browserAlertsEnabled: 'Avisos del navegador activos',
      viewAppointmentAlertBtn: 'Ver Cita y Aviso',
      noAppointmentsYet:
        'Aún no tienes citas registradas. Agenda tu cita para ver fecha, hora y recibir tu aviso 2 días antes.',
      guestBookingNoticeTitle: 'Se requiere una cuenta para agendar una cita',
      guestBookingNoticeDesc:
        'En el modo invitado puedes explorar servicios, especialistas y horarios, pero no está vinculado a ninguna persona ni historial. Crea una cuenta o inicia sesión para guardar citas y recibir recordatorios.',
      guestAppointmentsEmpty:
        'El modo invitado no tiene citas ni recordatorios vinculados. Regístrate o inicia sesión con tu cuenta para agendar una cita.',
      guestGoToAuthBtn: 'Crear Cuenta o Iniciar Sesión',
      gmailConnectTitle: 'Envío real de avisos por Gmail',
      gmailConnectDesc:
        'Conecta tu cuenta de Google para enviar avisos de recordatorio de cita directamente por correo electrónico.',
      gmailSignInBtn: 'Sign in with Google',
      gmailConnectingBtn: 'Conectando con Google...',
      gmailConnectedBadge: (email) => `Gmail conectado: ${email}`,
      gmailDisconnectBtn: 'Desconectar Gmail',
      gmailSentBadge: 'Correo enviado',
      gmailConfirmModalTitle: 'Confirmar envío de correo por Gmail',
      gmailConfirmModalDesc:
        'Revisa los datos del aviso antes de enviarlo. El correo se enviará desde tu cuenta autorizada de Google.',
      gmailSenderLabel: 'Cuenta emisora (Gmail):',
      gmailNotConnectedWarn:
        'Debes conectar tu cuenta de Google con permiso de Gmail antes de confirmar el envío.',
      gmailToLabel: 'Correo destinatario:',
      gmailSubjectLabel: 'Asunto del correo:',
      gmailBodyLabel: 'Mensaje del recordatorio:',
      gmailConfirmSendBtn: 'Confirmar y Enviar Correo',
      gmailSendingBtn: 'Enviando correo...',
      gmailEmailSubject: (date, time) =>
        `DentisFlow · Recordatorio de cita dental (${date} a las ${time})`,
      gmailEmailBody: (patientName, service, dentist, date, time, countdown) =>
        `Hola ${patientName},\n\nTe recordamos tu próxima cita en DentisFlow (${countdown}):\n\n• Tratamiento: ${service}\n• Odontólogo(a): ${dentist}\n• Fecha: ${date}\n• Hora: ${time} hrs\n\nPor favor llega 10 minutos antes de tu cita.\n\nAtentamente,\nClínica Dental DentisFlow`,
      gmailSentSuccessToast: (email) => `Correo de recordatorio enviado correctamente a ${email}.`,
      gmailErrorInvalidEmail: 'Introduce una dirección de correo electrónico válida para el destinatario.',
      gmailErrorAuthExpired:
        'La sesión de Gmail caducó o no tiene permiso de envío. Vuelve a iniciar sesión con Google.',
      gmailErrorSignInFailed: 'No se pudo completar el inicio de sesión con Google.',
      gmailErrorSendFailed: 'No se pudo enviar el correo por Gmail.',
    },
    clinic: {
      stageAgendaKicker: 'Agenda',
      stageAgendaTitle: 'Calendario de Citas',
      stage01Kicker: 'Etapa 01',
      stage01Title: 'Pre-Consulta & Espera',
      stage02Kicker: 'Etapa 02',
      stage02Title: 'Consulta & Odontograma',
      stage03Kicker: 'Etapa 03',
      stage03Title: 'Post-Consulta & Salida',
      stageRecordsKicker: 'Expedientes',
      stageRecordsTitle: 'Historial Clínico Total',
      stageDbKicker: 'Registros',
      stageDbTitle: 'Base de Datos',
      currentLocation: 'Ubicación actual:',
      switchActivePatient: 'Cambiar Paciente Activo:',
      preModuleTitle: 'Módulo Pre-Consulta: Canales de Ingreso & Sala de Espera',
      preModuleDesc:
        'Flujo clínico: Portal en línea / Llamada / Recepción → Formularios previos → Registro de Paciente → Sala de espera',
      registerPatientBtn: '+ Registrar Paciente en Recepción / Teléfono',
      waitingRoomTitle: (count) => `Monitor de Sala de Espera en Vivo (${count} pacientes)`,
      waitingRoomDesc: 'Pacientes que ya completaron su formulario previo y están listos para pasar al sillón dental',
      reasonPrefix: 'Motivo:',
      evalConsult: 'Consulta de evaluación',
      preFormDone: '✓ Formulario previo completado',
      painBadge: (level) => `Dolor ${level}/10`,
      callToBoxBtn: 'Llamar a Consulta',
      dailyScheduleTitle: 'Agenda de Citas del Día (05 de Noviembre de 2026)',
      colTime: 'Hora',
      colPatient: 'Paciente',
      colService: 'Tratamiento / Servicio',
      colDentist: 'Odontólogo(a)',
      colChannel: 'Canal de Ingreso',
      colStatus: 'Estado',
      colAction: 'Acción',
      viewRecordBtn: 'Ver Ficha',
      boxAttentionTitle: (name) => `Atención Clínica en Box: ${name}`,
      boxAttentionDesc:
        'Atención clínica: Enfermería → Signos vitales & Examen → Historial médico previo → Odontograma → Diagnóstico → Plan de tratamiento',
      finishToPostBtn: 'Finalizar Consulta y Pasar a Post-Consulta',
      vitalsTitle: 'Signos Vitales & Triaje (Enfermería)',
      vitalBp: 'Presión Arterial (mmHg)',
      vitalHr: 'Frecuencia Cardíaca (bpm)',
      vitalO2: 'Saturación O2 (%)',
      vitalTemp: 'Temperatura (°C)',
      vitalsOkNote: 'Estado hemodinámico apto para procedimientos odontológicos locales.',
      medicalHistoryAlertsTitle: 'Historial Médico Previo & Alertas Clínicas',
      recordPrefix: 'Expediente',
      knownAllergies: 'Alergias Conocidas:',
      noKnownAllergies: 'Sin alergias medicamentosas declaradas.',
      systemicDiseases: 'Enfermedades Sistémicas:',
      noneReported: 'Ninguna reportada.',
      preIntakeReason: 'Motivo de Consulta (Pre-Ingreso):',
      painShort: 'Dolor:',
      bleedingShort: 'Sangrado:',
      sensitivityShort: 'Sensibilidad:',
      sessionOdontogramTitle: 'Odontograma Interactivo de la Sesión',
      sessionOdontogramDesc:
        'Haga clic en las caras dentales para registrar caries, obturaciones, coronas o extracciones en tiempo real.',
      diagnosisTitle: 'Diagnóstico Odontológico (CIE-10)',
      primaryDiagnosis: 'Diagnóstico Principal:',
      diagnosisOptions: [
        { value: 'K02.1 Caries de la dentina', label: 'K02.1 Caries de la dentina' },
        { value: 'K04.0 Pulpitis irreversible aguda', label: 'K04.0 Pulpitis irreversible aguda' },
        { value: 'K05.1 Gingivitis crónica marginal', label: 'K05.1 Gingivitis crónica marginal' },
        { value: 'K05.3 Periodontitis crónica generalizada', label: 'K05.3 Periodontitis crónica generalizada' },
        { value: 'K07.2 Anomalías de la relación maxilomandibular', label: 'K07.2 Maloclusión dental clase II' },
        { value: 'K08.1 Pérdida de dientes por traumatismo / extracción', label: 'K08.1 Ausencia dental parcial' },
        { value: 'G47.63 Bruxismo nocturno', label: 'G47.63 Bruxismo nocturno con desgaste oclusal' },
      ],
      examNotesLabel: 'Notas de Examinación Clínica e Inspección:',
      examNotesPlaceholder:
        'Detallar hallazgos en encías, tejidos blandos, movilidad dental, profundidad de bolsa periodontal...',
      addPlanTitle: 'Agregar Procedimiento al Plan de Tratamiento',
      toothFdiLabel: 'Pieza Dental (FDI)',
      estCostLabel: 'Costo Estimado (€)',
      procedureLabel: 'Procedimiento',
      priorityLabel: 'Prioridad:',
      addToPlanBtn: '+ Agregar al Plan',
      postModuleTitle: 'Módulo Post-Consulta: Gestión de Salida & Documentos Clínicos',
      postModuleDesc:
        'Proceso post-consulta: Gestión de interconsultas · Recetas · Pruebas radiográficas · Citas de seguimiento · Salida y facturación · Encuestas',
      checkoutBillingBtn: 'Salida & Facturación',
      rxCardTitle: 'Recetas Médicas',
      rxCountDesc: (count) => `${count} receta(s) emitidas en el historial.`,
      issuePrintRxBtn: '+ Emitir / Imprimir Receta',
      xrayCardTitle: 'Pruebas Radiológicas',
      xrayCountDesc: (count) => `${count} estudio(s) radiográficos en el archivo.`,
      openXrayViewerBtn: 'Abrir Visor Radiológico',
      followUpTitle: 'Citas de Seguimiento',
      followUpDesc: 'Programación de revisión o siguiente fase del tratamiento.',
      suggestedNextApt: 'Próxima cita sugerida:',
      qualitySurveysTitle: 'Encuestas de Calidad',
      avgNps: 'NPS promedio clínica:',
      surveyCompleted: '✓ Encuesta completada',
      surveyPending: 'Pendiente de envío al paciente',
      newInterconsultTitle: 'Nueva Derivación / Interconsulta',
      targetSpecialty: 'Especialidad Destino:',
      specialties: [
        { value: 'Cirugía Maxilofacial', label: 'Cirugía Maxilofacial (Exodoncia complejas, quistes)' },
        { value: 'Ortodoncia & Oclusión', label: 'Ortodoncia & Oclusión (Alineadores, brackets)' },
        { value: 'Periodoncia & Implantes', label: 'Periodoncia & Implantes (Cirugía mucogingival)' },
        { value: 'Endodoncia Avanzada', label: 'Endodoncia Avanzada (Microscopía, retratamiento)' },
      ],
      interReason: 'Motivo de Interconsulta:',
      interReasonPlaceholder: 'Ej: Evaluación de tercer molar 18 retenido...',
      interSummary: 'Resumen Clínico para el Especialista:',
      interSummaryPlaceholder: 'Detallar antecedentes relevantes, hallazgos radiográficos...',
      registerInterBtn: 'Registrar Interconsulta',
      activeInterconsults: (count) => `Interconsultas Activas (${count})`,
      referredBy: 'Derivado por:',
      noInterconsults: 'No hay interconsultas pendientes para este paciente.',
      searchPatientsPlaceholder:
        'Buscar paciente por nombre completo, DNI o número de expediente (ej. EXP-2026-041)...',
      recordsFound: (count) => `${count} expediente(s) encontrados`,
      globalRegistryTitle: 'Registro General de Historias Clínicas Odontológicas',
      colRecordNum: 'Nº Expediente',
      colCriticalAllergies: 'Alergias Críticas',
      colConsults: 'Consultas',
      openRecordBtn: 'Abrir Expediente',
      fullRecordTitle: (name, rec) => `Expediente Completo: ${name} (${rec})`,
      birthPrefix: 'Nacimiento:',
      odontogramStatusLabel: 'Estado Dental Odontograma:',
      newPatientModalTitle: 'Nuevo Registro de Paciente',
      newPatientModalDesc: 'Ingreso presencial en recepción o por llamada telefónica',
      closeNewPatientAria: 'Cerrar modal de nuevo paciente',
      intakeChannelLabel: 'Canal de Ingreso:',
      clinicReception: 'Recepción de Clínica',
      phoneCall: 'Llamada Telefónica',
      fullNamePh: 'Ej: Laura Domínguez Castro',
      noInsuranceOption: 'Particular (Sin seguro)',
      reasonQuickReasons: [
        'Chequeo Dental General',
        'Dolor agudo / Urgencia',
        'Limpieza profunda (Profilaxis)',
        'Revisión y presupuesto',
      ],
      reasonPh: 'Ej: Chequeo dental general, dolor en premolar...',
      registerWaitingRoomBtn: 'Registrar y Pasar a Sala de Espera',
    },
    calendar: {
      title: 'Calendario de Citas & Agenda Médica',
      subtitle: '· Control de citas programadas y citas ya realizadas con hora',
      desc: 'Revise las citas que tiene pendientes, las citas que ya completó y su horario exacto de atención.',
      filterByDoctor: 'Filtrar por Doctor:',
      allDentistsOption: 'Todos los Odontólogos (Clínica completa)',
      totalAppointments: 'Total de Citas',
      totalAppointmentsSub: 'Historial y agenda en sistema',
      upcomingAppointments: 'Citas que Tiene (Por Atender)',
      upcomingAppointmentsSub: 'Programadas para hoy y próximas fechas',
      completedAppointments: 'Citas que Ya Hizo (Realizadas)',
      completedAppointmentsSub: 'Consultas y tratamientos finalizados',
      prevMonth: 'Mes anterior',
      nextMonth: 'Mes siguiente',
      todayBtn: 'Hoy (12 Nov)',
      monthView: 'Vista Mensual',
      listView: 'Vista Lista / Historial',
      months: [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
      ],
      weekdays: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
      aptCount: (c) => `${c} cita${c > 1 ? 's' : ''}`,
      moreCount: (c) => `+${c} más`,
      statusLegend: 'Estados de Cita:',
      legendCompleted: 'Cita ya hecha (Completada)',
      legendInCare: 'En atención actual',
      legendWaiting: 'En sala de espera',
      legendScheduled: 'Cita que tiene (Programada)',
      selectedDayAgenda: 'Agenda del Día Seleccionado',
      appointmentsChip: (c) => `${c} Cita(s)`,
      doneBadge: '✓ Cita Realizada',
      markDoneBtn: 'Marcar Realizada',
      noAptsForDay: (date) => `No hay citas registradas para el día ${date}.`,
      selectAnotherDay: 'Seleccione otro día en la cuadrícula para ver las citas correspondientes.',
      exactTimeNote: 'Citas con hora exacta',
      listTitle: 'Historial Cronológico de Todas las Citas (Realizadas y Por Atender)',
      listDesc: 'Visualice la hora exacta, el paciente, el odontólogo asignado y el estado de atención.',
      filterLabel: 'Filtrar:',
      filterAll: (n) => `Todas (${n})`,
      filterUpcoming: (n) => `Que tiene (${n})`,
      filterCompleted: (n) => `Ya hechas (${n})`,
      colDateTime: 'Fecha & Hora Exacta',
      colTreatmentCheckup: 'Tratamiento / Chequeo',
      colDuration: 'Duración',
      colClassification: 'Clasificación',
      badgeDone: '✓ Cita que ya hizo (Completada)',
      badgeScheduled: '🕒 Cita que tiene (Programada)',
      shortRecordBtn: 'Ficha',
      markDoneTitle: 'Marcar como realizada',
    },
    database: {
      kpiPatients: 'Pacientes Registrados',
      kpiPatientsSub: 'Expedientes clínicos activos',
      kpiAppointments: 'Citas en Agenda',
      kpiAppointmentsSub: (done, upcoming) => `${done} finalizadas · ${upcoming} programadas`,
      kpiTreatments: 'Tratamientos Planificados',
      kpiTreatmentsSub: 'Procedimientos odontológicos',
      kpiStorage: 'Almacenamiento Activo',
      storageSupabase: 'Supabase PostgreSQL',
      storageLocal: 'Navegador (Local)',
      storageSupabaseSub: 'Sincronización en la nube lista',
      storageLocalSub: 'Configurable en Conexión Supabase',
      closeBannerAria: 'Cerrar aviso',
      tabPatients: (n) => `Tabla de Pacientes (${n})`,
      tabAppointments: (n) => `Tabla de Citas (${n})`,
      tabCloud: 'Supabase & Respaldos',
      jsonBackupBtn: 'Respaldo JSON',
      newPatientBtn: 'Nuevo Paciente',
      searchPatientsPlaceholder: 'Buscar por nombre, expediente, DNI, teléfono o seguro...',
      allStatuses: 'Todos los estados',
      exportCsvBtn: 'Exportar CSV',
      colContact: 'Contacto',
      colClinicalStatus: 'Estado Clínico',
      colRecords: 'Registros',
      colActions: 'Acciones',
      consShort: 'cons.',
      tratShort: 'trat.',
      openInDoctorTooltip: 'Abrir expediente en Vista Doctor',
      recordBtn: 'Expediente',
      deletePatientMinTooltip: 'Debe quedar al menos un paciente',
      deletePatientTooltip: 'Eliminar paciente',
      noPatientsFound: 'No se encontraron pacientes',
      noPatientsHint: 'Ajusta los filtros de búsqueda o registra un nuevo paciente.',
      searchAptsPlaceholder: 'Buscar cita por paciente, doctor, servicio o fecha...',
      colDateTime: 'Fecha / Hora',
      noAptsFound: 'No se encontraron citas',
      noAptsHint: 'Prueba con otro término de búsqueda o estado.',
      supabaseTitle: 'Conexión con Supabase (PostgreSQL)',
      connectedBadge: 'Conectado',
      localBadge: 'Modo local',
      projectUrlLabel: 'Project URL (desde Project Settings → Data API)',
      anonKeyLabel: 'Anon / Public Key (desde Project Settings → API Keys)',
      testingBtn: 'Probando...',
      saveTestBtn: 'Guardar y Probar Conexión',
      syncingBtn: 'Sincronizando...',
      uploadCurrentBtn: 'Subir Datos Actuales',
      disconnectBtn: 'Desconectar',
      localBackupTitle: 'Respaldo y Restauración Local',
      localBackupDesc: 'Exporta toda la información de la clínica en formato JSON o restaura una copia de seguridad previa.',
      downloadJsonBtn: 'Descargar Respaldo JSON',
      importJsonBtn: 'Importar JSON',
      confirmResetBtn: 'Confirmar Restablecer',
      resetSampleBtn: 'Restablecer Ejemplo',
      sqlScriptTitle: 'Script SQL para Supabase',
      sqlScriptDesc: 'Copia y ejecuta este script en el SQL Editor de tu proyecto Supabase.',
      copiedBtn: 'Copiado',
      copySqlBtn: 'Copiar SQL',
      modalTitle: 'Registrar Nuevo Paciente en Base de Datos',
      assignedDentistLabel: 'Odontólogo(a) Asignado(a)',
      savePatientBtn: 'Guardar Paciente',
      feedbackPatientAdded: (name, rec) => `Paciente ${name} (${rec}) agregado a la base de datos.`,
      feedbackPatientsCsv: 'Archivo CSV de pacientes descargado correctamente.',
      feedbackAptsCsv: 'Archivo CSV de citas descargado correctamente.',
      feedbackJsonExported: 'Respaldo completo JSON descargado correctamente.',
      feedbackJsonInvalid: 'El archivo JSON no contiene los campos válidos de pacientes y citas.',
      feedbackJsonLoaded: (pats, apts) => `Respaldo importado: ${pats} pacientes y ${apts} citas cargados.`,
      feedbackJsonReadError: 'No se pudo leer el archivo JSON. Verifica que tenga un formato válido.',
      feedbackTestingConn: 'Verificando conexión con Supabase PostgreSQL...',
      feedbackPatientDeleted: (name) => `Paciente ${name} eliminado del registro.`,
      feedbackAptDeleted: (name, date) => `Cita de ${name} (${date}) eliminada.`,
      feedbackSupabaseDisconnected: 'Supabase desconectado. Se mantiene almacenamiento local.',
      feedbackSampleRestored: 'Datos iniciales de demostración restaurados.',
    },
    odontogram: {
      title: 'Odontograma Digital FDI (Sistema Internacional 2 Dígitos)',
      subtitle: '· 32 Piezas Dentales Permanentes',
      readOnlyBadge: 'Modo Consulta (Solo Lectura)',
      toolPaletteLabel: 'Herramienta de Marcado:',
      q1Label: 'Cuadrante 1 (Superior Derecho - Vestibular)',
      upperArchLabel: 'Arcada Superior',
      q2Label: 'Cuadrante 2 (Superior Izquierdo - Vestibular)',
      q4Label: 'Cuadrante 4 (Inferior Derecho - Lingual)',
      lowerArchLabel: 'Arcada Inferior',
      q3Label: 'Cuadrante 3 (Inferior Izquierdo - Lingual)',
      q1Name: 'Superior Derecho',
      q2Name: 'Superior Izquierdo',
      q3Name: 'Inferior Izquierdo',
      q4Name: 'Inferior Derecho',
      surfacesWithFindings: 'Caras con hallazgos:',
      allSurfacesHealthy: 'Todas las caras sanas',
      markAbsentBtn: 'Marcar Ausente / Extraído',
      implantBtn: 'Implante',
      endoBtn: 'Endodoncia',
      clearHealthyBtn: 'Limpiar / Sano',
      noteLabel: (id) => `Nota u observación clínica para la Pieza ${id}:`,
      notePlaceholder: 'Ej: Caries interproximal por distal, sensibilidad al frío, evaluar corona...',
      legendTitle: 'Convenciones:',
      legendCaries: 'Caries',
      legendFilling: 'Obturación / Resina',
      legendCrown: 'Corona',
      legendEndo: 'Endodoncia',
      legendImplant: 'Implante',
      legendAbsent: 'Ausente',
      legendSealant: 'Sellador',
      toothVoicePrefix: 'Pieza dental',
      conditionVoicePrefix: 'condición',
      surfacesVoicePrefix: 'caras:',
      healthyToothVoice: 'sana',
      toolVoicePrefix: 'Herramienta',
      selectedVoiceSuffix: 'seleccionada',
    },
    modals: {
      rxTitleExisting: 'Receta Médica Odontológica',
      rxTitleNew: 'Nueva Receta Odontológica Oficial',
      closeRxAria: 'Cerrar receta médica',
      allergyWarningTitle: '¡Alerta Médica de Alergias del Paciente!',
      allergyWarningDesc: 'Evitar prescribir estos principios activos.',
      clinicLetterhead: 'CLÍNICA DENTAL DENTISFLOW',
      clinicSubtitle: 'Centro Avanzado de Odontología Integral & Cirugía',
      rxDocType: 'Receta Médica Odontológica',
      folioPrefix: 'Folio:',
      rxPatientLabel: 'Paciente',
      rxIdLabel: 'Identificación / DNI',
      rxRecordLabel: 'Nº Expediente',
      rxAllergiesLabel: 'Alergias',
      noKnownAllergies: 'Ninguna conocida',
      rxHeading: 'Prescripción Farmacológica',
      doseFreqLabel: 'Dosis / Frecuencia:',
      durationLabel: 'Duración:',
      indicationsLabel: 'Indicaciones:',
      removeMedTooltip: 'Eliminar medicamento',
      generalCareHeading: 'Instrucciones & Cuidados Generales:',
      legalNote: '* Documento médico legal válido para dispensación farmacéutica.',
      dentistTitleLicense: 'Odontóloga · Col. COP-18492',
      quickAddTitle: 'Agregar Medicamento del Catálogo Rápido',
      selectMedPlaceholder: '-- Seleccionar fármaco odontológico preconfigurado --',
      addToRxBtn: 'Agregar a Receta',
      extraIndicationsLabel: 'Indicaciones adicionales para el paciente:',
      saveToRecordBtn: 'Guardar en Expediente del Paciente',
      invoiceTitle: 'Salida & Facturación de Consulta',
      closeInvoiceAria: 'Cerrar facturación',
      fiscalReceipt: 'COMPROBANTE FISCAL',
      holderLabel: 'Titular',
      coverageLabel: 'Cobertura Dental',
      colConcept: 'Concepto / Procedimiento',
      colQty: 'Cant.',
      colPrice: 'Precio',
      colTotal: 'Total',
      subtotalLabel: 'Subtotal procedimientos:',
      insuranceDiscountLabel: (pct) => `Cobertura de Seguro (${pct}%):`,
      totalToPayLabel: 'Total a Liquidar:',
      paymentMethodLabel: 'Método de Pago Seleccionado:',
      copayLabel: 'Copago / Descuento Aseguradora:',
      cov0: '0% (Particular)',
      cov30: '30% (Póliza Regular)',
      cov100: '100% (Cobertura Total)',
      paymentSuccess: '¡Cobro Registrado con Éxito!',
      registerPaymentBtn: (amount) => `Registrar Pago (${amount} €)`,
      defaultConsultItem: 'Consulta Odontológica y Diagnóstico',
      surveyTitle: 'Encuesta de Satisfacción Post-Consulta',
      surveySubtitle: 'Su opinión nos ayuda a mantener la máxima calidad en cada atención',
      closeSurveyAria: 'Cerrar encuesta',
      surveyThanksTitle: '¡Muchas Gracias por su Valoración!',
      surveyThanksDesc: 'Sus respuestas han sido registradas en su expediente dental y en el sistema de calidad.',
      q1Label: '1. ¿Cómo califica su experiencia general en la clínica?',
      q2Label: '2. Trato y claridad del Odontólogo(a)',
      q3Label: '3. Puntualidad en el inicio de la cita',
      q4Label: '4. ¿Recomendaría DentisFlow a familiares y amigos? (NPS)',
      npsLow: '0 = Poco probable',
      npsHigh: '10 = Definitivamente sí',
      commentsLabel: 'Comentarios o sugerencias:',
      commentsPlaceholder: '¿Qué podríamos mejorar o qué le agradó más?',
      skipBtn: 'Omitir',
      submitSurveyBtn: 'Enviar Encuesta',
      punctualityOpts: {
        Excelente: 'Excelente',
        Aceptable: 'Aceptable',
        'Con demora': 'Con demora',
      },
      starAria: (topic, star) => `${topic}: ${star} de 5 estrellas`,
      xrayTitle: 'Visor Radiográfico Digital Dental',
      closeXrayAria: 'Cerrar visor radiográfico',
      availableStudies: 'Estudios disponibles:',
      noStudiesLoaded: 'No hay estudios radiográficos cargados para este paciente.',
      zoomInTitle: 'Aumentar zoom',
      zoomOutTitle: 'Reducir zoom',
      negativeBtn: 'Negativo',
      negativeTitle: 'Invertir escala de grises',
      resetViewTitle: 'Restablecer vista',
      radiologyStudyLabel: 'Estudio Radiológico',
      unselectedStudy: 'Estudio no seleccionado',
      typePrefix: 'Tipo:',
      opticalAdjustments: 'Ajustes Ópticos:',
      brightnessLabel: 'Brillo',
      contrastLabel: 'Contraste',
      findingsTitle: 'Hallazgos Clínicos & Diagnóstico Radiológico:',
      defaultFindings: 'Sin hallazgos patológicos descritos. Estructuras óseas y trabeculado en límites normales.',
      requestedByPrefix: 'Solicitado por:',
      closeViewerBtn: 'Cerrar Visor',
    },
    domain: {
      flowStatus: {
        cita_programada: 'Cita programada',
        pre_formulario_pendiente: 'Pre-formulario pendiente',
        en_sala_espera: 'En sala de espera',
        en_consulta: 'En consulta',
        en_post_consulta: 'Post-consulta',
        completado: 'Completado',
      },
      aptStatus: {
        confirmada: 'Confirmada',
        en_sala: 'En sala',
        en_atencion: 'En atención',
        finalizada: 'Finalizada',
        cancelada: 'Cancelada',
      },
      channels: {
        portal_en_linea: 'Portal en línea',
        llamada_telefonica: 'Llamada telefónica',
        recepcion_clinica: 'Recepción clínica',
      },
      conditions: {
        sano: 'Sano / Normal',
        caries: 'Caries Activa',
        obturacion: 'Obturación / Resina',
        corona: 'Corona Protésica',
        endodoncia: 'Endodoncia',
        ausente: 'Pieza Ausente / Extracción',
        implante: 'Implante Osteointegrado',
        sellador: 'Sellador de Fosas',
        fractura: 'Fractura Dental',
      },
      priorities: {
        Urgente: 'Urgente',
        Alta: 'Alta',
        Media: 'Media',
        Baja: 'Baja',
      },
      treatmentStatuses: {
        Presupuestado: 'Presupuestado',
        Aprobado: 'Aprobado',
        'En proceso': 'En proceso',
        Completado: 'Completado',
      },
      paymentMethods: {
        Tarjeta: 'Tarjeta',
        Efectivo: 'Efectivo',
        Transferencia: 'Transferencia',
        Aseguradora: 'Aseguradora',
      },
      services: {
        'srv-chequeo': {
          name: 'Chequeo Dental General',
          description: 'Examen visual, revisión completa de dientes y encías, diagnóstico integral y presupuesto sin compromiso.',
          category: 'Chequeo / Diagnóstico',
        },
        'srv-1': {
          name: 'Evaluación y Diagnóstico de Urgencia (Dolor Agudo)',
          description: 'Atención prioritaria para alivio de dolor intenso, fracturas o infección activa.',
          category: 'Urgencia',
        },
        'srv-2': {
          name: 'Profilaxis Profunda (Limpieza Ultrasonido)',
          description: 'Eliminación de sarro, placa bacteriana y pulido de manchas dentales.',
          category: 'Preventiva',
        },
        'srv-3': {
          name: 'Restauración Estética con Resina (Caries)',
          description: 'Empaste o resina estética fotocurada para eliminación de caries.',
          category: 'Operatoria',
        },
        'srv-4': {
          name: 'Tratamiento de Conducto (Endodoncia Unirradicular)',
          description: 'Tratamiento pulpar para dientes anteriores o premolares.',
          category: 'Endodoncia',
        },
        'srv-5': {
          name: 'Tratamiento de Conducto (Endodoncia Molar)',
          description: 'Endodoncia multirradicular especializada en muelas.',
          category: 'Endodoncia',
        },
        'srv-6': {
          name: 'Exodoncia Simple / Extracción Dental',
          description: 'Extracción de pieza dañada o sin posibilidad de restauración.',
          category: 'Cirugía',
        },
        'srv-7': {
          name: 'Cirugía Tercer Molar (Muela del Juicio)',
          description: 'Extracción quirúrgica de muelas del juicio retenidas o dolorosas.',
          category: 'Cirugía',
        },
        'srv-8': {
          name: 'Blanqueamiento Dental LED Clínico',
          description: 'Aclaramiento dental profesional en una sola sesión de alta potencia.',
          category: 'Estética',
        },
        'srv-9': {
          name: 'Valoración y Control de Ortodoncia',
          description: 'Estudio de brackets o alineadores invisibles para alineación dental.',
          category: 'Ortodoncia',
        },
        'srv-10': {
          name: 'Corona Cerámica Libre de Metal (Zirconio)',
          description: 'Prótesis fija de máxima estética y resistencia sobre diente tallado.',
          category: 'Prótesis',
        },
      },
      dentists: {
        'dentist-1': {
          specialty: 'Odontología General & Rehabilitación',
          assignedBox: 'Box 1 - Sillón Principal',
        },
        'dentist-2': {
          specialty: 'Endodoncia & Cirugía Oral Menor',
          assignedBox: 'Box 2 - Quirófano Dental',
        },
        'dentist-3': {
          specialty: 'Ortodoncia & Odontopediatría',
          assignedBox: 'Box 3 - Estética y Niños',
        },
      },
    },
  },

  en: {
    common: {
      close: 'Close',
      cancel: 'Cancel',
      confirm: 'Confirm',
      save: 'Save',
      print: 'Print',
      yes: 'Yes',
      no: 'No',
      none: 'None',
      general: 'General',
      particular: 'Private Pay',
      min: 'min',
      hrs: 'hrs',
      toothPiece: 'Tooth',
      notAssigned: 'Unassigned',
      pendingRecord: 'Pending registration',
      noPhone: 'No phone',
      noEmail: 'no-email@clinic.com',
      addressPending: 'Address pending',
    },
    header: {
      navAria: 'Main navigation',
      patientPortalNav: 'Patient Portal',
      clinicManagementNav: 'Clinic Management',
      light: 'Light',
      dark: 'Dark',
      switchToLight: 'Switch to light theme',
      switchToDark: 'Switch to dark theme',
      voiceDarkActive: 'Dark theme active. Press to switch to light theme',
      voiceLightActive: 'Light theme active. Press to switch to dark theme',
      blindMode: 'Blind Mode',
      enableBlindMode: 'Enable blind accessibility mode with voice and sounds',
      disableBlindMode: 'Disable blind accessibility mode with voice and sounds',
      voiceBlindOn: 'Blind mode enabled. Press to disable sounds and voice readout',
      voiceBlindOff: 'Blind mode disabled. Press to enable voice readout and button sounds',
      patientView: 'Patient View',
      patientShort: 'Patient',
      doctorView: 'Doctor View',
      doctorShort: 'Doctor',
      voicePatientPortal: 'Go to Patient Portal',
      voiceClinicManagement: 'Go to Doctor Clinic Management',
      voiceSwitchPatient: 'Switch to Patient View',
      voiceSwitchDoctor: 'Switch to Doctor View',
      languageGroupLabel: 'Language selector',
      voiceLangEs: 'Switch language to Spanish',
      voiceLangEn: 'Switch language to English',
      voiceLangZh: 'Switch language to Chinese',
      accountAccessNav: 'Register & Sign In',
      rolePatient: 'Patient',
      roleDoctor: 'Doctor / Clinic',
      roleGuest: 'Guest (No sign-up)',
      logout: 'Sign Out',
      voiceLogout: 'Sign out of your account',
      logoutGuest: 'Exit Guest',
      voiceLogoutGuest: 'Exit guest mode',
    },
    auth: {
      badge: 'Secure Clinical Access · Verified Accounts',
      headline: 'Welcome to DentisFlow',
      subheadline:
        'Create your account in registration mode or enter your credentials to access your personal patient portal or doctor workspace.',
      tabRegister: 'Create Account (Register)',
      tabLogin: 'Sign In',
      registerTitle: 'New Account Registration',
      registerSubtitle: 'Enter your details to create a private, password-protected clinic account.',
      loginTitle: 'Sign In to Your Account',
      loginSubtitle: 'Enter the email address and password for your registered account.',
      accountTypeLabel: 'Account Type:',
      rolePatientTitle: 'Patient Account',
      rolePatientDesc: 'Book appointments, view your own odontogram, prescriptions & chart',
      roleDoctorTitle: 'Doctor / Clinic Account',
      roleDoctorDesc: 'Medical schedule, clinical box, patient records & database',
      fullNameLabel: 'Full Name *',
      fullNamePh: 'e.g. Ana Sofia Martinez',
      emailLabel: 'Email Address *',
      emailPh: 'you@example.com',
      passwordLabel: 'Password (min. 8 characters) *',
      passwordPh: 'Minimum 8 characters',
      confirmPasswordLabel: 'Confirm Password *',
      confirmPasswordPh: 'Repeat your password',
      dniLabel: 'ID / Document',
      dniPh: '12345678-A',
      phoneLabel: 'Mobile Phone',
      phonePh: '+34 600 000 000',
      specialtyLabel: 'Clinical Specialty',
      specialtyPh: 'e.g. General Dentistry, Endodontics...',
      doctorClaimTitle: 'First Clinic Setup',
      doctorClaimDesc:
        'No clinic doctor code is configured yet. Define the access code below to protect future doctor registrations.',
      doctorClaimLabel: 'Set Clinic Doctor Access Code (min. 6 chars) *',
      doctorClaimPh: 'Create a private doctor access code',
      doctorCodeLabel: 'Clinic Authorization Code *',
      doctorCodePh: 'Enter clinic authorization code',
      doctorCodeHint: 'Request this code from clinic administration to register a doctor account.',
      showPasswordAria: 'Show password',
      hidePasswordAria: 'Hide password',
      submitRegisterBtn: 'Create Account & Enter',
      submittingRegisterBtn: 'Creating account...',
      submitLoginBtn: 'Sign In',
      submittingLoginBtn: 'Verifying credentials...',
      alreadyHaveAccount: 'Already have a registered account?',
      goToLoginLink: 'Sign In here',
      noAccountYet: 'Do not have an account yet?',
      goToRegisterLink: 'Go to Registration Mode',
      securityNote: 'Server-hashed passwords with strict role separation between Patient and Doctor views.',
      checkingSession: 'Checking session...',
      quickControlsLabel: 'Theme & accessibility:',
      darkModeBtn: 'Dark Mode',
      lightModeBtn: 'Light Mode',
      blindModeBtn: 'Blind Mode',
      blindModeActiveLabel: 'Blind Mode On',
      blindModeInactiveLabel: 'Blind Mode',
      voiceLoggedIn: (name) => `Signed in successfully as ${name}`,
      voiceLoggedOut: 'Signed out',
      guestBtn: 'Enter as Guest',
      guestDesc: 'Explore clinic services and doctors without signing up (account required to book appointments)',
      guestFullName: 'Guest Patient',
      guestBannerLabel: 'Guest Mode (No sign-up · Local session)',
      guestDemoReason: 'Sample preventive checkup (Guest Mode)',
      guestVoiceEntered: 'Entered guest mode without registering',
      errors: {
        INVALID_CREDENTIALS: 'Incorrect email address or password.',
        EMAIL_EXISTS: 'An account with this email address already exists.',
        INVALID_INPUT: 'Please provide a valid full name, email address, and account type.',
        PASSWORD_TOO_SHORT: 'Password must be at least 8 characters long.',
        PASSWORD_MISMATCH: 'Passwords do not match.',
        DOCTOR_CODE_REQUIRED: 'Clinic doctor authorization code is required.',
        INVALID_DOCTOR_CODE: 'Invalid clinic doctor authorization code.',
        DOCTOR_CODE_CLAIM_REQUIRED: 'Please set a clinic code of at least 6 characters.',
        TOO_MANY_ATTEMPTS: 'Too many attempts. Please wait a few minutes and try again.',
        UNAUTHORIZED: 'Your session expired. Please sign in again.',
        NETWORK_ERROR: 'Could not reach the authentication server.',
      },
    },
    app: {
      clinicSubtitle: 'Digital Dental Clinic',
      patientPortalActive: 'Active Patient Portal',
      clinicDashboardLabel: 'Clinical Control Panel',
      patientHeadline: 'Online Appointment Booking & Dental Medical Record',
      clinicHeadline: 'Medical Management: Pre-Consult, Consultation & Odontogram, Post-Consult',
      patientBannerDesc:
        'Book a general dental checkup or select a specific treatment, complete your pre-triage form, and review your clinical history with interactive odontogram, prescriptions, and X-rays.',
      clinicBannerDesc:
        'Clinical care workflow control: calendar, pre-triage, waiting room, FDI tooth-surface odontogram, prescriptions, billing, and database.',
      footerBrand: 'DentisFlow Clinics',
      footerDesc: 'Specialized Dental Medical Platform',
      footerFdi: 'FDI Dental System',
      footerIcd: 'Dental ICD-10',
      footerGdpr: 'GDPR & Health Data',
      darkThemeEnabled: 'Dark theme enabled',
      lightThemeEnabled: 'Light theme enabled',
      blindModeWelcome:
        'Blind mode enabled. Moving into any button or section will play a tone and read it aloud.',
      blindModeDisabled: 'Blind mode disabled',
      patientViewOpened: 'Patient Portal view opened',
      doctorViewOpened: 'Doctor Clinic Management view opened',
      languageChangedMsg: 'Language changed to English',
      bookingConfirmedVoice: (name, date, time) => `Appointment confirmed for ${name} on ${date} at ${time}`,
      surveySuccessVoice: 'Satisfaction survey submitted successfully',
      videoKicker: 'Clinical Educational Video · Endodontics & Restoration',
      videoTitle: 'What is this video about? Root Canal Treatment & Dental Restoration',
      videoAuthor: 'Shared by Dr. Abdom Fora',
      videoSummary:
        'This video shows step by step how a root canal treatment (endodontics) is performed, followed by an aesthetic dental restoration. The goal is to save a tooth affected by deep decay or infection without having to extract it.',
      videoStepsTitle: 'Key stages shown in the procedure:',
      videoStep1Title: '1. Internal cleaning & disinfection',
      videoStep1Desc: 'Inflamed or infected pulp tissue is removed and the root canals are carefully cleaned.',
      videoStep2Title: '2. Root canal sealing (Endodontics)',
      videoStep2Desc: 'The disinfected canals are filled and tightly sealed to block bacteria from re-entering.',
      videoStep3Title: '3. Final dental restoration',
      videoStep3Desc: 'The visible tooth crown is rebuilt with restorative material to restore natural shape, strength, and chewing.',
      videoNote: 'If you have sharp tooth pain or lingering sensitivity to hot or cold, book an evaluation through our portal.',
      videoIframeTitle: 'Root Canal Treatment and Dental Restoration - Dr. Abdom Fora',
    },
    patient: {
      dniLabel: 'ID',
      phoneLabel: 'Phone',
      insuranceLabel: 'Insurance',
      viewAsPatient: 'View as patient:',
      tabBook: 'Book Appointment Online',
      tabHistory: 'My Medical History & Odontogram',
      tabAppointments: 'My Appointments',
      tabPrescriptions: 'My Prescriptions',
      tabXrays: 'My X-Rays',
      bookingSuccessTitle: 'Appointment Booked Successfully!',
      bookingSuccessDesc:
        'Your appointment has been registered in our clinical system. Your contact details and pre-consult medical form are linked to your chart.',
      bookingCode: 'Booking Code:',
      bookingService: 'Treatment / Service:',
      bookingDentist: 'Dentist:',
      bookingDateTime: 'Date & Time:',
      bookingChannel: 'Intake Channel:',
      bookingChannelOnlineComplete: 'Online Portal (Pre-intake complete)',
      atTime: 'at',
      bookAnother: 'Book Another Appointment',
      viewInMyAppointments: 'View in My Appointments',
      galleryAria: 'Dental clinic gallery',
      galleryHeroTitle: 'State-of-the-Art Dental Facilities',
      galleryHeroSubtitle: 'Daylight treatment suites, 3D intraoral scanner, and a calm environment for your comfort.',
      galleryHeroVoice: 'Enlarge photo of state-of-the-art dental facilities',
      galleryHeroAlt: 'Modern dental clinic suite with natural light at DentisFlow',
      galleryHeroFallback: 'DentisFlow Facilities',
      galleryHeroKicker: 'Dental Clinic · Natural Light · Digital Equipment',
      galleryHeroCardTitle: 'Spaces Designed for Your Peace of Mind',
      galleryHeroCardDesc: 'Ergonomic chairs, serene atmosphere, and personalized care from the moment you arrive.',
      galleryCheckupVoice: 'Select Checkup and Step-by-Step Explanation',
      galleryCheckupAlt: 'Dentist explaining dental diagnosis to a patient using a tooth model',
      galleryCheckupFallback: 'Friendly Dental Checkup',
      galleryCheckupKicker: 'First visit · Clear diagnosis',
      galleryCheckupTitle: 'Checkup & Step-by-Step Explanation',
      galleryCheckupDesc: 'We examine your oral health calmly and answer all your questions before any treatment.',
      galleryCheckupSelected: 'Checkup selected',
      galleryCheckupSelect: 'Select general checkup',
      galleryTechVoice: 'Select Dental Cleaning with Digital Technology',
      galleryTechAlt: '3D intraoral scanner and sterilized dental instruments',
      galleryTechFallback: '3D Dental Technology',
      galleryTechKicker: '3D Scanner · Professional hygiene',
      galleryTechTitle: 'Pain-Free Digital Technology',
      galleryTechDesc: 'Accurate digital scanning and gentle ultrasonic cleaning to protect your enamel.',
      galleryTechSelected: 'Cleaning selected',
      galleryTechSelect: 'Select dental cleaning',
      step1Title: 'Select Reason / Required Treatment',
      step1Hint: 'First time or unsure? We recommend: General Dental Checkup',
      popularCheckupTitle: 'Standard Visit / General Checkup',
      popularBadge: 'Most Popular',
      popularCheckupDesc:
        'Feeling discomfort, pain, or simply want a dentist to check your teeth and explain your options? Includes full exam, interactive odontogram diagnosis, and clear treatment plan with no obligation.',
      popularSelected: '✓ Selected',
      popularChoose: 'Choose Checkup',
      orChooseSpecific: 'Or if you already know the exact treatment you need, pick an option:',
      step2Title: 'Select Your Dentist',
      step3Title: 'Available Date & Time',
      bookingDateLabel: 'Appointment Date:',
      availableSlotsFor: (name) => `Available Slots for ${name}:`,
      slotVoice: (time) => `Time slot ${time}`,
      preliminarySummary: 'Preliminary summary:',
      summarySentence: (srv, date, time, dentist) =>
        `${srv} appointment on ${date} at ${time} with ${dentist}.`,
      step4Title: 'Pre-Consult Medical & Triage Form',
      step4Badge: 'Clinical triage & informed consent',
      fullNameReq: 'Full Name *',
      dniReq: 'ID / Passport *',
      phoneReq: 'Mobile Phone *',
      emailReq: 'Email Address *',
      mainSymptomLabel: 'Main reason or symptom for your visit:',
      quickChipHint: 'Type below or tap a quick option:',
      symptomChips: [
        { label: '🔍 General dental checkup', clean: 'General dental checkup' },
        { label: '🦷 Pain or discomfort when chewing', clean: 'Pain or discomfort when chewing' },
        { label: '❄️ Sharp sensitivity to cold or sweets', clean: 'Sharp sensitivity to cold or sweets' },
        { label: '🩸 Bleeding or swollen gums', clean: 'Bleeding or swollen gums' },
        { label: '💥 Broken tooth or lost filling', clean: 'Broken tooth or lost filling' },
        { label: '📋 Full diagnosis and quote', clean: 'Full diagnosis and quote' },
      ],
      symptomPlaceholder: 'Briefly describe what you feel (e.g., chewing pain on right molar, routine checkup, quote...)',
      painSliderLabel: 'Current pain level (0 to 10 scale):',
      painNone: 'No pain',
      painMild: 'Mild',
      painModerate: 'Moderate',
      painSevere: 'Severe',
      bleedingGumsQ: 'Do your gums bleed when brushing?',
      toothSensitivityQ: 'Sensitivity to hot or cold?',
      anestheticReactionQ: 'Prior bad reaction to anesthesia?',
      allergiesLabel: 'Medication or material allergies (Penicillin, Latex, NSAIDs, etc.):',
      allergiesPlaceholder: 'List any allergies or leave blank if none',
      consentText:
        'I accept informed consent for dental diagnostic evaluation and authorize processing of my health data in accordance with clinical data protection laws.',
      confirmBookingBtn: 'Confirm & Book Appointment Online',
      criticalAlertsTitle: 'Registered Critical Medical Alerts',
      allergiesPrefix: 'Allergies:',
      diseasesPrefix: 'Conditions:',
      bruxismPrefix: 'Bruxism:',
      bruxismYes: 'Yes (Uses nightguard)',
      clinicalOdontogramTitle: 'Patient Clinical Odontogram',
      lastUpdate: 'Last updated:',
      initialRecord: 'Initial record',
      treatmentPlanTitle: 'Dental Treatment Plan',
      proceduresCompleted: (done, total) => `${done} of ${total} procedures completed`,
      colProcedure: 'Procedure',
      colTooth: 'Tooth',
      colCategory: 'Category',
      colPriority: 'Priority',
      colEstCost: 'Est. Cost',
      colStatus: 'Status',
      noPlannedTreatments: 'No treatment plans currently active.',
      evolutionHistoryTitle: 'Clinical Progress & Past Consultations',
      bpShort: 'BP:',
      hrShort: 'HR:',
      o2Short: 'SpO2:',
      tempShort: 'Temp:',
      diagnosisPrefix: 'Diagnosis:',
      examSummaryPrefix: 'Progress & exam:',
      nextStepsPrefix: 'Next steps:',
      noPreviousConsults: 'No previous consultations recorded yet. The first session will create the initial record.',
      myAppointmentsTitle: 'Patient Appointment History',
      newAppointmentBtn: '+ New Appointment',
      doctorPrefix: 'Doctor:',
      channelPrefix: 'Channel:',
      rateCareBtn: 'Rate Care',
      myPrescriptionsTitle: 'Issued Medical Prescriptions',
      validForPharmacy: 'Valid for pharmacy',
      rxNumber: 'Prescription #',
      datePrefix: 'Date:',
      dosePrefix: 'Dosage:',
      indicationPrefix: 'Instructions:',
      viewPrintRx: 'View Full Prescription / Print',
      noPrescriptions: 'No prescriptions issued yet for this patient.',
      myXraysTitle: 'Radiographs & Dental Scans',
      highResViewer: 'High-resolution viewer',
      openInViewer: 'Open in Clinical Viewer',
      noXrays: 'No radiographic studies uploaded.',
      closeExpandedAria: 'Close expanded view',
      reminderBannerTitle: 'Appointment Reminder Notice',
      reminderInTwoDays: (date, time) =>
        `Your appointment is in 2 days (${date}) at ${time}.`,
      reminderTomorrow: (date, time) =>
        `Your appointment is tomorrow (${date}) at ${time}.`,
      reminderToday: (date, time) =>
        `Your appointment is today (${date}) at ${time}.`,
      reminderUpcomingScheduled: (days, date, time) =>
        `Your appointment is in ${days} days (${date}) at ${time}.`,
      reminderCountdownTwoDays: 'In 2 days',
      reminderCountdownTomorrow: 'Tomorrow',
      reminderCountdownToday: 'Today',
      reminderCountdownDays: (days) => `In ${days} days`,
      reminderScheduledLabel: (reminderDate, aptDate, time) =>
        `Reminder scheduled 2 days ahead (${reminderDate}): appointment on ${aptDate} at ${time}.`,
      sendReminderBtn: 'Send Appointment Reminder (2 days before)',
      resendReminderBtn: 'Resend Appointment Reminder',
      reminderSentTitle: 'Appointment Reminder Sent',
      reminderSentMessage: (daysLabel, date, time, recipient) =>
        `Reminder sent to ${recipient}: your appointment is ${daysLabel} on ${date} at ${time}.`,
      reminderAutoBadge: 'Reminder sent',
      enableBrowserAlertsBtn: 'Enable Browser Alerts',
      browserAlertsEnabled: 'Browser alerts active',
      viewAppointmentAlertBtn: 'View Appointment & Alert',
      noAppointmentsYet:
        'You have no scheduled appointments yet. Book an appointment to see the date, time, and 2-day reminder.',
      guestBookingNoticeTitle: 'An account is required to book an appointment',
      guestBookingNoticeDesc:
        'In guest mode you can browse services, dentists, and schedules, with no account or personal data linked. Create an account or sign in to schedule appointments and receive reminders.',
      guestAppointmentsEmpty:
        'Guest mode has no linked appointments or reminders. Sign up or sign in to book an appointment.',
      guestGoToAuthBtn: 'Create Account or Sign In',
      gmailConnectTitle: 'Real Gmail Appointment Reminders',
      gmailConnectDesc:
        'Connect your Google account to send appointment reminder emails directly via Gmail.',
      gmailSignInBtn: 'Sign in with Google',
      gmailConnectingBtn: 'Connecting with Google...',
      gmailConnectedBadge: (email) => `Gmail connected: ${email}`,
      gmailDisconnectBtn: 'Disconnect Gmail',
      gmailSentBadge: 'Email sent',
      gmailConfirmModalTitle: 'Confirm Gmail Reminder Email',
      gmailConfirmModalDesc:
        'Review the reminder details before sending. This email will be sent from your authorized Google account.',
      gmailSenderLabel: 'Sender account (Gmail):',
      gmailNotConnectedWarn:
        'Please sign in with Google to grant Gmail sending permission before confirming.',
      gmailToLabel: 'Recipient email:',
      gmailSubjectLabel: 'Email subject:',
      gmailBodyLabel: 'Reminder message:',
      gmailConfirmSendBtn: 'Confirm & Send Email',
      gmailSendingBtn: 'Sending email...',
      gmailEmailSubject: (date, time) =>
        `DentisFlow · Dental Appointment Reminder (${date} at ${time})`,
      gmailEmailBody: (patientName, service, dentist, date, time, countdown) =>
        `Hello ${patientName},\n\nThis is a reminder for your upcoming appointment at DentisFlow (${countdown}):\n\n• Service: ${service}\n• Dentist: ${dentist}\n• Date: ${date}\n• Time: ${time}\n\nPlease arrive 10 minutes before your scheduled time.\n\nBest regards,\nDentisFlow Dental Clinic`,
      gmailSentSuccessToast: (email) => `Reminder email sent successfully to ${email}.`,
      gmailErrorInvalidEmail: 'Please enter a valid recipient email address.',
      gmailErrorAuthExpired:
        'Your Gmail authorization expired or lacks send permission. Please sign in with Google again.',
      gmailErrorSignInFailed: 'Could not complete Google sign-in.',
      gmailErrorSendFailed: 'Could not send email via Gmail.',
    },
    clinic: {
      stageAgendaKicker: 'Schedule',
      stageAgendaTitle: 'Appointment Calendar',
      stage01Kicker: 'Stage 01',
      stage01Title: 'Pre-Consult & Waiting',
      stage02Kicker: 'Stage 02',
      stage02Title: 'Consult & Odontogram',
      stage03Kicker: 'Stage 03',
      stage03Title: 'Post-Consult & Checkout',
      stageRecordsKicker: 'Charts',
      stageRecordsTitle: 'Full Medical Records',
      stageDbKicker: 'Records',
      stageDbTitle: 'Database',
      currentLocation: 'Current location:',
      switchActivePatient: 'Switch Active Patient:',
      preModuleTitle: 'Pre-Consult Module: Intake Channels & Waiting Room',
      preModuleDesc: 'Clinical flow: Online Portal / Phone / Reception → Pre-intake forms → Patient chart → Waiting room',
      registerPatientBtn: '+ Register Patient at Reception / Phone',
      waitingRoomTitle: (count) => `Live Waiting Room Monitor (${count} patients)`,
      waitingRoomDesc: 'Patients who completed their pre-intake form and are ready for the dental chair',
      reasonPrefix: 'Reason:',
      evalConsult: 'Evaluation visit',
      preFormDone: '✓ Pre-intake form completed',
      painBadge: (level) => `Pain ${level}/10`,
      callToBoxBtn: 'Call to Chair',
      dailyScheduleTitle: 'Today’s Appointment Schedule (November 5, 2026)',
      colTime: 'Time',
      colPatient: 'Patient',
      colService: 'Treatment / Service',
      colDentist: 'Dentist',
      colChannel: 'Intake Channel',
      colStatus: 'Status',
      colAction: 'Action',
      viewRecordBtn: 'Open Chart',
      boxAttentionTitle: (name) => `Chairside Clinical Care: ${name}`,
      boxAttentionDesc: 'Clinical flow: Nursing → Vitals & Exam → Medical History → Odontogram → Diagnosis → Treatment Plan',
      finishToPostBtn: 'Finish Consult & Move to Post-Consult',
      vitalsTitle: 'Vital Signs & Triage (Nursing)',
      vitalBp: 'Blood Pressure (mmHg)',
      vitalHr: 'Heart Rate (bpm)',
      vitalO2: 'O2 Saturation (%)',
      vitalTemp: 'Temperature (°C)',
      vitalsOkNote: 'Hemodynamic status suitable for local dental procedures.',
      medicalHistoryAlertsTitle: 'Medical History & Clinical Alerts',
      recordPrefix: 'Chart',
      knownAllergies: 'Known Allergies:',
      noKnownAllergies: 'No known drug allergies reported.',
      systemicDiseases: 'Systemic Conditions:',
      noneReported: 'None reported.',
      preIntakeReason: 'Reason for Visit (Pre-Intake):',
      painShort: 'Pain:',
      bleedingShort: 'Bleeding:',
      sensitivityShort: 'Sensitivity:',
      sessionOdontogramTitle: 'Session Interactive Odontogram',
      sessionOdontogramDesc: 'Click tooth surfaces to log caries, fillings, crowns, or extractions in real time.',
      diagnosisTitle: 'Dental Diagnosis (ICD-10)',
      primaryDiagnosis: 'Primary Diagnosis:',
      diagnosisOptions: [
        { value: 'K02.1 Caries de la dentina', label: 'K02.1 Dental caries into dentin' },
        { value: 'K04.0 Pulpitis irreversible aguda', label: 'K04.0 Acute irreversible pulpitis' },
        { value: 'K05.1 Gingivitis crónica marginal', label: 'K05.1 Chronic marginal gingivitis' },
        { value: 'K05.3 Periodontitis crónica generalizada', label: 'K05.3 Generalized chronic periodontitis' },
        { value: 'K07.2 Anomalías de la relación maxilomandibular', label: 'K07.2 Class II dental malocclusion' },
        { value: 'K08.1 Pérdida de dientes por traumatismo / extracción', label: 'K08.1 Partial edentulism' },
        { value: 'G47.63 Bruxismo nocturno', label: 'G47.63 Nocturnal bruxism with occlusal wear' },
      ],
      examNotesLabel: 'Clinical Examination & Inspection Notes:',
      examNotesPlaceholder: 'Detail gingival findings, soft tissues, tooth mobility, periodontal pocket depth...',
      addPlanTitle: 'Add Procedure to Treatment Plan',
      toothFdiLabel: 'Tooth Number (FDI)',
      estCostLabel: 'Estimated Cost (€)',
      procedureLabel: 'Procedure',
      priorityLabel: 'Priority:',
      addToPlanBtn: '+ Add to Plan',
      postModuleTitle: 'Post-Consult Module: Checkout & Clinical Documents',
      postModuleDesc: 'Post-consult workflow: Referrals · Prescriptions · Radiographs · Follow-up visits · Billing · Surveys',
      checkoutBillingBtn: 'Checkout & Billing',
      rxCardTitle: 'Medical Prescriptions',
      rxCountDesc: (count) => `${count} prescription(s) issued in record.`,
      issuePrintRxBtn: '+ Issue / Print Prescription',
      xrayCardTitle: 'Radiographic Exams',
      xrayCountDesc: (count) => `${count} radiographic study(ies) on file.`,
      openXrayViewerBtn: 'Open X-Ray Viewer',
      followUpTitle: 'Follow-Up Visits',
      followUpDesc: 'Schedule post-op checkup or next treatment phase.',
      suggestedNextApt: 'Suggested next visit:',
      qualitySurveysTitle: 'Quality Surveys',
      avgNps: 'Clinic average NPS:',
      surveyCompleted: '✓ Survey completed',
      surveyPending: 'Pending patient response',
      newInterconsultTitle: 'New Specialist Referral',
      targetSpecialty: 'Target Specialty:',
      specialties: [
        { value: 'Cirugía Maxilofacial', label: 'Maxillofacial Surgery (Complex extractions, cysts)' },
        { value: 'Ortodoncia & Oclusión', label: 'Orthodontics & Occlusion (Aligners, braces)' },
        { value: 'Periodoncia & Implantes', label: 'Periodontics & Implants (Mucogingival surgery)' },
        { value: 'Endodoncia Avanzada', label: 'Advanced Endodontics (Microscopy, retreatment)' },
      ],
      interReason: 'Reason for Referral:',
      interReasonPlaceholder: 'E.g.: Evaluation of impacted third molar 18...',
      interSummary: 'Clinical Summary for Specialist:',
      interSummaryPlaceholder: 'Detail relevant medical history and radiographic findings...',
      registerInterBtn: 'Register Referral',
      activeInterconsults: (count) => `Active Referrals (${count})`,
      referredBy: 'Referred by:',
      noInterconsults: 'No pending referrals for this patient.',
      searchPatientsPlaceholder: 'Search patient by full name, ID, or record number (e.g. EXP-2026-041)...',
      recordsFound: (count) => `${count} chart(s) found`,
      globalRegistryTitle: 'General Dental Medical Records Registry',
      colRecordNum: 'Record No.',
      colCriticalAllergies: 'Critical Allergies',
      colConsults: 'Visits',
      openRecordBtn: 'Open Chart',
      fullRecordTitle: (name, rec) => `Full Chart: ${name} (${rec})`,
      birthPrefix: 'DOB:',
      odontogramStatusLabel: 'Odontogram Dental Status:',
      newPatientModalTitle: 'New Patient Registration',
      newPatientModalDesc: 'Walk-in reception or phone intake registration',
      closeNewPatientAria: 'Close new patient modal',
      intakeChannelLabel: 'Intake Channel:',
      clinicReception: 'Clinic Reception',
      phoneCall: 'Phone Call',
      fullNamePh: 'E.g.: Laura Domínguez Castro',
      noInsuranceOption: 'Private Pay (No insurance)',
      reasonQuickReasons: [
        'General Dental Checkup',
        'Acute pain / Emergency',
        'Deep cleaning (Prophylaxis)',
        'Review & quote',
      ],
      reasonPh: 'E.g.: General dental checkup, premolar pain...',
      registerWaitingRoomBtn: 'Register & Move to Waiting Room',
    },
    calendar: {
      title: 'Appointment Calendar & Medical Schedule',
      subtitle: '· Scheduled & completed appointments with exact timestamps',
      desc: 'Review upcoming appointments, completed visits, and exact chairside hours.',
      filterByDoctor: 'Filter by Doctor:',
      allDentistsOption: 'All Dentists (Full Clinic)',
      totalAppointments: 'Total Appointments',
      totalAppointmentsSub: 'History and active schedule',
      upcomingAppointments: 'Upcoming (To Attend)',
      upcomingAppointmentsSub: 'Scheduled for today and upcoming dates',
      completedAppointments: 'Completed Visits',
      completedAppointmentsSub: 'Finished consultations and treatments',
      prevMonth: 'Previous month',
      nextMonth: 'Next month',
      todayBtn: 'Today (Nov 12)',
      monthView: 'Month View',
      listView: 'List / History View',
      months: [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December',
      ],
      weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      aptCount: (c) => `${c} apt${c > 1 ? 's' : ''}`,
      moreCount: (c) => `+${c} more`,
      statusLegend: 'Appointment States:',
      legendCompleted: 'Completed',
      legendInCare: 'In chair now',
      legendWaiting: 'In waiting room',
      legendScheduled: 'Scheduled (Upcoming)',
      selectedDayAgenda: 'Selected Day Agenda',
      appointmentsChip: (c) => `${c} Apt(s)`,
      doneBadge: '✓ Completed',
      markDoneBtn: 'Mark Done',
      noAptsForDay: (date) => `No appointments recorded for ${date}.`,
      selectAnotherDay: 'Select another day on the grid to inspect its appointments.',
      exactTimeNote: 'Exact-time scheduling',
      listTitle: 'Chronological Appointment History (Completed & Upcoming)',
      listDesc: 'Inspect exact time, patient, assigned dentist, and current care status.',
      filterLabel: 'Filter:',
      filterAll: (n) => `All (${n})`,
      filterUpcoming: (n) => `Upcoming (${n})`,
      filterCompleted: (n) => `Done (${n})`,
      colDateTime: 'Date & Exact Time',
      colTreatmentCheckup: 'Treatment / Checkup',
      colDuration: 'Duration',
      colClassification: 'Classification',
      badgeDone: '✓ Completed',
      badgeScheduled: '🕒 Scheduled',
      shortRecordBtn: 'Chart',
      markDoneTitle: 'Mark as completed',
    },
    database: {
      kpiPatients: 'Registered Patients',
      kpiPatientsSub: 'Active clinical charts',
      kpiAppointments: 'Scheduled Appointments',
      kpiAppointmentsSub: (done, upcoming) => `${done} completed · ${upcoming} upcoming`,
      kpiTreatments: 'Planned Treatments',
      kpiTreatmentsSub: 'Dental procedures',
      kpiStorage: 'Active Storage',
      storageSupabase: 'Supabase PostgreSQL',
      storageLocal: 'Browser (Local)',
      storageSupabaseSub: 'Cloud sync ready',
      storageLocalSub: 'Configure in Supabase tab',
      closeBannerAria: 'Dismiss notice',
      tabPatients: (n) => `Patients Table (${n})`,
      tabAppointments: (n) => `Appointments Table (${n})`,
      tabCloud: 'Supabase & Backups',
      jsonBackupBtn: 'JSON Backup',
      newPatientBtn: 'New Patient',
      searchPatientsPlaceholder: 'Search by name, record no., ID, phone, or insurance...',
      allStatuses: 'All statuses',
      exportCsvBtn: 'Export CSV',
      colContact: 'Contact',
      colClinicalStatus: 'Clinical Status',
      colRecords: 'Records',
      colActions: 'Actions',
      consShort: 'visits',
      tratShort: 'tx',
      openInDoctorTooltip: 'Open chart in Doctor View',
      recordBtn: 'Chart',
      deletePatientMinTooltip: 'At least one patient must remain',
      deletePatientTooltip: 'Delete patient',
      noPatientsFound: 'No patients found',
      noPatientsHint: 'Adjust search filters or register a new patient.',
      searchAptsPlaceholder: 'Search appointment by patient, doctor, service, or date...',
      colDateTime: 'Date / Time',
      noAptsFound: 'No appointments found',
      noAptsHint: 'Try a different search term or status filter.',
      supabaseTitle: 'Supabase Connection (PostgreSQL)',
      connectedBadge: 'Connected',
      localBadge: 'Local mode',
      projectUrlLabel: 'Project URL (from Project Settings → Data API)',
      anonKeyLabel: 'Anon / Public Key (from Project Settings → API Keys)',
      testingBtn: 'Testing...',
      saveTestBtn: 'Save & Test Connection',
      syncingBtn: 'Syncing...',
      uploadCurrentBtn: 'Upload Current Data',
      disconnectBtn: 'Disconnect',
      localBackupTitle: 'Local Backup & Restore',
      localBackupDesc: 'Export all clinic data as JSON or restore a previous backup file.',
      downloadJsonBtn: 'Download JSON Backup',
      importJsonBtn: 'Import JSON',
      confirmResetBtn: 'Confirm Reset',
      resetSampleBtn: 'Reset Sample Data',
      sqlScriptTitle: 'Supabase SQL Script',
      sqlScriptDesc: 'Copy and run this script in your Supabase project SQL Editor.',
      copiedBtn: 'Copied',
      copySqlBtn: 'Copy SQL',
      modalTitle: 'Register New Patient in Database',
      assignedDentistLabel: 'Assigned Dentist',
      savePatientBtn: 'Save Patient',
      feedbackPatientAdded: (name, rec) => `Patient ${name} (${rec}) added to database.`,
      feedbackPatientsCsv: 'Patients CSV file downloaded successfully.',
      feedbackAptsCsv: 'Appointments CSV file downloaded successfully.',
      feedbackJsonExported: 'Full JSON backup downloaded successfully.',
      feedbackJsonInvalid: 'The JSON file does not contain valid patients and appointments fields.',
      feedbackJsonLoaded: (pats, apts) => `Backup imported: ${pats} patients and ${apts} appointments loaded.`,
      feedbackJsonReadError: 'Could not read JSON file. Please verify valid JSON syntax.',
      feedbackTestingConn: 'Testing connection to Supabase PostgreSQL...',
      feedbackPatientDeleted: (name) => `Patient ${name} removed from registry.`,
      feedbackAptDeleted: (name, date) => `Appointment for ${name} (${date}) deleted.`,
      feedbackSupabaseDisconnected: 'Supabase disconnected. Local browser storage remains active.',
      feedbackSampleRestored: 'Initial sample clinic data restored.',
    },
    odontogram: {
      title: 'Digital FDI Odontogram (2-Digit International System)',
      subtitle: '· 32 Permanent Teeth',
      readOnlyBadge: 'View Mode (Read Only)',
      toolPaletteLabel: 'Marking Tool:',
      q1Label: 'Quadrant 1 (Upper Right - Buccal)',
      upperArchLabel: 'Upper Arch',
      q2Label: 'Quadrant 2 (Upper Left - Buccal)',
      q4Label: 'Quadrant 4 (Lower Right - Lingual)',
      lowerArchLabel: 'Lower Arch',
      q3Label: 'Quadrant 3 (Lower Left - Lingual)',
      q1Name: 'Upper Right',
      q2Name: 'Upper Left',
      q3Name: 'Lower Left',
      q4Name: 'Lower Right',
      surfacesWithFindings: 'Surfaces with findings:',
      allSurfacesHealthy: 'All surfaces healthy',
      markAbsentBtn: 'Mark Missing / Extracted',
      implantBtn: 'Implant',
      endoBtn: 'Root Canal',
      clearHealthyBtn: 'Clear / Healthy',
      noteLabel: (id) => `Clinical note for Tooth ${id}:`,
      notePlaceholder: 'E.g.: Distal interproximal caries, cold sensitivity, evaluate crown...',
      legendTitle: 'Legend:',
      legendCaries: 'Caries',
      legendFilling: 'Filling / Composite',
      legendCrown: 'Crown',
      legendEndo: 'Root Canal',
      legendImplant: 'Implant',
      legendAbsent: 'Missing',
      legendSealant: 'Sealant',
      toothVoicePrefix: 'Tooth',
      conditionVoicePrefix: 'condition',
      surfacesVoicePrefix: 'surfaces:',
      healthyToothVoice: 'healthy',
      toolVoicePrefix: 'Tool',
      selectedVoiceSuffix: 'selected',
    },
    modals: {
      rxTitleExisting: 'Dental Medical Prescription',
      rxTitleNew: 'New Official Dental Prescription',
      closeRxAria: 'Close prescription',
      allergyWarningTitle: 'Patient Allergy Medical Alert!',
      allergyWarningDesc: 'Avoid prescribing these active ingredients.',
      clinicLetterhead: 'DENTISFLOW DENTAL CLINIC',
      clinicSubtitle: 'Advanced Comprehensive Dentistry & Surgery Center',
      rxDocType: 'Dental Medical Prescription',
      folioPrefix: 'Ref:',
      rxPatientLabel: 'Patient',
      rxIdLabel: 'ID / Passport',
      rxRecordLabel: 'Chart No.',
      rxAllergiesLabel: 'Allergies',
      noKnownAllergies: 'None known',
      rxHeading: 'Pharmacological Prescription',
      doseFreqLabel: 'Dosage / Frequency:',
      durationLabel: 'Duration:',
      indicationsLabel: 'Instructions:',
      removeMedTooltip: 'Remove medication',
      generalCareHeading: 'General Care & Instructions:',
      legalNote: '* Valid medical-legal document for pharmacy dispensing.',
      dentistTitleLicense: 'Dentist · Lic. COP-18492',
      quickAddTitle: 'Add Medication from Quick Catalog',
      selectMedPlaceholder: '-- Select preconfigured dental medication --',
      addToRxBtn: 'Add to Prescription',
      extraIndicationsLabel: 'Additional instructions for the patient:',
      saveToRecordBtn: 'Save to Patient Chart',
      invoiceTitle: 'Checkout & Visit Billing',
      closeInvoiceAria: 'Close billing',
      fiscalReceipt: 'TAX RECEIPT',
      holderLabel: 'Account Holder',
      coverageLabel: 'Dental Coverage',
      colConcept: 'Concept / Procedure',
      colQty: 'Qty',
      colPrice: 'Price',
      colTotal: 'Total',
      subtotalLabel: 'Procedures subtotal:',
      insuranceDiscountLabel: (pct) => `Insurance Coverage (${pct}%):`,
      totalToPayLabel: 'Total Due:',
      paymentMethodLabel: 'Selected Payment Method:',
      copayLabel: 'Insurance Copay / Discount:',
      cov0: '0% (Private)',
      cov30: '30% (Standard Policy)',
      cov100: '100% (Full Coverage)',
      paymentSuccess: 'Payment Recorded Successfully!',
      registerPaymentBtn: (amount) => `Record Payment (${amount} €)`,
      defaultConsultItem: 'Dental Consultation & Diagnosis',
      surveyTitle: 'Post-Visit Satisfaction Survey',
      surveySubtitle: 'Your feedback helps us maintain the highest standard of care',
      closeSurveyAria: 'Close survey',
      surveyThanksTitle: 'Thank You for Your Feedback!',
      surveyThanksDesc: 'Your responses have been saved to your dental record and quality system.',
      q1Label: '1. How do you rate your overall experience at the clinic?',
      q2Label: '2. Dentist care and clarity',
      q3Label: '3. Appointment punctuality',
      q4Label: '4. Would you recommend DentisFlow to family and friends? (NPS)',
      npsLow: '0 = Unlikely',
      npsHigh: '10 = Definitely yes',
      commentsLabel: 'Comments or suggestions:',
      commentsPlaceholder: 'What could we improve or what did you like most?',
      skipBtn: 'Skip',
      submitSurveyBtn: 'Submit Survey',
      punctualityOpts: {
        Excelente: 'Excellent',
        Aceptable: 'Acceptable',
        'Con demora': 'Delayed',
      },
      starAria: (topic, star) => `${topic}: ${star} of 5 stars`,
      xrayTitle: 'Digital Dental X-Ray Viewer',
      closeXrayAria: 'Close X-Ray viewer',
      availableStudies: 'Available studies:',
      noStudiesLoaded: 'No radiographic studies uploaded for this patient.',
      zoomInTitle: 'Zoom in',
      zoomOutTitle: 'Zoom out',
      negativeBtn: 'Negative',
      negativeTitle: 'Invert grayscale',
      resetViewTitle: 'Reset view',
      radiologyStudyLabel: 'Radiological Study',
      unselectedStudy: 'No study selected',
      typePrefix: 'Type:',
      opticalAdjustments: 'Optical Adjustments:',
      brightnessLabel: 'Brightness',
      contrastLabel: 'Contrast',
      findingsTitle: 'Clinical Findings & Radiologic Diagnosis:',
      defaultFindings: 'No pathological findings described. Bone trabeculae within normal limits.',
      requestedByPrefix: 'Requested by:',
      closeViewerBtn: 'Close Viewer',
    },
    domain: {
      flowStatus: {
        cita_programada: 'Scheduled',
        pre_formulario_pendiente: 'Pre-form pending',
        en_sala_espera: 'Waiting room',
        en_consulta: 'In chair',
        en_post_consulta: 'Post-consult',
        completado: 'Completed',
      },
      aptStatus: {
        confirmada: 'Confirmed',
        en_sala: 'Waiting room',
        en_atencion: 'In care',
        finalizada: 'Completed',
        cancelada: 'Cancelled',
      },
      channels: {
        portal_en_linea: 'Online portal',
        llamada_telefonica: 'Phone call',
        recepcion_clinica: 'Clinic reception',
      },
      conditions: {
        sano: 'Healthy / Normal',
        caries: 'Active Caries',
        obturacion: 'Filling / Resin',
        corona: 'Prosthetic Crown',
        endodoncia: 'Root Canal',
        ausente: 'Missing / Extracted',
        implante: 'Dental Implant',
        sellador: 'Pit & Fissure Sealant',
        fractura: 'Dental Fracture',
      },
      priorities: {
        Urgente: 'Urgent',
        Alta: 'High',
        Media: 'Medium',
        Baja: 'Low',
      },
      treatmentStatuses: {
        Presupuestado: 'Quoted',
        Aprobado: 'Approved',
        'En proceso': 'In progress',
        Completado: 'Completed',
      },
      paymentMethods: {
        Tarjeta: 'Card',
        Efectivo: 'Cash',
        Transferencia: 'Transfer',
        Aseguradora: 'Insurance',
      },
      services: {
        'srv-chequeo': {
          name: 'General Dental Checkup',
          description: 'Visual exam, full teeth & gum check, comprehensive diagnosis, and no-obligation quote.',
          category: 'Checkup / Diagnosis',
        },
        'srv-1': {
          name: 'Emergency Evaluation & Diagnosis (Acute Pain)',
          description: 'Priority care for severe pain relief, fractures, or active infection.',
          category: 'Emergency',
        },
        'srv-2': {
          name: 'Deep Prophylaxis (Ultrasonic Cleaning)',
          description: 'Tartar and plaque removal plus gentle stain polishing.',
          category: 'Preventive',
        },
        'srv-3': {
          name: 'Aesthetic Composite Filling (Caries)',
          description: 'Light-cured tooth-colored resin restoration for caries removal.',
          category: 'Restorative',
        },
        'srv-4': {
          name: 'Root Canal Therapy (Single-Root)',
          description: 'Endodontic pulp treatment for anterior teeth or premolars.',
          category: 'Endodontics',
        },
        'srv-5': {
          name: 'Root Canal Therapy (Molar)',
          description: 'Specialized multi-root endodontic treatment for molars.',
          category: 'Endodontics',
        },
        'srv-6': {
          name: 'Simple Tooth Extraction',
          description: 'Removal of severely damaged or non-restorable tooth.',
          category: 'Surgery',
        },
        'srv-7': {
          name: 'Third Molar Surgery (Wisdom Tooth)',
          description: 'Surgical extraction of impacted or painful wisdom teeth.',
          category: 'Surgery',
        },
        'srv-8': {
          name: 'Clinical LED Teeth Whitening',
          description: 'High-power professional teeth brightening in a single session.',
          category: 'Aesthetics',
        },
        'srv-9': {
          name: 'Orthodontic Evaluation & Follow-Up',
          description: 'Assessment for brackets or clear aligners for teeth alignment.',
          category: 'Orthodontics',
        },
        'srv-10': {
          name: 'Metal-Free Ceramic Crown (Zirconia)',
          description: 'High-aesthetics and high-strength fixed dental crown.',
          category: 'Prosthodontics',
        },
      },
      dentists: {
        'dentist-1': {
          specialty: 'General Dentistry & Rehabilitation',
          assignedBox: 'Suite 1 - Main Chair',
        },
        'dentist-2': {
          specialty: 'Endodontics & Minor Oral Surgery',
          assignedBox: 'Suite 2 - Dental Surgery',
        },
        'dentist-3': {
          specialty: 'Orthodontics & Pediatric Dentistry',
          assignedBox: 'Suite 3 - Aesthetics & Kids',
        },
      },
    },
  },

  zh: {
    common: {
      close: '关闭',
      cancel: '取消',
      confirm: '确认',
      save: '保存',
      print: '打印',
      yes: '是',
      no: '否',
      none: '无',
      general: '常规',
      particular: '自费',
      min: '分钟',
      hrs: '时',
      toothPiece: '牙位',
      notAssigned: '未分配',
      pendingRecord: '待登记',
      noPhone: '无电话',
      noEmail: 'no-email@clinic.com',
      addressPending: '地址待登记',
    },
    header: {
      navAria: '主导航',
      patientPortalNav: '患者门户',
      clinicManagementNav: '临床管理',
      light: '浅色',
      dark: '深色',
      switchToLight: '切换为浅色主题',
      switchToDark: '切换为深色主题',
      voiceDarkActive: '当前为深色主题，点击切换为浅色主题',
      voiceLightActive: '当前为浅色主题，点击切换为深色主题',
      blindMode: '盲人模式',
      enableBlindMode: '开启语音和音效盲人辅助模式',
      disableBlindMode: '关闭语音和音效盲人辅助模式',
      voiceBlindOn: '盲人模式已开启，点击关闭声音与语音播报',
      voiceBlindOff: '盲人模式已关闭，点击开启按钮音效和语音播报',
      patientView: '患者视图',
      patientShort: '患者',
      doctorView: '医生视图',
      doctorShort: '医生',
      voicePatientPortal: '前往患者门户',
      voiceClinicManagement: '前往医生临床管理',
      voiceSwitchPatient: '切换为患者视图',
      voiceSwitchDoctor: '切换为医生视图',
      languageGroupLabel: '语言选择',
      voiceLangEs: '切换语言为西班牙语',
      voiceLangEn: '切换语言为英语',
      voiceLangZh: '切换语言为中文',
      accountAccessNav: '注册与登录',
      rolePatient: '患者',
      roleDoctor: '医生 / 诊所',
      roleGuest: '访客模式（免注册）',
      logout: '退出登录',
      voiceLogout: '退出当前账号',
      logoutGuest: '退出访客',
      voiceLogoutGuest: '退出访客体验模式',
    },
    auth: {
      badge: '安全临床访问 · 认证账号体系',
      headline: '欢迎使用 DentisFlow',
      subheadline: '请在注册模式创建您的专属账号，或输入登录信息进入个人患者门户或医生工作台。',
      tabRegister: '创建账号（注册）',
      tabLogin: '账号登录',
      registerTitle: '注册新账号',
      registerSubtitle: '请填写您的个人资料并设置密码以创建受保护的诊所账号。',
      loginTitle: '登录您的账号',
      loginSubtitle: '请输入已注册的电子邮箱和密码进行登录。',
      accountTypeLabel: '账号类型：',
      rolePatientTitle: '患者账号',
      rolePatientDesc: '在线预约、查看个人牙位图、电子处方与就诊记录',
      roleDoctorTitle: '医生 / 诊所账号',
      roleDoctorDesc: '医生排班日程、诊室接诊、全院病历与数据库管理',
      fullNameLabel: '姓名 *',
      fullNamePh: '例如：Ana Sofia Martinez',
      emailLabel: '电子邮箱 *',
      emailPh: 'you@example.com',
      passwordLabel: '密码（至少 8 位）*',
      passwordPh: '至少 8 个字符',
      confirmPasswordLabel: '确认密码 *',
      confirmPasswordPh: '请再次输入密码',
      dniLabel: '证件号',
      dniPh: '12345678-A',
      phoneLabel: '手机号码',
      phonePh: '+34 600 000 000',
      specialtyLabel: '临床专科',
      specialtyPh: '例如：综合口腔科、牙体牙髓科...',
      doctorClaimTitle: '首次诊所权限初始化',
      doctorClaimDesc: '系统尚未设置医生注册授权码，请在此设置初始授权码以保护后续医生账号注册。',
      doctorClaimLabel: '设置医生注册授权码（至少 6 位）*',
      doctorClaimPh: '创建诊所医生专用授权码',
      doctorCodeLabel: '诊所医生授权码 *',
      doctorCodePh: '输入诊所授权码',
      doctorCodeHint: '请向诊所医务主管获取授权码以激活医生账号。',
      showPasswordAria: '显示密码',
      hidePasswordAria: '隐藏密码',
      submitRegisterBtn: '创建账号并进入',
      submittingRegisterBtn: '正在创建账号...',
      submitLoginBtn: '立即登录',
      submittingLoginBtn: '正在验证凭据...',
      alreadyHaveAccount: '已有注册账号？',
      goToLoginLink: '前往登录',
      noAccountYet: '还没有账号？',
      goToRegisterLink: '前往注册模式',
      securityNote: '密码经服务器端加密存储，患者与医生权限严格隔离。',
      checkingSession: '正在验证会话...',
      quickControlsLabel: '主题与无障碍：',
      darkModeBtn: '深色模式',
      lightModeBtn: '浅色模式',
      blindModeBtn: '盲人模式',
      blindModeActiveLabel: '盲人模式已开启',
      blindModeInactiveLabel: '盲人模式',
      voiceLoggedIn: (name) => `已成功登录：${name}`,
      voiceLoggedOut: '已退出登录',
      guestBtn: '以访客身份进入',
      guestDesc: '无需注册即可浏览诊所服务、医生及排班（预约挂号需注册或登录账号）',
      guestFullName: '访客患者',
      guestBannerLabel: '访客模式（免注册 · 本地体验）',
      guestDemoReason: '体验口腔检查预约（访客模式）',
      guestVoiceEntered: '已免注册进入访客模式',
      errors: {
        INVALID_CREDENTIALS: '电子邮箱或密码不正确。',
        EMAIL_EXISTS: '该电子邮箱已注册过账号。',
        INVALID_INPUT: '请填写有效的姓名、邮箱及账号类型。',
        PASSWORD_TOO_SHORT: '密码长度至少需要 8 位字符。',
        PASSWORD_MISMATCH: '两次输入的密码不一致。',
        DOCTOR_CODE_REQUIRED: '请输入诊所医生注册授权码。',
        INVALID_DOCTOR_CODE: '诊所医生授权码不正确。',
        DOCTOR_CODE_CLAIM_REQUIRED: '请设置至少 6 位字符的医生授权码。',
        TOO_MANY_ATTEMPTS: '尝试次数过多，请稍后再试。',
        UNAUTHORIZED: '登录会话已失效，请重新登录。',
        NETWORK_ERROR: '无法连接到认证服务器，请稍后再试。',
      },
    },
    app: {
      clinicSubtitle: '数字口腔诊所',
      patientPortalActive: '患者门户已激活',
      clinicDashboardLabel: '临床控制面板',
      patientHeadline: '在线预约挂号与口腔电子病历',
      clinicHeadline: '医疗流程管理：诊前分诊、接诊与牙位图、诊后结算',
      patientBannerDesc:
        '在线预约常规口腔检查或专项治疗，填写诊前分诊表，并随时查看包含互动牙位图、电子处方与影像的个人病历。',
      clinicBannerDesc:
        '全流程临床管理：医生日程、诊前分诊、候诊室、FDI 牙面牙位图、电子处方、收费结算与数据库。',
      footerBrand: 'DentisFlow 口腔诊所',
      footerDesc: '专业口腔医疗管理平台',
      footerFdi: 'FDI 国际牙位系统',
      footerIcd: '口腔 ICD-10',
      footerGdpr: 'GDPR 与医疗数据安全',
      darkThemeEnabled: '已开启深色主题',
      lightThemeEnabled: '已开启浅色主题',
      blindModeWelcome: '盲人模式已开启。进入任何按钮或区域时，都会播放提示音并进行语音朗读。',
      blindModeDisabled: '盲人模式已关闭',
      patientViewOpened: '已打开患者门户视图',
      doctorViewOpened: '已打开医生临床管理视图',
      languageChangedMsg: '语言已切换为中文',
      bookingConfirmedVoice: (name, date, time) => `已为 ${name} 确认预约，时间为 ${date} ${time}`,
      surveySuccessVoice: '满意度问卷提交成功',
      videoKicker: '口腔科普视频 · 根管治疗与牙体修复',
      videoTitle: '视频内容解析：根管治疗与牙齿修复过程',
      videoAuthor: '医生作者：Dr. Abdom Fora',
      videoSummary:
        '本视频分步演示了口腔根管治疗（牙髓治疗）及其后的美学牙体修复流程，旨在保留因深度龋坏或感染受损的天然牙齿，避免拔牙。',
      videoStepsTitle: '视频中展示的核心诊疗步骤：',
      videoStep1Title: '1. 根管清理与消毒',
      videoStep1Desc: '清除发炎或感染的牙髓组织，并对根管内部进行彻底清洁和消毒。',
      videoStep2Title: '2. 根管严密充填（根管治疗）',
      videoStep2Desc: '使用专用材料填充并密封根管，防止细菌再次侵入引发感染。',
      videoStep3Title: '3. 牙冠修复与功能重建',
      videoStep3Desc: '利用修复材料重建牙齿外形，恢复天然牙齿的美观度、强度与正常咀嚼功能。',
      videoNote: '若您出现剧烈牙痛或冷热持续敏感，可通过线上门户预约口腔检查。',
      videoIframeTitle: '根管治疗与牙齿修复视频 - Dr. Abdom Fora',
    },
    patient: {
      dniLabel: '证件号',
      phoneLabel: '电话',
      insuranceLabel: '医保',
      viewAsPatient: '切换患者档案：',
      tabBook: '在线预约挂号',
      tabHistory: '我的病历与牙位图',
      tabAppointments: '我的预约',
      tabPrescriptions: '我的电子处方',
      tabXrays: '我的口腔影像',
      bookingSuccessTitle: '预约挂号成功！',
      bookingSuccessDesc: '您的预约已录入临床系统，个人资料与诊前医疗问卷已同步关联至您的病历。',
      bookingCode: '预约编号：',
      bookingService: '诊疗项目：',
      bookingDentist: '主治医生：',
      bookingDateTime: '日期与时间：',
      bookingChannel: '预约渠道：',
      bookingChannelOnlineComplete: '在线门户（已完成诊前评估）',
      atTime: '于',
      bookAnother: '继续预约其他时间',
      viewInMyAppointments: '在“我的预约”中查看',
      galleryAria: '诊所环境展示',
      galleryHeroTitle: '现代化口腔诊疗环境',
      galleryHeroSubtitle: '自然采光诊室、3D 口内扫描仪与舒缓安静的就诊体验。',
      galleryHeroVoice: '放大查看现代化口腔诊疗环境图片',
      galleryHeroAlt: 'DentisFlow 自然采光现代化口腔诊室',
      galleryHeroFallback: 'DentisFlow 诊所设施',
      galleryHeroKicker: '口腔诊所 · 自然采光 · 数字化设备',
      galleryHeroCardTitle: '为您打造的安心诊疗空间',
      galleryHeroCardDesc: '人体工学牙椅、宁静氛围以及从进门开始的贴心照护。',
      galleryCheckupVoice: '选择全面检查与分步讲解服务',
      galleryCheckupAlt: '牙医借助牙齿模型为患者耐心讲解口腔诊断',
      galleryCheckupFallback: '贴心口腔检查',
      galleryCheckupKicker: '首次就诊 · 清晰诊断',
      galleryCheckupTitle: '口腔检查与分步讲解',
      galleryCheckupDesc: '在开始任何治疗前，我们都会细致检查并解答您的所有疑问。',
      galleryCheckupSelected: '已选择常规检查',
      galleryCheckupSelect: '选择常规口腔检查',
      galleryTechVoice: '选择数字化舒适洁牙服务',
      galleryTechAlt: '3D 口内扫描仪与无菌口腔器械',
      galleryTechFallback: '3D 数字化口腔技术',
      galleryTechKicker: '3D 扫描 · 专业洁牙',
      galleryTechTitle: '舒适无痛的数字化技术',
      galleryTechDesc: '精准数字扫描搭配轻柔超声波洁牙，悉心呵护您的牙釉质。',
      galleryTechSelected: '已选择洁牙服务',
      galleryTechSelect: '选择超声波洁牙',
      step1Title: '选择就诊原因 / 所需治疗项目',
      step1Hint: '首次就诊或不确定项目？推荐：常规口腔全面检查',
      popularCheckupTitle: '普通门诊 / 常规口腔检查',
      popularBadge: '热门首选',
      popularCheckupDesc:
        '牙齿不适、疼痛或想让医生全面检查一下口腔状况？包含完整检查、互动牙位图诊断及透明治疗方案说明，无任何强制消费。',
      popularSelected: '✓ 已选择',
      popularChoose: '选择常规检查',
      orChooseSpecific: '如果您已明确所需的治疗项目，也可直接选择以下服务：',
      step2Title: '选择您的口腔医生',
      step3Title: '选择就诊日期与时段',
      bookingDateLabel: '预约日期：',
      availableSlotsFor: (name) => `${name} 的可预约时段：`,
      slotVoice: (time) => `时段 ${time}`,
      preliminarySummary: '预约摘要预览：',
      summarySentence: (srv, date, time, dentist) =>
        `已选 ${srv}，时间 ${date} ${time}，医生 ${dentist}。`,
      step4Title: '诊前医疗问卷与分诊信息',
      step4Badge: '临床分诊与知情同意',
      fullNameReq: '姓名 *',
      dniReq: '身份证 / 护照号 *',
      phoneReq: '手机号码 *',
      emailReq: '电子邮箱 *',
      mainSymptomLabel: '本次就诊的主要原因或症状：',
      quickChipHint: '可直接填写，或点击下方常见症状快速填入：',
      symptomChips: [
        { label: '🔍 常规口腔检查', clean: '常规口腔检查' },
        { label: '🦷 咀嚼或咬合时疼痛不适', clean: '咀嚼或咬合时疼痛不适' },
        { label: '❄️ 对冷热或甜食敏感', clean: '对冷热或甜食敏感' },
        { label: '🩸 牙龈出血或肿胀', clean: '牙龈出血或肿胀' },
        { label: '💥 牙齿缺损或补牙材料脱落', clean: '牙齿缺损或补牙材料脱落' },
        { label: '📋 全面诊断与费用预算', clean: '全面诊断与费用预算' },
      ],
      symptomPlaceholder: '请简要描述您的不适症状（例如：右侧磨牙咬合痛、例行检查、治疗咨询等）',
      painSliderLabel: '当前疼痛程度（0 至 10 级）：',
      painNone: '无痛',
      painMild: '轻度',
      painModerate: '中度',
      painSevere: '重度',
      bleedingGumsQ: '刷牙时牙龈是否出血？',
      toothSensitivityQ: '是否对冷热敏感？',
      anestheticReactionQ: '既往对麻药是否有不良反应？',
      allergiesLabel: '药物或材料过敏史（青霉素、乳胶、止痛药等）：',
      allergiesPlaceholder: '如有过敏请填写，无过敏可留空',
      consentText: '我已阅读并同意口腔诊疗知情同意书，并授权诊所依据医疗数据保护法规处理我的健康档案。',
      confirmBookingBtn: '确认并提交在线预约',
      criticalAlertsTitle: '已记录的重要医疗警示',
      allergiesPrefix: '过敏史：',
      diseasesPrefix: '既往病史：',
      bruxismPrefix: '磨牙症：',
      bruxismYes: '是（佩戴夜磨牙垫）',
      clinicalOdontogramTitle: '患者临床牙位图',
      lastUpdate: '最近更新：',
      initialRecord: '初始建档',
      treatmentPlanTitle: '口腔治疗计划',
      proceduresCompleted: (done, total) => `已完成 ${done} / ${total} 项治疗`,
      colProcedure: '治疗项目',
      colTooth: '牙位',
      colCategory: '分类',
      colPriority: '优先级',
      colEstCost: '预估费用',
      colStatus: '状态',
      noPlannedTreatments: '暂无进行中的治疗计划。',
      evolutionHistoryTitle: '病程记录与历史接诊',
      bpShort: '血压：',
      hrShort: '心率：',
      o2Short: '血氧：',
      tempShort: '体温：',
      diagnosisPrefix: '临床诊断：',
      examSummaryPrefix: '检查与进展：',
      nextStepsPrefix: '后续建议：',
      noPreviousConsults: '该患者暂无历史就诊记录，首次接诊后将生成病历。',
      myAppointmentsTitle: '患者预约记录',
      newAppointmentBtn: '+ 新建预约',
      doctorPrefix: '医生：',
      channelPrefix: '渠道：',
      rateCareBtn: '评价本次就诊',
      myPrescriptionsTitle: '已开具的医疗处方',
      validForPharmacy: '药房取药有效',
      rxNumber: '处方 #',
      datePrefix: '日期：',
      dosePrefix: '用法用量：',
      indicationPrefix: '医嘱说明：',
      viewPrintRx: '查看完整处方 / 打印',
      noPrescriptions: '暂无已开具的处方记录。',
      myXraysTitle: '口腔放射影像与断层扫描',
      highResViewer: '高清阅片器',
      openInViewer: '在临床阅片器中打开',
      noXrays: '暂无上传的影像检查资料。',
      closeExpandedAria: '关闭放大视图',
      reminderBannerTitle: '预约提醒通知',
      reminderInTwoDays: (date, time) =>
        `您的预约将在 2 天后到来（${date} ${time}）。`,
      reminderTomorrow: (date, time) =>
        `您的预约在明天（${date} ${time}）。`,
      reminderToday: (date, time) =>
        `您的预约在今天（${date} ${time}）。`,
      reminderUpcomingScheduled: (days, date, time) =>
        `您的预约将在 ${days} 天后到来（${date} ${time}）。`,
      reminderCountdownTwoDays: '2 天后',
      reminderCountdownTomorrow: '明天',
      reminderCountdownToday: '今天',
      reminderCountdownDays: (days) => `${days} 天后`,
      reminderScheduledLabel: (reminderDate, aptDate, time) =>
        `已排期提前 2 天提醒（${reminderDate}）：预约时间 ${aptDate} ${time}。`,
      sendReminderBtn: '发送预约提醒（提前 2 天）',
      resendReminderBtn: '重新发送预约提醒',
      reminderSentTitle: '预约提醒已发送',
      reminderSentMessage: (daysLabel, date, time, recipient) =>
        `已向 ${recipient} 发送提醒：您的预约将于${daysLabel}（${date} ${time}）开始。`,
      reminderAutoBadge: '已发送提醒',
      enableBrowserAlertsBtn: '开启浏览器提醒',
      browserAlertsEnabled: '浏览器提醒已开启',
      viewAppointmentAlertBtn: '查看预约与提醒',
      noAppointmentsYet: '您目前还没有已预约的就诊记录，预约后将显示日期、时间并在提前 2 天发送提醒。',
      guestBookingNoticeTitle: '需要账号才能正式预约挂号',
      guestBookingNoticeDesc:
        '访客模式未绑定任何个人账号或预约记录，您可以自由浏览诊疗项目、医生信息与时段。如需预约挂号及接收提前提醒，请注册或登录账号。',
      guestAppointmentsEmpty:
        '访客模式未关联任何预约或提醒记录。请先注册或登录账号后再进行预约。',
      guestGoToAuthBtn: '注册或登录账号',
      gmailConnectTitle: '通过 Gmail 发送真实邮件提醒',
      gmailConnectDesc:
        '绑定您的 Google 账号，即可通过 Gmail 直接发送预约提醒邮件。',
      gmailSignInBtn: 'Sign in with Google',
      gmailConnectingBtn: '正在连接 Google...',
      gmailConnectedBadge: (email) => `已连接 Gmail：${email}`,
      gmailDisconnectBtn: '断开 Gmail',
      gmailSentBadge: '邮件已发送',
      gmailConfirmModalTitle: '确认通过 Gmail 发送提醒邮件',
      gmailConfirmModalDesc:
        '发送前请核对收件人与提醒内容。邮件将通过您授权的 Google 账号发出。',
      gmailSenderLabel: '发件账号 (Gmail)：',
      gmailNotConnectedWarn:
        '确认发送前，请先登录 Google 并授予 Gmail 发送权限。',
      gmailToLabel: '收件人邮箱：',
      gmailSubjectLabel: '邮件主题：',
      gmailBodyLabel: '提醒正文：',
      gmailConfirmSendBtn: '确认并发送邮件',
      gmailSendingBtn: '正在发送邮件...',
      gmailEmailSubject: (date, time) =>
        `DentisFlow · 口腔就诊预约提醒（${date} ${time}）`,
      gmailEmailBody: (patientName, service, dentist, date, time, countdown) =>
        `您好 ${patientName}：\n\n提醒您即将在 DentisFlow 就诊（${countdown}）：\n\n• 诊疗项目：${service}\n• 主治医生：${dentist}\n• 就诊日期：${date}\n• 就诊时间：${time}\n\n请提前 10 分钟到达诊所。\n\n此致\nDentisFlow 口腔诊所`,
      gmailSentSuccessToast: (email) => `预约提醒邮件已成功发送至 ${email}。`,
      gmailErrorInvalidEmail: '请输入有效的收件人电子邮箱地址。',
      gmailErrorAuthExpired:
        'Gmail 授权已过期或缺少发送权限，请重新使用 Google 登录。',
      gmailErrorSignInFailed: '未能完成 Google 登录授权。',
      gmailErrorSendFailed: '通过 Gmail 发送邮件失败。',
    },
    clinic: {
      stageAgendaKicker: '日程',
      stageAgendaTitle: '预约日历',
      stage01Kicker: '阶段 01',
      stage01Title: '诊前与候诊',
      stage02Kicker: '阶段 02',
      stage02Title: '接诊与牙位图',
      stage03Kicker: '阶段 03',
      stage03Title: '诊后与结算',
      stageRecordsKicker: '病历库',
      stageRecordsTitle: '全部临床病历',
      stageDbKicker: '数据',
      stageDbTitle: '数据库管理',
      currentLocation: '当前位置：',
      switchActivePatient: '切换当前患者：',
      preModuleTitle: '诊前模块：预约渠道与候诊室管理',
      preModuleDesc: '临床流程：在线门户 / 电话 / 前台 → 诊前问卷 → 患者建档 → 候诊室',
      registerPatientBtn: '+ 前台 / 电话登记新患者',
      waitingRoomTitle: (count) => `实时候诊队列（${count} 位患者）`,
      waitingRoomDesc: '已完成诊前问卷并准备进入诊室治疗的患者',
      reasonPrefix: '主诉：',
      evalConsult: '常规评估咨询',
      preFormDone: '✓ 已完成诊前问卷',
      painBadge: (level) => `疼痛 ${level}/10`,
      callToBoxBtn: '呼叫进入诊室',
      dailyScheduleTitle: '当日预约排班（2026年11月5日）',
      colTime: '时间',
      colPatient: '患者',
      colService: '诊疗项目',
      colDentist: '医生',
      colChannel: '来源渠道',
      colStatus: '状态',
      colAction: '操作',
      viewRecordBtn: '查看病历',
      boxAttentionTitle: (name) => `诊室椅旁接诊：${name}`,
      boxAttentionDesc: '接诊流程：护理分诊 → 生命体征与检查 → 既往病史 → 牙位图 → 诊断 → 治疗计划',
      finishToPostBtn: '结束接诊并转入诊后流程',
      vitalsTitle: '生命体征与分诊（护理）',
      vitalBp: '血压 (mmHg)',
      vitalHr: '心率 (bpm)',
      vitalO2: '血氧饱和度 (%)',
      vitalTemp: '体温 (°C)',
      vitalsOkNote: '血流动力学指标稳定，适合开展局部口腔治疗。',
      medicalHistoryAlertsTitle: '既往病史与临床警示',
      recordPrefix: '病历号',
      knownAllergies: '已知过敏史：',
      noKnownAllergies: '未申报药物过敏史。',
      systemicDiseases: '系统性疾病：',
      noneReported: '无明显异常报告。',
      preIntakeReason: '诊前主诉：',
      painShort: '疼痛：',
      bleedingShort: '出血：',
      sensitivityShort: '敏感：',
      sessionOdontogramTitle: '本次接诊互动牙位图',
      sessionOdontogramDesc: '点击牙面即可实时记录龋坏、充填、全冠或拔除等临床状态。',
      diagnosisTitle: '口腔诊断 (ICD-10)',
      primaryDiagnosis: '主要诊断：',
      diagnosisOptions: [
        { value: 'K02.1 Caries de la dentina', label: 'K02.1 牙本质龋' },
        { value: 'K04.0 Pulpitis irreversible aguda', label: 'K04.0 急性不可逆性牙髓炎' },
        { value: 'K05.1 Gingivitis crónica marginal', label: 'K05.1 慢性边缘性龈炎' },
        { value: 'K05.3 Periodontitis crónica generalizada', label: 'K05.3 广泛型慢性牙周炎' },
        { value: 'K07.2 Anomalías de la relación maxilomandibular', label: 'K07.2 II 类错牙合畸形' },
        { value: 'K08.1 Pérdida de dientes por traumatismo / extracción', label: 'K08.1 部分牙列缺损' },
        { value: 'G47.63 Bruxismo nocturno', label: 'G47.63 夜磨牙症伴咬合面磨耗' },
      ],
      examNotesLabel: '口腔检查与视诊记录：',
      examNotesPlaceholder: '请详细描述牙龈状况、软组织、牙齿松动度、牙周袋深度等...',
      addPlanTitle: '添加治疗计划项目',
      toothFdiLabel: '牙位编号 (FDI)',
      estCostLabel: '预估费用 (€)',
      procedureLabel: '治疗项目',
      priorityLabel: '优先级：',
      addToPlanBtn: '+ 加入治疗计划',
      postModuleTitle: '诊后模块：离院结算与临床文书',
      postModuleDesc: '诊后流程：专科会诊转诊 · 电子处方 · 影像检查 · 复诊安排 · 收费结算 · 满意度评价',
      checkoutBillingBtn: '离院与收费结算',
      rxCardTitle: '医疗处方',
      rxCountDesc: (count) => `病历中已开具 ${count} 份处方。`,
      issuePrintRxBtn: '+ 开具 / 打印处方',
      xrayCardTitle: '影像学检查',
      xrayCountDesc: (count) => `档案中共有 ${count} 份放射影像。`,
      openXrayViewerBtn: '打开影像阅片器',
      followUpTitle: '复诊安排',
      followUpDesc: '安排术后复查或下一阶段治疗预约。',
      suggestedNextApt: '建议下次复诊：',
      qualitySurveysTitle: '服务质量评价',
      avgNps: '诊所平均 NPS：',
      surveyCompleted: '✓ 患者已完成评价',
      surveyPending: '等待患者填写评价',
      newInterconsultTitle: '新建专科会诊 / 转诊',
      targetSpecialty: '目标专科：',
      specialties: [
        { value: 'Cirugía Maxilofacial', label: '口腔颌面外科（复杂拔牙、囊肿）' },
        { value: 'Ortodoncia & Oclusión', label: '口腔正畸科（隐形矫治、托槽）' },
        { value: 'Periodoncia & Implantes', label: '牙周与种植科（牙周手术、种植）' },
        { value: 'Endodoncia Avanzada', label: '显微根管专科（疑难根管再治疗）' },
      ],
      interReason: '会诊 / 转诊原因：',
      interReasonPlaceholder: '例如：18号阻生智齿拔除评估...',
      interSummary: '专科会诊摘要：',
      interSummaryPlaceholder: '填写相关病史及影像学发现...',
      registerInterBtn: '提交转诊记录',
      activeInterconsults: (count) => `进行中的转诊 (${count})`,
      referredBy: '转诊科室：',
      noInterconsults: '该患者暂无待处理的转诊记录。',
      searchPatientsPlaceholder: '按患者姓名、证件号或病历号（如 EXP-2026-041）搜索...',
      recordsFound: (count) => `共找到 ${count} 份病历`,
      globalRegistryTitle: '口腔临床电子病历总览',
      colRecordNum: '病历号',
      colCriticalAllergies: '高危过敏',
      colConsults: '就诊次数',
      openRecordBtn: '打开病历',
      fullRecordTitle: (name, rec) => `完整电子病历：${name} (${rec})`,
      birthPrefix: '出生日期：',
      odontogramStatusLabel: '牙位图临床状态：',
      newPatientModalTitle: '登记新患者',
      newPatientModalDesc: '前台现场登记或电话预约建档',
      closeNewPatientAria: '关闭新患者弹窗',
      intakeChannelLabel: '登记渠道：',
      clinicReception: '诊所前台',
      phoneCall: '电话预约',
      fullNamePh: '例如：Laura Domínguez Castro',
      noInsuranceOption: '自费（无保险）',
      reasonQuickReasons: ['常规口腔检查', '急性牙痛 / 急诊', '深度洁牙（洗牙）', '复查与费用咨询'],
      reasonPh: '例如：常规口腔检查、前磨牙疼痛...',
      registerWaitingRoomBtn: '登记并转入候诊室',
    },
    calendar: {
      title: '预约日历与医生排班',
      subtitle: '· 精准时间管理：待接诊与已完成预约一览',
      desc: '查看待接诊预约、已完成的诊疗记录以及精确的就诊时段。',
      filterByDoctor: '按医生筛选：',
      allDentistsOption: '全部口腔医生（全院）',
      totalAppointments: '预约总数',
      totalAppointmentsSub: '系统内全部历史与排班',
      upcomingAppointments: '待接诊预约',
      upcomingAppointmentsSub: '今日及后续已排期预约',
      completedAppointments: '已完成预约',
      completedAppointmentsSub: '已结束的问诊与治疗',
      prevMonth: '上个月',
      nextMonth: '下个月',
      todayBtn: '今天 (11月12日)',
      monthView: '月历视图',
      listView: '列表 / 历史视图',
      months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
      weekdays: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      aptCount: (c) => `${c} 个预约`,
      moreCount: (c) => `还有 ${c} 个`,
      statusLegend: '预约状态说明：',
      legendCompleted: '已完成',
      legendInCare: '接诊中',
      legendWaiting: '候诊中',
      legendScheduled: '已预约（待诊）',
      selectedDayAgenda: '当日预约详情',
      appointmentsChip: (c) => `${c} 项预约`,
      doneBadge: '✓ 已完成',
      markDoneBtn: '标记完成',
      noAptsForDay: (date) => `${date} 暂无预约记录。`,
      selectAnotherDay: '请在左侧日历中选择其他日期查看详情。',
      exactTimeNote: '精确时段排班',
      listTitle: '全部预约时间线（已完成与待接诊）',
      listDesc: '查看精确就诊时间、患者信息、负责医生及当前状态。',
      filterLabel: '筛选：',
      filterAll: (n) => `全部 (${n})`,
      filterUpcoming: (n) => `待接诊 (${n})`,
      filterCompleted: (n) => `已完成 (${n})`,
      colDateTime: '日期与精确时间',
      colTreatmentCheckup: '诊疗 / 检查项目',
      colDuration: '时长',
      colClassification: '状态分类',
      badgeDone: '✓ 已完成',
      badgeScheduled: '🕒 已预约',
      shortRecordBtn: '病历',
      markDoneTitle: '标记为已完成',
    },
    database: {
      kpiPatients: '在册患者总数',
      kpiPatientsSub: '活跃临床病历',
      kpiAppointments: '预约总数',
      kpiAppointmentsSub: (done, upcoming) => `${done} 已完成 · ${upcoming} 待诊`,
      kpiTreatments: '计划治疗项目',
      kpiTreatmentsSub: '累计口腔诊疗计划',
      kpiStorage: '当前存储引擎',
      storageSupabase: 'Supabase PostgreSQL',
      storageLocal: '浏览器本地存储',
      storageSupabaseSub: '云端实时同步已就绪',
      storageLocalSub: '可在 Supabase 标签页配置',
      closeBannerAria: '关闭提示',
      tabPatients: (n) => `患者数据表 (${n})`,
      tabAppointments: (n) => `预约数据表 (${n})`,
      tabCloud: 'Supabase 与数据备份',
      jsonBackupBtn: 'JSON 备份',
      newPatientBtn: '新增患者',
      searchPatientsPlaceholder: '按姓名、病历号、证件号、电话或医保搜索...',
      allStatuses: '全部状态',
      exportCsvBtn: '导出 CSV',
      colContact: '联系方式',
      colClinicalStatus: '临床状态',
      colRecords: '记录统计',
      colActions: '操作',
      consShort: '次就诊',
      tratShort: '项治疗',
      openInDoctorTooltip: '在医生视图中打开病历',
      recordBtn: '病历',
      deletePatientMinTooltip: '至少需保留一位患者',
      deletePatientTooltip: '删除患者',
      noPatientsFound: '未找到匹配的患者',
      noPatientsHint: '请调整搜索条件或登记新患者。',
      searchAptsPlaceholder: '按患者、医生、项目或日期搜索预约...',
      colDateTime: '日期 / 时间',
      noAptsFound: '未找到匹配的预约',
      noAptsHint: '请尝试更换搜索关键词或状态筛选。',
      supabaseTitle: 'Supabase 云数据库连接 (PostgreSQL)',
      connectedBadge: '已连接',
      localBadge: '本地模式',
      projectUrlLabel: 'Project URL（位于 Project Settings → Data API）',
      anonKeyLabel: 'Anon / Public Key（位于 Project Settings → API Keys）',
      testingBtn: '测试中...',
      saveTestBtn: '保存并测试连接',
      syncingBtn: '同步中...',
      uploadCurrentBtn: '上传当前数据',
      disconnectBtn: '断开连接',
      localBackupTitle: '本地 JSON 备份与恢复',
      localBackupDesc: '将诊所全部数据导出为 JSON 文件，或从历史备份文件恢复数据。',
      downloadJsonBtn: '下载 JSON 备份',
      importJsonBtn: '导入 JSON',
      confirmResetBtn: '确认重置示例数据',
      resetSampleBtn: '恢复示例数据',
      sqlScriptTitle: 'Supabase 初始化 SQL 脚本',
      sqlScriptDesc: '复制以下脚本并在 Supabase 的 SQL Editor 中执行。',
      copiedBtn: '已复制',
      copySqlBtn: '复制 SQL',
      modalTitle: '向数据库登记新患者',
      assignedDentistLabel: '指定口腔医生',
      savePatientBtn: '保存患者信息',
      feedbackPatientAdded: (name, rec) => `已将患者 ${name} (${rec}) 添加至数据库。`,
      feedbackPatientsCsv: '患者 CSV 文件已成功下载。',
      feedbackAptsCsv: '预约 CSV 文件已成功下载。',
      feedbackJsonExported: '完整 JSON 备份已成功下载。',
      feedbackJsonInvalid: 'JSON 文件缺少有效的 patients 或 appointments 字段。',
      feedbackJsonLoaded: (pats, apts) => `备份导入成功：已加载 ${pats} 位患者和 ${apts} 条预约。`,
      feedbackJsonReadError: '无法解析 JSON 文件，请确认格式有效。',
      feedbackTestingConn: '正在验证 Supabase PostgreSQL 连接...',
      feedbackPatientDeleted: (name) => `已删除患者 ${name} 的记录。`,
      feedbackAptDeleted: (name, date) => `已删除 ${name} (${date}) 的预约。`,
      feedbackSupabaseDisconnected: '已断开 Supabase 连接，当前继续使用本地存储。',
      feedbackSampleRestored: '已恢复初始示例诊所数据。',
    },
    odontogram: {
      title: 'FDI 数字牙位图（国际两位数字编码）',
      subtitle: '· 32 颗恒牙全口图谱',
      readOnlyBadge: '查阅模式（只读）',
      toolPaletteLabel: '标记工具：',
      q1Label: '第1象限（右上颌 · 颊侧）',
      upperArchLabel: '上牙弓',
      q2Label: '第2象限（左上颌 · 颊侧）',
      q4Label: '第4象限（右下颌 · 舌侧）',
      lowerArchLabel: '下牙弓',
      q3Label: '第3象限（左下颌 · 舌侧）',
      q1Name: '右上象限',
      q2Name: '左上象限',
      q3Name: '左下象限',
      q4Name: '右下象限',
      surfacesWithFindings: '异常牙面记录：',
      allSurfacesHealthy: '所有牙面健康',
      markAbsentBtn: '标记缺失 / 已拔除',
      implantBtn: '种植体',
      endoBtn: '根管治疗',
      clearHealthyBtn: '清除 / 恢复健康',
      noteLabel: (id) => `牙位 ${id} 临床备注与观察：`,
      notePlaceholder: '例如：远中邻面龋、冷刺激敏感、建议全冠修复...',
      legendTitle: '图例说明：',
      legendCaries: '龋齿',
      legendFilling: '充填 / 树脂',
      legendCrown: '全冠',
      legendEndo: '根管治疗',
      legendImplant: '种植体',
      legendAbsent: '缺失牙',
      legendSealant: '窝沟封闭',
      toothVoicePrefix: '牙位',
      conditionVoicePrefix: '状态',
      surfacesVoicePrefix: '牙面：',
      healthyToothVoice: '健康',
      toolVoicePrefix: '标记工具',
      selectedVoiceSuffix: '已选中',
    },
    modals: {
      rxTitleExisting: '口腔电子处方详情',
      rxTitleNew: '开具官方口腔医疗处方',
      closeRxAria: '关闭处方窗口',
      allergyWarningTitle: '患者药物过敏警示！',
      allergyWarningDesc: '请避免开具上述致敏成分药物。',
      clinicLetterhead: 'DENTISFLOW 口腔诊所',
      clinicSubtitle: '综合口腔医学与微创外科中心',
      rxDocType: '口腔医疗处方笺',
      folioPrefix: '编号：',
      rxPatientLabel: '患者姓名',
      rxIdLabel: '证件号码',
      rxRecordLabel: '病历号',
      rxAllergiesLabel: '过敏史',
      noKnownAllergies: '无已知过敏',
      rxHeading: '处方用药清单',
      doseFreqLabel: '剂量 / 频次：',
      durationLabel: '疗程：',
      indicationsLabel: '用药说明：',
      removeMedTooltip: '删除此药物',
      generalCareHeading: '通用医嘱与术后护理：',
      legalNote: '* 本处方为具有法律效力的药房配药医疗文书。',
      dentistTitleLicense: '主治牙医 · 执业证号 COP-18492',
      quickAddTitle: '从快捷药品目录添加',
      selectMedPlaceholder: '-- 选择常用口腔专科药物 --',
      addToRxBtn: '添加到处方',
      extraIndicationsLabel: '补充患者护理医嘱：',
      saveToRecordBtn: '保存至患者病历',
      invoiceTitle: '离院结算与收费单据',
      closeInvoiceAria: '关闭结算窗口',
      fiscalReceipt: '医疗收费凭证',
      holderLabel: '付款人',
      coverageLabel: '保险保障',
      colConcept: '收费项目 / 诊疗内容',
      colQty: '数量',
      colPrice: '单价',
      colTotal: '小计',
      subtotalLabel: '诊疗费用小计：',
      insuranceDiscountLabel: (pct) => `保险报销抵扣 (${pct}%)：`,
      totalToPayLabel: '实付总额：',
      paymentMethodLabel: '选择支付方式：',
      copayLabel: '保险报销比例调整：',
      cov0: '0%（纯自费）',
      cov30: '30%（常规商保）',
      cov100: '100%（全额覆盖）',
      paymentSuccess: '收费结算已完成！',
      registerPaymentBtn: (amount) => `确认收款 (${amount} €)`,
      defaultConsultItem: '口腔综合问诊与诊断',
      surveyTitle: '诊后就诊满意度调查',
      surveySubtitle: '您的宝贵意见将帮助我们持续提升医疗服务品质',
      closeSurveyAria: '关闭问卷',
      surveyThanksTitle: '非常感谢您的评价！',
      surveyThanksDesc: '您的反馈已保存至电子病历及诊所质量管理系统。',
      q1Label: '1. 您对本次诊所整体就诊体验的评分？',
      q2Label: '2. 医生的沟通耐心与专业清晰度',
      q3Label: '3. 就诊准时度评价',
      q4Label: '4. 您是否愿意将 DentisFlow 推荐给亲友？（NPS 评分）',
      npsLow: '0 = 不太可能',
      npsHigh: '10 = 非常愿意',
      commentsLabel: '意见或建议：',
      commentsPlaceholder: '欢迎告诉我们最令您满意之处或可改进的细节...',
      skipBtn: '跳过',
      submitSurveyBtn: '提交满意度问卷',
      punctualityOpts: {
        Excelente: '非常准时',
        Aceptable: '基本准时',
        'Con demora': '略有延迟',
      },
      starAria: (topic, star) => `${topic}：${star} 星（满分 5 星）`,
      xrayTitle: '数字口腔放射影像阅片器',
      closeXrayAria: '关闭影像阅片器',
      availableStudies: '可用影像检查：',
      noStudiesLoaded: '该患者暂无上传的口腔影像资料。',
      zoomInTitle: '放大',
      zoomOutTitle: '缩小',
      negativeBtn: '反片',
      negativeTitle: '灰度反转（负片模式）',
      resetViewTitle: '重置视图',
      radiologyStudyLabel: '影像检查项目',
      unselectedStudy: '未选择影像',
      typePrefix: '类型：',
      opticalAdjustments: '图像光学调节：',
      brightnessLabel: '亮度',
      contrastLabel: '对比度',
      findingsTitle: '影像学所见与诊断意见：',
      defaultFindings: '未见明显病理性异常，骨小梁结构及牙周支持骨在正常范围内。',
      requestedByPrefix: '开单医生：',
      closeViewerBtn: '关闭阅片器',
    },
    domain: {
      flowStatus: {
        cita_programada: '已预约',
        pre_formulario_pendiente: '待填诊前表',
        en_sala_espera: '候诊中',
        en_consulta: '接诊中',
        en_post_consulta: '诊后待结算',
        completado: '已完成',
      },
      aptStatus: {
        confirmada: '已确认',
        en_sala: '已到院候诊',
        en_atencion: '接诊中',
        finalizada: '已完成',
        cancelada: '已取消',
      },
      channels: {
        portal_en_linea: '在线门户',
        llamada_telefonica: '电话预约',
        recepcion_clinica: '前台登记',
      },
      conditions: {
        sano: '健康 / 正常',
        caries: '活动性龋齿',
        obturacion: '充填 / 补牙',
        corona: '修复全冠',
        endodoncia: '根管治疗',
        ausente: '缺失 / 已拔除',
        implante: '骨结合种植体',
        sellador: '窝沟封闭剂',
        fractura: '牙折 / 牙裂',
      },
      priorities: {
        Urgente: '紧急',
        Alta: '高',
        Media: '中',
        Baja: '低',
      },
      treatmentStatuses: {
        Presupuestado: '已报价',
        Aprobado: '已确认',
        'En proceso': '治疗中',
        Completado: '已完成',
      },
      paymentMethods: {
        Tarjeta: '银行卡',
        Efectivo: '现金',
        Transferencia: '银行转账',
        Aseguradora: '商业保险',
      },
      services: {
        'srv-chequeo': {
          name: '常规口腔全面检查',
          description: '全口视诊、牙齿与牙龈健康评估、综合诊断与透明方案报价。',
          category: '检查 / 诊断',
        },
        'srv-1': {
          name: '急诊评估与急性疼痛处理',
          description: '针对剧烈牙痛、牙折或急性感染的优先急诊诊疗。',
          category: '急诊',
        },
        'srv-2': {
          name: '深度洁牙（超声波洗牙）',
          description: '彻底清除牙结石与菌斑，温和抛光牙面色素。',
          category: '预防保健',
        },
        'srv-3': {
          name: '美学树脂补牙（龋齿充填）',
          description: '去腐后采用光固化纳米美学树脂微创修复。',
          category: '牙体修复',
        },
        'srv-4': {
          name: '单根管治疗（前牙 / 前磨牙）',
          description: '针对前牙或前磨牙的规范化牙髓根管治疗。',
          category: '牙髓科',
        },
        'srv-5': {
          name: '磨牙多根管显微治疗',
          description: '针对后牙磨牙的精密多根管专业治疗。',
          category: '牙髓科',
        },
        'srv-6': {
          name: '普通拔牙手术',
          description: '无保留价值的严重受损牙微创拔除。',
          category: '口腔外科',
        },
        'srv-7': {
          name: '阻生智齿外科拔除术',
          description: '针对阻生或反复发炎智齿的微创外科拔除。',
          category: '口腔外科',
        },
        'srv-8': {
          name: '诊室 LED 冷光美白',
          description: '单次高效专业诊室牙齿美白提亮。',
          category: '美学修复',
        },
        'srv-9': {
          name: '正畸评估与矫正复诊',
          description: '固定托槽或隐形矫治器的排齐评估与复查。',
          category: '正畸科',
        },
        'srv-10': {
          name: '全瓷氧化锆牙冠修复',
          description: '兼顾卓越美学与高强度的无金属固定全冠修复。',
          category: '修复科',
        },
      },
      dentists: {
        'dentist-1': {
          specialty: '综合口腔科与咬合重建',
          assignedBox: '1号诊室 - 主诊疗椅位',
        },
        'dentist-2': {
          specialty: '牙髓病科与微创口腔外科',
          assignedBox: '2号诊室 - 口腔手术室',
        },
        'dentist-3': {
          specialty: '口腔正畸与儿童齿科',
          assignedBox: '3号诊室 - 美学与儿童中心',
        },
      },
    },
  },
};
