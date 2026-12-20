import type { ComplaintCategory, ComplaintStatus, Language } from './types';

export interface Translations {
  brandName: string;
  brandSubtitle: string;
  tagline: string;
  nav: {
    home: string;
    register: string;
    track: string;
    assistant: string;
    adminLogin: string;
    adminPanel: string;
    welcomeVoice: string;
  };
  hero: {
    kicker: string;
    title: string;
    description: string;
    registerBtn: string;
    trackBtn: string;
    listenWelcomeBtn: string;
    cardTitle: string;
    cardSubtitle: string;
    cardPortal: string;
    cardNoteTitle: string;
    cardNoteDesc: string;
  };
  stats: {
    total: string;
    inProgress: string;
    resolved: string;
    onlineAccess: string;
    onlineValue: string;
    liveCaption: string;
  };
  process: {
    heading: string;
    subheading: string;
    steps: Array<{
      number: string;
      title: string;
      description: string;
    }>;
  };
  register: {
    heading: string;
    description: string;
    fullName: string;
    fullNamePlaceholder: string;
    mobileNumber: string;
    mobilePlaceholder: string;
    village: string;
    villagePlaceholder: string;
    gramPanchayat: string;
    gramPanchayatPlaceholder: string;
    district: string;
    districtPlaceholder: string;
    taluk: string;
    talukPlaceholder: string;
    category: string;
    categoryPlaceholder: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    uploadImage: string;
    uploadHint: string;
    changeImage: string;
    removeImage: string;
    submitBtn: string;
    submittingBtn: string;
    validation: {
      fullName: string;
      mobile: string;
      village: string;
      gramPanchayat: string;
      district: string;
      taluk: string;
      category: string;
      description: string;
      imageType: string;
      imageSize: string;
      generic: string;
    };
    success: {
      title: string;
      subtitle: string;
      complaintIdLabel: string;
      copyBtn: string;
      copiedBtn: string;
      smsLabel: string;
      smsMessage: string;
      trackNowBtn: string;
      registerAnotherBtn: string;
    };
  };
  track: {
    heading: string;
    description: string;
    idLabel: string;
    idPlaceholder: string;
    mobileLabel: string;
    mobilePlaceholder: string;
    trackBtn: string;
    trackingBtn: string;
    notFoundTitle: string;
    notFoundDesc: string;
    invalidInput: string;
    details: {
      complaintId: string;
      citizenName: string;
      category: string;
      village: string;
      gramPanchayat: string;
      taluk: string;
      district: string;
      description: string;
      regDate: string;
      status: string;
      remarks: string;
      noRemarks: string;
      mobileMasked: string;
      imageAttached: string;
      timelineTitle: string;
    };
  };
  assistant: {
    heading: string;
    subtitle: string;
    kannadaGreeting: string;
    englishGreeting: string;
    voiceBtn: string;
    stopVoiceBtn: string;
    listening: string;
    repeatBtn: string;
    muteBtn: string;
    unmuteBtn: string;
    welcomeBtn: string;
    inputPlaceholder: string;
    askBtn: string;
    thinking: string;
    youLabel: string;
    assistantLabel: string;
    quickGuideTitle: string;
    quickPrompts: string[];
    micUnsupported: string;
    micDenied: string;
    clearChat: string;
    quickBadge: string;
    aiBadge: string;
    openRegisterBtn: string;
    openTrackBtn: string;
  };
  admin: {
    loginTitle: string;
    loginDesc: string;
    signInGoogle: string;
    signingIn: string;
    unauthorizedTitle: string;
    unauthorizedDesc: string;
    signOut: string;
    dashboardTitle: string;
    dashboardSubtitle: string;
    refreshBtn: string;
    seedBtn: string;
    seedingBtn: string;
    seedDone: string;
    kpis: {
      total: string;
      pending: string;
      inProgress: string;
      resolved: string;
    };
    searchPlaceholder: string;
    allCategories: string;
    allStatuses: string;
    table: {
      id: string;
      citizen: string;
      location: string;
      category: string;
      date: string;
      status: string;
      action: string;
      manageBtn: string;
      empty: string;
      emptyFiltered: string;
    };
    modal: {
      title: string;
      close: string;
      mobile: string;
      village: string;
      gp: string;
      talukDistrict: string;
      category: string;
      description: string;
      evidencePhoto: string;
      noPhoto: string;
      loadingPhoto: string;
      updateStatus: string;
      remarksLabel: string;
      remarksPlaceholder: string;
      saveBtn: string;
      savingBtn: string;
      savedToast: string;
    };
    officers: {
      tabComplaints: string;
      tabOfficers: string;
      title: string;
      desc: string;
      uidLabel: string;
      emailLabel: string;
      nameLabel: string;
      addBtn: string;
      removeBtn: string;
      primaryAdminLabel: string;
      yourUidLabel: string;
    };
  };
  categories: Record<ComplaintCategory, string>;
  statuses: Record<ComplaintStatus, string>;
  footer: {
    about: string;
    linksTitle: string;
    helplineTitle: string;
    helplineNote: string;
    copyright: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandName: 'GramConnect',
    brandSubtitle: 'ಗ್ರಾಮಕನೆಕ್ಟ್',
    tagline: 'Your Problem, Our Responsibility.',
    nav: {
      home: 'Home',
      register: 'Register Complaint',
      track: 'Track',
      assistant: 'AI Assistant',
      adminLogin: 'Admin Login',
      adminPanel: 'Admin Dashboard',
      welcomeVoice: 'Welcome Voice',
    },
    hero: {
      kicker: 'Digital Gram Panchayat Grievance Portal',
      title: 'Your Problem, Our Responsibility.',
      description:
        'A simple and transparent way to report local issues and stay informed until they are resolved.',
      registerBtn: 'Register a Complaint',
      trackBtn: 'Track Complaint',
      listenWelcomeBtn: 'Play Welcome Guide',
      cardTitle: 'Gram Panchayat',
      cardSubtitle: 'Connected to your community.',
      cardPortal: 'One portal.',
      cardNoteTitle: 'Complaint tracking made simple',
      cardNoteDesc:
        'Submit local issues online, receive a unique registration ID, and monitor progress with official officer remarks.',
    },
    stats: {
      total: 'Total Complaints',
      inProgress: 'In Progress',
      resolved: 'Resolved',
      onlineAccess: 'Online Access',
      onlineValue: '24/7',
      liveCaption: 'Live figures from submitted complaints',
    },
    process: {
      heading: 'How GramConnect Works',
      subheading: 'A straightforward four-step process connecting villagers directly with Panchayat officers.',
      steps: [
        {
          number: '01',
          title: 'Register Your Complaint',
          description: 'Share your village details, select the issue category, describe the problem, and attach a photo if available.',
        },
        {
          number: '02',
          title: 'Receive Complaint ID',
          description: 'Get a unique registration ID immediately after submission to keep as your official reference.',
        },
        {
          number: '03',
          title: 'Track Your Complaint',
          description: 'Use your Complaint ID and registered mobile number to check status updates and officer remarks anytime.',
        },
        {
          number: '04',
          title: 'Get Your Problem Resolved',
          description: 'Follow clear progress stages until the Gram Panchayat marks your issue as resolved.',
        },
      ],
    },
    register: {
      heading: 'Register a Complaint',
      description: 'Provide accurate location and contact details so your Gram Panchayat officer can resolve the issue quickly.',
      fullName: 'Full Name',
      fullNamePlaceholder: 'Enter your full name',
      mobileNumber: 'Mobile Number',
      mobilePlaceholder: '10-digit mobile number',
      village: 'Village',
      villagePlaceholder: 'Enter your village name',
      gramPanchayat: 'Gram Panchayat',
      gramPanchayatPlaceholder: 'Enter Gram Panchayat name',
      district: 'District',
      districtPlaceholder: 'Enter district name',
      taluk: 'Taluk',
      talukPlaceholder: 'Enter taluk name',
      category: 'Complaint Category',
      categoryPlaceholder: 'Select complaint category',
      descriptionLabel: 'Describe Your Problem',
      descriptionPlaceholder: 'Clearly describe the location, landmark, and problem details...',
      uploadImage: 'Upload Image (Optional)',
      uploadHint: 'JPG, PNG, or WEBP up to 5 MB',
      changeImage: 'Change Photo',
      removeImage: 'Remove',
      submitBtn: 'Submit Complaint',
      submittingBtn: 'Submitting...',
      validation: {
        fullName: 'Please enter your full name (at least 2 characters).',
        mobile: 'Please enter a valid 10-digit mobile number.',
        village: 'Please enter your village name.',
        gramPanchayat: 'Please enter your Gram Panchayat name.',
        district: 'Please enter your district name.',
        taluk: 'Please enter your taluk name.',
        category: 'Please select a complaint category.',
        description: 'Please describe your problem in at least 10 characters.',
        imageType: 'Only JPG, PNG, and WEBP image formats are supported.',
        imageSize: 'Image size must be 5 MB or smaller.',
        generic: 'Unable to submit your complaint right now. Please try again.',
      },
      success: {
        title: 'Complaint Registered Successfully',
        subtitle: 'Save your Complaint Registration ID and mobile number to track updates anytime.',
        complaintIdLabel: 'Complaint Registration ID',
        copyBtn: 'Copy ID',
        copiedBtn: 'Copied',
        smsLabel: 'Simulated SMS Notification (Demo)',
        smsMessage:
          'GramConnect: Your complaint has been registered. Use ID and your registered mobile number on the Track page to check status.',
        trackNowBtn: 'Track This Complaint',
        registerAnotherBtn: 'Register Another Complaint',
      },
    },
    track: {
      heading: 'Track your complaint',
      description: 'Enter the registration ID and the mobile number used during registration.',
      idLabel: 'Complaint Registration ID',
      idPlaceholder: 'e.g., GC-2026-A7K9M2',
      mobileLabel: 'Registered Mobile Number',
      mobilePlaceholder: '10-digit registered mobile number',
      trackBtn: 'Track Status',
      trackingBtn: 'Checking...',
      notFoundTitle: 'No matching complaint found',
      notFoundDesc:
        'Please double-check both the Complaint Registration ID and the 10-digit mobile number used during registration.',
      invalidInput: 'Enter a valid Complaint ID (e.g., GC-2026-A7K9M2) and 10-digit mobile number.',
      details: {
        complaintId: 'Complaint ID',
        citizenName: 'Citizen Name',
        category: 'Category',
        village: 'Village',
        gramPanchayat: 'Gram Panchayat',
        taluk: 'Taluk',
        district: 'District',
        description: 'Complaint Description',
        regDate: 'Registration Date',
        status: 'Current Status',
        remarks: 'Admin Remarks',
        noRemarks: 'No official remarks added yet.',
        mobileMasked: 'Registered Mobile',
        imageAttached: 'Photo evidence attached',
        timelineTitle: 'Progress Timeline',
      },
    },
    assistant: {
      heading: 'GramConnect Voice Assistant',
      subtitle: 'Ask for help in Kannada or English. Get guidance for registering and tracking complaints.',
      kannadaGreeting: 'ನಮಸ್ಕಾರ! ಗ್ರಾಮಕನೆಕ್ಟ್‌ಗೆ ಸ್ವಾಗತ. ದೂರು ನೋಂದಾಯಿಸಲು ಅಥವಾ ಟ್ರ್ಯಾಕ್ ಮಾಡಲು ನಾನು ನಿಮಗೆ ಸಹಾಯ ಮಾಡುತ್ತೇನೆ.',
      englishGreeting:
        'Namaskara! Welcome to GramConnect. Ask me how to register a complaint, track its status, or learn about Gram Panchayat services.',
      voiceBtn: 'Start Speaking',
      stopVoiceBtn: 'Stop Listening',
      listening: 'Listening… speak clearly',
      repeatBtn: 'Repeat',
      muteBtn: 'Mute Voice',
      unmuteBtn: 'Unmute Voice',
      welcomeBtn: 'Play Welcome',
      inputPlaceholder: 'Type your question in Kannada or English…',
      askBtn: 'Ask',
      thinking: 'Getting your answer…',
      youLabel: 'You',
      assistantLabel: 'GramConnect Assistant',
      quickGuideTitle: 'Quick Guidance',
      quickPrompts: [
        'How do I register a complaint?',
        'How do I track my complaint status?',
        'What complaint categories are supported?',
        'How do I upload a problem photo?',
      ],
      micUnsupported:
        'Voice input is not supported in this browser. Please type your question below—spoken audio replies still work if supported.',
      micDenied: 'Microphone permission was blocked. Please allow microphone access or type your question.',
      clearChat: 'Reset',
      quickBadge: 'Instant Guide',
      aiBadge: 'Assistant',
      openRegisterBtn: 'Go to Register Form',
      openTrackBtn: 'Go to Track Page',
    },
    admin: {
      loginTitle: 'Gram Panchayat Admin Portal',
      loginDesc:
        'Sign in with your authorized Google account to review citizen complaints, inspect uploaded photos, and update resolution statuses.',
      signInGoogle: 'Sign in with Google',
      signingIn: 'Signing in…',
      unauthorizedTitle: 'Access Restricted',
      unauthorizedDesc:
        'Your Google account is not yet authorized as a Gram Panchayat officer. Sign out or ask the primary administrator to grant access.',
      signOut: 'Sign Out',
      dashboardTitle: 'Complaint Management Dashboard',
      dashboardSubtitle: 'Review citizen grievances and publish live status updates.',
      refreshBtn: 'Refresh',
      seedBtn: 'Load Sample Records',
      seedingBtn: 'Loading…',
      seedDone: 'Sample complaints added to the database.',
      kpis: {
        total: 'Total Complaints',
        pending: 'Pending',
        inProgress: 'In Progress',
        resolved: 'Resolved',
      },
      searchPlaceholder: 'Search by ID, name, village, or district…',
      allCategories: 'All Categories',
      allStatuses: 'All Statuses',
      table: {
        id: 'Complaint ID',
        citizen: 'Citizen',
        location: 'Location',
        category: 'Category',
        date: 'Date',
        status: 'Status',
        action: 'Action',
        manageBtn: 'View & Update',
        empty: 'No complaints have been registered yet.',
        emptyFiltered: 'No complaints match your current search or filter criteria.',
      },
      modal: {
        title: 'Complaint Details',
        close: 'Close',
        mobile: 'Mobile Number',
        village: 'Village',
        gp: 'Gram Panchayat',
        talukDistrict: 'Taluk / District',
        category: 'Category',
        description: 'Problem Description',
        evidencePhoto: 'Uploaded Evidence Photo',
        noPhoto: 'No photo attached with this complaint.',
        loadingPhoto: 'Loading image…',
        updateStatus: 'Update Status',
        remarksLabel: 'Administrative Remarks',
        remarksPlaceholder: 'Add inspection notes, action taken, or expected resolution timeline…',
        saveBtn: 'Save Update',
        savingBtn: 'Saving…',
        savedToast: 'Status and remarks updated successfully.',
      },
      officers: {
        tabComplaints: 'Complaints',
        tabOfficers: 'Authorized Officers',
        title: 'Authorized Admin Officers',
        desc: 'Grant or revoke officer access using the officer’s Firebase User UID.',
        uidLabel: 'User UID',
        emailLabel: 'Officer Email',
        nameLabel: 'Officer Name',
        addBtn: 'Add Officer',
        removeBtn: 'Remove',
        primaryAdminLabel: 'Primary Administrator',
        yourUidLabel: 'Your User UID',
      },
    },
    categories: {
      'Water Supply': 'Water Supply',
      'Road Problems': 'Road Problems',
      'Street Lights': 'Street Lights',
      Drainage: 'Drainage',
      Sanitation: 'Sanitation',
      Electricity: 'Electricity',
      'Waste Management': 'Waste Management',
      'Other Issues': 'Other Issues',
    },
    statuses: {
      Submitted: 'Submitted',
      'Under Review': 'Under Review',
      'In Progress': 'In Progress',
      Resolved: 'Resolved',
      Rejected: 'Rejected',
    },
    footer: {
      about: 'GramConnect connects rural citizens directly with their local Gram Panchayat for transparent grievance resolution.',
      linksTitle: 'Quick Links',
      helplineTitle: 'Citizen Support',
      helplineNote: 'Online complaint filing and status tracking are available 24/7 in English and Kannada.',
      copyright: 'GramConnect · Your Problem, Our Responsibility.',
    },
  },
  kn: {
    brandName: 'GramConnect',
    brandSubtitle: 'ಗ್ರಾಮಕನೆಕ್ಟ್',
    tagline: 'ನಿಮ್ಮ ಸಮಸ್ಯೆ, ನಮ್ಮ ಜವಾಬ್ದಾರಿ.',
    nav: {
      home: 'ಮುಖಪುಟ',
      register: 'ದೂರು ನೋಂದಣಿ',
      track: 'ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
      assistant: 'AI ಸಹಾಯಕ',
      adminLogin: 'ನಿರ್ವಾಹಕ ಲಾಗಿನ್',
      adminPanel: 'ನಿರ್ವಾಹಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
      welcomeVoice: 'ಸ್ವಾಗತ ಧ್ವನಿ',
    },
    hero: {
      kicker: 'ಡಿಜಿಟಲ್ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ದೂರು ಪೋರ್ಟಲ್',
      title: 'ನಿಮ್ಮ ಸಮಸ್ಯೆ, ನಮ್ಮ ಜವಾಬ್ದಾರಿ.',
      description:
        'ಸ್ಥಳೀಯ ಸಮಸ್ಯೆಗಳನ್ನು ವರದಿ ಮಾಡಲು ಮತ್ತು ಅವು ಪರಿಹಾರವಾಗುವವರೆಗೆ ಮಾಹಿತಿ ಪಡೆಯಲು ಸರಳ ಹಾಗೂ ಪಾರದರ್ಶಕ ಮಾರ್ಗ.',
      registerBtn: 'ದೂರು ನೋಂದಾಯಿಸಿ',
      trackBtn: 'ದೂರು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
      listenWelcomeBtn: 'ಸ್ವಾಗತ ಮಾರ್ಗದರ್ಶಿ ಕೇಳಿ',
      cardTitle: 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ',
      cardSubtitle: 'ನಿಮ್ಮ ಸಮುದಾಯದೊಂದಿಗೆ ಸಂಪರ್ಕದಲ್ಲಿದೆ.',
      cardPortal: 'ಒಂದೇ ಪೋರ್ಟಲ್.',
      cardNoteTitle: 'ದೂರು ಟ್ರ್ಯಾಕಿಂಗ್ ಈಗ ಸರಳ',
      cardNoteDesc:
        'ಸ್ಥಳೀಯ ಸಮಸ್ಯೆಗಳನ್ನು ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಸಲ್ಲಿಸಿ, ವಿಶಿಷ್ಟ ನೋಂದಣಿ ಐಡಿ ಪಡೆಯಿರಿ ಮತ್ತು ಅಧಿಕಾರಿಗಳ ಟಿಪ್ಪಣಿಯೊಂದಿಗೆ ಪ್ರಗತಿಯನ್ನು ಗಮನಿಸಿ.',
    },
    stats: {
      total: 'ಒಟ್ಟು ದೂರುಗಳು',
      inProgress: 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
      resolved: 'ಪರಿಹಾರವಾಗಿದೆ',
      onlineAccess: 'ಆನ್‌ಲೈನ್ ಪ್ರವೇಶ',
      onlineValue: '24/7',
      liveCaption: 'ನೋಂದಾಯಿತ ದೂರುಗಳ ನೈಜ ಅಂಕಿಅಂಶಗಳು',
    },
    process: {
      heading: 'ಗ್ರಾಮಕನೆಕ್ಟ್ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
      subheading: 'ಗ್ರಾಮಸ್ಥರನ್ನು ನೇರವಾಗಿ ಪಂಚಾಯಿತಿ ಅಧಿಕಾರಿಗಳಿಗೆ ಸಂಪರ್ಕಿಸುವ ನಾಲ್ಕು ಸರಳ ಹಂತಗಳು.',
      steps: [
        {
          number: '01',
          title: 'ನಿಮ್ಮ ದೂರನ್ನು ನೋಂದಾಯಿಸಿ',
          description: 'ನಿಮ್ಮ ಗ್ರಾಮದ ವಿವರ, ಸಮಸ್ಯೆಯ ವರ್ಗ, ವಿವರಣೆ ಮತ್ತು ಲಭ್ಯವಿದ್ದರೆ ಫೋಟೋವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
        },
        {
          number: '02',
          title: 'ದೂರು ಐಡಿ ಪಡೆಯಿರಿ',
          description: 'ದೂರು ಸಲ್ಲಿಸಿದ ತಕ್ಷಣ ನಿಮ್ಮ ಅಧಿಕೃತ ಉಲ್ಲೇಖಕ್ಕಾಗಿ ವಿಶಿಷ್ಟ ನೋಂದಣಿ ಐಡಿಯನ್ನು ಪಡೆಯಿರಿ.',
        },
        {
          number: '03',
          title: 'ನಿಮ್ಮ ದೂರನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
          description: 'ನಿಮ್ಮ ದೂರು ಐಡಿ ಮತ್ತು ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ಯಾವಾಗ ಬೇಕಾದರೂ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.',
        },
        {
          number: '04',
          title: 'ಸಮಸ್ಯೆಗೆ ಪರಿಹಾರ ಪಡೆಯಿರಿ',
          description: 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ನಿಮ್ಮ ಸಮಸ್ಯೆಯನ್ನು ಪರಿಹರಿಸುವವರೆಗೆ ಪ್ರಗತಿಯ ಹಂತಗಳನ್ನು ಗಮನಿಸಿ.',
        },
      ],
    },
    register: {
      heading: 'ದೂರು ನೋಂದಾಯಿಸಿ',
      description: 'ಅಧಿಕಾರಿಗಳು ಶೀಘ್ರವಾಗಿ ಕ್ರಮ ಕೈಗೊಳ್ಳಲು ಸರಿಯಾದ ಸ್ಥಳ ಮತ್ತು ಸಂಪರ್ಕ ವಿವರಗಳನ್ನು ನೀಡಿ.',
      fullName: 'ಪೂರ್ಣ ಹೆಸರು',
      fullNamePlaceholder: 'ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ',
      mobileNumber: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
      mobilePlaceholder: '10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
      village: 'ಗ್ರಾಮ',
      villagePlaceholder: 'ನಿಮ್ಮ ಗ್ರಾಮದ ಹೆಸರನ್ನು ನಮೂದಿಸಿ',
      gramPanchayat: 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ',
      gramPanchayatPlaceholder: 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿಯ ಹೆಸರು',
      district: 'ಜಿಲ್ಲೆ',
      districtPlaceholder: 'ಜಿಲ್ಲೆಯ ಹೆಸರು',
      taluk: 'ತಾಲೂಕು',
      talukPlaceholder: 'ತಾಲೂಕಿನ ಹೆಸರು',
      category: 'ದೂರಿನ ವರ್ಗ',
      categoryPlaceholder: 'ದೂರಿನ ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ',
      descriptionLabel: 'ನಿಮ್ಮ ಸಮಸ್ಯೆಯನ್ನು ವಿವರಿಸಿ',
      descriptionPlaceholder: 'ಸ್ಥಳ, ಗುರುತು ಮತ್ತು ಸಮಸ್ಯೆಯ ವಿವರಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಬರೆಯಿರಿ…',
      uploadImage: 'ಚಿತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ (ಐಚ್ಛಿಕ)',
      uploadHint: 'JPG, PNG, ಅಥವಾ WEBP (ಗರಿಷ್ಠ 5 MB)',
      changeImage: 'ಚಿತ್ರ ಬದಲಿಸಿ',
      removeImage: 'ತೆಗೆದುಹಾಕಿ',
      submitBtn: 'ದೂರು ಸಲ್ಲಿಸಿ',
      submittingBtn: 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ…',
      validation: {
        fullName: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ (ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳು).',
        mobile: 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.',
        village: 'ದಯವಿಟ್ಟು ಗ್ರಾಮದ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
        gramPanchayat: 'ದಯವಿಟ್ಟು ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
        district: 'ದಯವಿಟ್ಟು ಜಿಲ್ಲೆಯ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
        taluk: 'ದಯವಿಟ್ಟು ತಾಲೂಕಿನ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
        category: 'ದಯವಿಟ್ಟು ದೂರಿನ ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
        description: 'ದಯವಿಟ್ಟು ಕನಿಷ್ಠ 10 ಅಕ್ಷರಗಳಲ್ಲಿ ಸಮಸ್ಯೆಯನ್ನು ವಿವರಿಸಿ.',
        imageType: 'JPG, PNG ಮತ್ತು WEBP ಚಿತ್ರ ಮಾದರಿಗಳನ್ನು ಮಾತ್ರ ಅನುಮತಿಸಲಾಗಿದೆ.',
        imageSize: 'ಚಿತ್ರದ ಗಾತ್ರವು 5 MB ಅಥವಾ ಅದಕ್ಕಿಂತ ಕಡಿಮೆ ಇರಬೇಕು.',
        generic: 'ದೂರು ಸಲ್ಲಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      },
      success: {
        title: 'ದೂರು ಯಶಸ್ವಿಯಾಗಿ ನೋಂದಣಿಯಾಗಿದೆ',
        subtitle: 'ಸ್ಥಿತಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಲು ನಿಮ್ಮ ನೋಂದಣಿ ಐಡಿ ಮತ್ತು ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ಸುರಕ್ಷಿತವಾಗಿಡಿ.',
        complaintIdLabel: 'ದೂರು ನೋಂದಣಿ ಐಡಿ',
        copyBtn: 'ಐಡಿ ನಕಲಿಸಿ',
        copiedBtn: 'ನಕಲಿಸಲಾಗಿದೆ',
        smsLabel: 'ಅನುಕರಿಸಿದ SMS ಅಧಿಸೂಚನೆ (ಡೆಮೊ)',
        smsMessage:
          'ಗ್ರಾಮಕನೆಕ್ಟ್: ನಿಮ್ಮ ದೂರು ನೋಂದಣಿಯಾಗಿದೆ. ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಲು ಟ್ರ್ಯಾಕ್ ಪುಟದಲ್ಲಿ ಈ ಐಡಿ ಮತ್ತು ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ಬಳಸಿ.',
        trackNowBtn: 'ಈ ದೂರನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
        registerAnotherBtn: 'ಮತ್ತೊಂದು ದೂರು ನೋಂದಾಯಿಸಿ',
      },
    },
    track: {
      heading: 'ನಿಮ್ಮ ದೂರನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
      description: 'ನೋಂದಣಿಯ ಸಮಯದಲ್ಲಿ ಬಳಸಿದ ದೂರು ಐಡಿ ಮತ್ತು ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.',
      idLabel: 'ದೂರು ನೋಂದಣಿ ಐಡಿ',
      idPlaceholder: 'ಉದಾ: GC-2026-A7K9M2',
      mobileLabel: 'ನೋಂದಾಯಿತ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
      mobilePlaceholder: '10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
      trackBtn: 'ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ',
      trackingBtn: 'ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…',
      notFoundTitle: 'ಯಾವುದೇ ದೂರು ಕಂಡುಬಂದಿಲ್ಲ',
      notFoundDesc:
        'ದಯವಿಟ್ಟು ನೋಂದಣಿ ಐಡಿ ಮತ್ತು 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ಸರಿಯಾಗಿ ನಮೂದಿಸಿರುವುದನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
      invalidInput: 'ಸರಿಯಾದ ದೂರು ಐಡಿ ಮತ್ತು 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.',
      details: {
        complaintId: 'ದೂರು ಐಡಿ',
        citizenName: 'ನಾಗರಿಕರ ಹೆಸರು',
        category: 'ವರ್ಗ',
        village: 'ಗ್ರಾಮ',
        gramPanchayat: 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ',
        taluk: 'ತಾಲೂಕು',
        district: 'ಜಿಲ್ಲೆ',
        description: 'ದೂರಿನ ವಿವರಣೆ',
        regDate: 'ನೋಂದಣಿ ದಿನಾಂಕ',
        status: 'ಪ್ರಸ್ತುತ ಸ್ಥಿತಿ',
        remarks: 'ನಿರ್ವಾಹಕರ ಟಿಪ್ಪಣಿ',
        noRemarks: 'ಇನ್ನೂ ಯಾವುದೇ ಅಧಿಕೃತ ಟಿಪ್ಪಣಿ ಸೇರಿಸಲಾಗಿಲ್ಲ.',
        mobileMasked: 'ನೋಂದಾಯಿತ ಮೊಬೈಲ್',
        imageAttached: 'ಸಾಕ್ಷ್ಯ ಫೋಟೋ ಲಗತ್ತಿಸಲಾಗಿದೆ',
        timelineTitle: 'ಪ್ರಗತಿ ವಿವರ',
      },
    },
    assistant: {
      heading: 'ಗ್ರಾಮಕನೆಕ್ಟ್ ಧ್ವನಿ ಸಹಾಯಕ',
      subtitle: 'ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಸಹಾಯ ಕೇಳಿ. ದೂರು ನೋಂದಣಿ ಮತ್ತು ಟ್ರ್ಯಾಕಿಂಗ್ ಮಾರ್ಗದರ್ಶನ ಪಡೆಯಿರಿ.',
      kannadaGreeting: 'ನಮಸ್ಕಾರ! ಗ್ರಾಮಕನೆಕ್ಟ್‌ಗೆ ಸ್ವಾಗತ. ದೂರು ನೋಂದಾಯಿಸಲು ಅಥವಾ ಟ್ರ್ಯಾಕ್ ಮಾಡಲು ನಾನು ನಿಮಗೆ ಸಹಾಯ ಮಾಡುತ್ತೇನೆ.',
      englishGreeting:
        'Namaskara! Welcome to GramConnect. Ask me how to register a complaint, track its status, or learn about Gram Panchayat services.',
      voiceBtn: 'ಮಾತನಾಡಲು ಪ್ರಾರಂಭಿಸಿ',
      stopVoiceBtn: 'ಕೇಳುವುದನ್ನು ನಿಲ್ಲಿಸಿ',
      listening: 'ಕೇಳಲಾಗುತ್ತಿದೆ… ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ',
      repeatBtn: 'ಮತ್ತೆ ಕೇಳಿ',
      muteBtn: 'ಧ್ವನಿ ಮ್ಯೂಟ್',
      unmuteBtn: 'ಧ್ವನಿ ಆನ್',
      welcomeBtn: 'ಸ್ವಾಗತ ಕೇಳಿ',
      inputPlaceholder: 'ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ…',
      askBtn: 'ಕೇಳಿ',
      thinking: 'ಉತ್ತರವನ್ನು ಪಡೆಯಲಾಗುತ್ತಿದೆ…',
      youLabel: 'ನೀವು',
      assistantLabel: 'ಗ್ರಾಮಕನೆಕ್ಟ್ ಸಹಾಯಕ',
      quickGuideTitle: 'ತ್ವರಿತ ಮಾರ್ಗದರ್ಶಿ',
      quickPrompts: [
        'ದೂರು ನೋಂದಾಯಿಸುವುದು ಹೇಗೆ?',
        'ನನ್ನ ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡುವುದು ಹೇಗೆ?',
        'ಯಾವ ದೂರಿನ ವರ್ಗಗಳು ಲಭ್ಯವಿವೆ?',
        'ಸಮಸ್ಯೆಯ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡುವುದು ಹೇಗೆ?',
      ],
      micUnsupported:
        'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೆಳಗೆ ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ.',
      micDenied: 'ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿಯನ್ನು ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಅನುಮತಿ ನೀಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
      clearChat: 'ಮರುಹೊಂದಿಸಿ',
      quickBadge: 'ತ್ವರಿತ ಮಾರ್ಗದರ್ಶಿ',
      aiBadge: 'ಸಹಾಯಕ',
      openRegisterBtn: 'ದೂರು ನೋಂದಣಿ ಪುಟಕ್ಕೆ ಹೋಗಿ',
      openTrackBtn: 'ಟ್ರ್ಯಾಕ್ ಪುಟಕ್ಕೆ ಹೋಗಿ',
    },
    admin: {
      loginTitle: 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ನಿರ್ವಾಹಕ ಪೋರ್ಟಲ್',
      loginDesc:
        'ದೂರುಗಳನ್ನು ಪರಿಶೀಲಿಸಲು, ಫೋಟೋಗಳನ್ನು ವೀಕ್ಷಿಸಲು ಮತ್ತು ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸಲು ನಿಮ್ಮ ಅಧಿಕೃತ Google ಖಾತೆಯೊಂದಿಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
      signInGoogle: 'Google ಮೂಲಕ ಸೈನ್ ಇನ್',
      signingIn: 'ಸೈನ್ ಇನ್ ಆಗುತ್ತಿದೆ…',
      unauthorizedTitle: 'ಪ್ರವೇಶ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ',
      unauthorizedDesc:
        'ನಿಮ್ಮ Google ಖಾತೆಗೆ ಇನ್ನೂ ನಿರ್ವಾಹಕ ಅನುಮತಿ ಇಲ್ಲ. ದಯವಿಟ್ಟು ಮುಖ್ಯ ನಿರ್ವಾಹಕರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
      signOut: 'ಸೈನ್ ಔಟ್',
      dashboardTitle: 'ದೂರು ನಿರ್ವಹಣೆ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
      dashboardSubtitle: 'ನಾಗರಿಕರ ದೂರುಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ನೈಜ ಸ್ಥಿತಿಯನ್ನು ಪ್ರಕಟಿಸಿ.',
      refreshBtn: 'ನವೀಕರಿಸಿ',
      seedBtn: 'ಮಾದರಿ ದೂರುಗಳನ್ನು ಸೇರಿಸಿ',
      seedingBtn: 'ಸೇರಿಸಲಾಗುತ್ತಿದೆ…',
      seedDone: 'ಮಾದರಿ ದೂರುಗಳನ್ನು ಡೇಟಾಬೇಸ್‌ಗೆ ಸೇರಿಸಲಾಗಿದೆ.',
      kpis: {
        total: 'ಒಟ್ಟು ದೂರುಗಳು',
        pending: 'ಬಾಕಿ ಇರುವವು',
        inProgress: 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
        resolved: 'ಪರಿಹಾರವಾಗಿದೆ',
      },
      searchPlaceholder: 'ಐಡಿ, ಹೆಸರು, ಗ್ರಾಮ ಅಥವಾ ಜಿಲ್ಲೆಯಿಂದ ಹುಡುಕಿ…',
      allCategories: 'ಎಲ್ಲಾ ವರ್ಗಗಳು',
      allStatuses: 'ಎಲ್ಲಾ ಸ್ಥಿತಿಗಳು',
      table: {
        id: 'ದೂರು ಐಡಿ',
        citizen: 'ನಾಗರಿಕ',
        location: 'ಸ್ಥಳ',
        category: 'ವರ್ಗ',
        date: 'ದಿನಾಂಕ',
        status: 'ಸ್ಥಿತಿ',
        action: 'ಕ್ರಿಯೆ',
        manageBtn: 'ವೀಕ್ಷಿಸಿ ಮತ್ತು ನವೀಕರಿಸಿ',
        empty: 'ಇನ್ನೂ ಯಾವುದೇ ದೂರುಗಳು ನೋಂದಣಿಯಾಗಿಲ್ಲ.',
        emptyFiltered: 'ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಹೊಂದುವ ದೂರುಗಳಿಲ್ಲ.',
      },
      modal: {
        title: 'ದೂರಿನ ವಿವರಗಳು',
        close: 'ಮುಚ್ಚಿ',
        mobile: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
        village: 'ಗ್ರಾಮ',
        gp: 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ',
        talukDistrict: 'ತಾಲೂಕು / ಜಿಲ್ಲೆ',
        category: 'ವರ್ಗ',
        description: 'ಸಮಸ್ಯೆಯ ವಿವರಣೆ',
        evidencePhoto: 'ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಚಿತ್ರ',
        noPhoto: 'ಈ ದೂರಿಗೆ ಯಾವುದೇ ಚಿತ್ರ ಲಗತ್ತಿಸಲಾಗಿಲ್ಲ.',
        loadingPhoto: 'ಚಿತ್ರ ಲೋಡ್ ಆಗುತ್ತಿದೆ…',
        updateStatus: 'ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸಿ',
        remarksLabel: 'ನಿರ್ವಾಹಕರ ಟಿಪ್ಪಣಿ',
        remarksPlaceholder: 'ಪರಿಶೀಲನಾ ವಿವರಗಳು ಅಥವಾ ಕ್ರಮದ ಟಿಪ್ಪಣಿಯನ್ನು ಸೇರಿಸಿ…',
        saveBtn: 'ನವೀಕರಣ ಉಳಿಸಿ',
        savingBtn: 'ಉಳಿಸಲಾಗುತ್ತಿದೆ…',
        savedToast: 'ಸ್ಥಿತಿ ಮತ್ತು ಟಿಪ್ಪಣಿ ಯಶಸ್ವಿಯಾಗಿ ನವೀಕರಣಗೊಂಡಿದೆ.',
      },
      officers: {
        tabComplaints: 'ದೂರುಗಳು',
        tabOfficers: 'ಅಧಿಕೃತ ಅಧಿಕಾರಿಗಳು',
        title: 'ಅಧಿಕೃತ ನಿರ್ವಾಹಕ ಅಧಿಕಾರಿಗಳು',
        desc: 'ಅಧಿಕಾರಿಯ Firebase User UID ಮೂಲಕ ಪ್ರವೇಶ ನೀಡಿ ಅಥವಾ ತೆಗೆದುಹಾಕಿ.',
        uidLabel: 'ಬಳಕೆದಾರ UID',
        emailLabel: 'ಅಧಿಕಾರಿಯ ಇಮೇಲ್',
        nameLabel: 'ಅಧಿಕಾರಿಯ ಹೆಸರು',
        addBtn: 'ಅಧಿಕಾರಿ ಸೇರಿಸಿ',
        removeBtn: 'ತೆಗೆದುಹಾಕಿ',
        primaryAdminLabel: 'ಮುಖ್ಯ ನಿರ್ವಾಹಕರು',
        yourUidLabel: 'ನಿಮ್ಮ User UID',
      },
    },
    categories: {
      'Water Supply': 'ಕುಡಿಯುವ ನೀರು',
      'Road Problems': 'ರಸ್ತೆ ಸಮಸ್ಯೆಗಳು',
      'Street Lights': 'ಬೀದಿ ದೀಪಗಳು',
      Drainage: 'ಚರಂಡಿ',
      Sanitation: 'ಸ್ವಚ್ಛತೆ',
      Electricity: 'ವಿದ್ಯುತ್',
      'Waste Management': 'ತ್ಯಾಜ್ಯ ನಿರ್ವಹಣೆ',
      'Other Issues': 'ಇತರೆ ಸಮಸ್ಯೆಗಳು',
    },
    statuses: {
      Submitted: 'ಸಲ್ಲಿಸಲಾಗಿದೆ',
      'Under Review': 'ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ',
      'In Progress': 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
      Resolved: 'ಪರಿಹಾರವಾಗಿದೆ',
      Rejected: 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ',
    },
    footer: {
      about: 'ಗ್ರಾಮಕನೆಕ್ಟ್ ಗ್ರಾಮಸ್ಥರನ್ನು ಪಾರದರ್ಶಕ ದೂರು ಪರಿಹಾರಕ್ಕಾಗಿ ನೇರವಾಗಿ ಗ್ರಾಮ ಪಂಚಾಯಿತಿಗೆ ಸಂಪರ್ಕಿಸುತ್ತದೆ.',
      linksTitle: 'ತ್ವರಿತ ಕೊಂಡಿಗಳು',
      helplineTitle: 'ನಾಗರಿಕ ಸಹಾಯ',
      helplineNote: 'ಆನ್‌ಲೈನ್ ದೂರು ನೋಂದಣಿ ಮತ್ತು ಟ್ರ್ಯಾಕಿಂಗ್ ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ 24/7 ಲಭ್ಯವಿದೆ.',
      copyright: 'GramConnect · ನಿಮ್ಮ ಸಮಸ್ಯೆ, ನಮ್ಮ ಜವಾಬ್ದಾರಿ.',
    },
  },
};
