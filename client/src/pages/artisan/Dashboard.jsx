import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import api from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import { useAuthLang } from '../../context/AuthLangContext';
import LanguageSelector from '../../components/auth/LanguageSelector';
import { SpotlightCard } from '../../components/ui/spotlight-card';
import {
  isVoiceGuidanceEnabled,
  setVoiceGuidanceEnabled,
  speakText,
  stopSpeaking,
} from '../../utils/voiceGuidance';

const DASHBOARD_COPY = {
  en: {
    mobileTitle: 'Artisan Dashboard',
    menu: 'Menu ☰',
    closeMenu: 'Close Menu',
    workspace: 'Artisan Workspace',
    logout: 'Logout',
    tabs: {
      overview: 'Overview',
      products: 'My Products',
      'add-product': 'Add New Product',
      orders: 'Orders',
      bulk: 'Bulk Inquiries',
      passports: 'My Craft Passport',
      profile: 'My Profile',
    },
    pendingBannerTitle: 'Approval Status: Pending Admin Review',
    pendingBannerDesc:
      'Your artisan profile has been submitted. Our team will review your details before approving your products for publication.',
    loading: 'Loading your dashboard...',
    totalProducts: 'Total Products',
    activeProducts: 'Active Products',
    pendingApproval: 'Pending Approval',
    totalOrders: 'Total Orders',
    recentOrders: 'Recent Orders',
    recentActivity: 'Recent Activity',
    liveDb: 'Live DB',
    mockPreview: 'Mock Preview',
    noOrdersYet: 'No orders placed for your crafts yet.',
    orderPrefix: 'Order #',
    buyerLabel: 'Buyer:',
    customerFallback: 'Customer',
    craftPrefix: 'Craft',
    myProductsTitle: 'My Products',
    newInStudio: '+ New in AI Studio',
    noProductsYet:
      'You have not added any products yet. Open AI Studio to create your first draft!',
    deleteBtn: 'Delete',
    addProductTitle: 'Add New Product',
    addProductDesc:
      'Use the MyCraft AI Studio to upload a raw photo, generate multilingual stories, and get a fair price suggestion.',
    addProductPendingNote:
      'Note: Your account is currently pending admin approval. You can save drafts in AI Studio, and submit them for publication once approved.',
    ordersTitle: 'Orders',
    noOrdersSimple: 'No orders yet.',
    bulkTitle: 'Bulk Inquiries',
    noBulkYet: 'No corporate bulk inquiries for your crafts yet.',
    qtyLabel: 'Qty:',
    estLabel: 'Est:',
    daysLabel: 'days',
    passportsTitle: 'My Craft Passports',
    noPassportsYet: 'No Digital Craft Passports issued yet.',
    editionLabel: 'Edition',
    verifyPassport: 'Verify Passport →',
    settings: 'Settings',
    profileAndHelp: 'Profile & Help',
    edit: 'Edit',
    cancel: 'Cancel',
    fullName: 'Full Name',
    businessName: 'Artisan / Business Name',
    state: 'State',
    district: 'District',
    village: 'Village / Town',
    craftSpec: 'Craft Specialization',
    shortBio: 'Short Biography',
    saveChanges: 'Save Changes',
    appLanguage: 'App Language',
    change: 'Change',
    voiceGuidance: 'Voice Guidance',
    readScreensAloud: 'Read screens aloud',
    on: 'On',
    off: 'Off',
    workshopLocation: 'Workshop Location',
    update: 'Update',
    needHelp: 'Need Help?',
    freeSupport: 'Free artisan support in Kannada, Hindi & English.',
    callHelpline: '📞 Call MyCraft Helpline: 1800-123-CRAFT',
    helplineHours: 'Mon–Sat, 9:00 AM – 6:00 PM IST',
    helplineEmail: 'support@mycraft.in',
    helplineTip1: '• AI Studio photo upload & pricing help',
    helplineTip2: '• Craft Passport & admin approval status',
    helplineTip3: '• Order fulfillment & artisan payout support',
    switchMarketplace: '→ Switch to Customer Marketplace',
    mockTips: [
      { id: 'm1', text: 'Tip: Upload a raw phone photo in AI Studio to generate stories in English, Kannada & Hindi.', time: 'Sample guide' },
      { id: 'm2', text: 'Tip: Every craft gets a unique SHA-256 Digital Craft Passport.', time: 'Sample guide' },
    ],
  },
  kn: {
    mobileTitle: 'ಕಲಾವಿದರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    menu: 'ಮೆನು ☰',
    closeMenu: 'ಮೆನು ಮುಚ್ಚಿ',
    workspace: 'ಕಲಾವಿದರ ಕಾರ್ಯಕ್ಷೇತ್ರ',
    logout: 'ಲಾಗ್‌ಔಟ್',
    tabs: {
      overview: 'ಅವಲೋಕನ',
      products: 'ನನ್ನ ಕಲೆಗಳು',
      'add-product': 'ಹೊಸ ಕಲೆ ಸೇರಿಸಿ',
      orders: 'ಆರ್ಡರ್‌ಗಳು',
      bulk: 'ಸಗಟು ವಿಚಾರಣೆಗಳು',
      passports: 'ನನ್ನ ಕ್ರಾಫ್ಟ್ ಪಾಸ್‌ಪೋರ್ಟ್',
      profile: 'ನನ್ನ ಪ್ರೊಫೈಲ್',
    },
    pendingBannerTitle: 'ಅನುಮೋದನೆ ಸ್ಥಿತಿ: ನಿರ್ವಾಹಕರ ಪರಿಶೀಲನೆ ಬಾಕಿ ಇದೆ',
    pendingBannerDesc:
      'ನಿಮ್ಮ ಕಲಾವಿದರ ಪ್ರೊಫೈಲ್ ಸಲ್ಲಿಸಲಾಗಿದೆ. ಪ್ರಕಟಣೆಗೆ ಅನುಮೋದಿಸುವ ಮೊದಲು ನಮ್ಮ ತಂಡವು ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತದೆ.',
    loading: 'ನಿಮ್ಮ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
    totalProducts: 'ಒಟ್ಟು ಕಲೆಗಳು',
    activeProducts: 'ಸಕ್ರಿಯ ಕಲೆಗಳು',
    pendingApproval: 'ಅನುಮೋದನೆ ಬಾಕಿ',
    totalOrders: 'ಒಟ್ಟು ಆರ್ಡರ್‌ಗಳು',
    recentOrders: 'ಇತ್ತೀಚಿನ ಆರ್ಡರ್‌ಗಳು',
    recentActivity: 'ಇತ್ತೀಚಿನ ಚಟುವಟಿಕೆ',
    liveDb: 'ಲೈವ್ DB',
    mockPreview: 'ಮಾದರಿ ನೋಟ',
    noOrdersYet: 'ನಿಮ್ಮ ಕಲೆಗಳಿಗೆ ಇನ್ನೂ ಯಾವುದೇ ಆರ್ಡರ್‌ಗಳು ಬಂದಿಲ್ಲ.',
    orderPrefix: 'ಆರ್ಡರ್ #',
    buyerLabel: 'ಖರೀದಿದಾರರು:',
    customerFallback: 'ಗ್ರಾಹಕ',
    craftPrefix: 'ಕಲೆ',
    myProductsTitle: 'ನನ್ನ ಕಲೆಗಳು',
    newInStudio: '+ AI ಸ್ಟುಡಿಯೋದಲ್ಲಿ ಹೊಸದು',
    noProductsYet:
      'ನೀವು ಇನ್ನೂ ಯಾವುದೇ ಕಲೆಗಳನ್ನು ಸೇರಿಸಿಲ್ಲ. ನಿಮ್ಮ ಮೊದಲ ಕರಡು ರಚಿಸಲು AI ಸ್ಟುಡಿಯೋ ತೆರೆಯಿರಿ!',
    deleteBtn: 'ಅಳಿಸಿ',
    addProductTitle: 'ಹೊಸ ಕಲೆ ಸೇರಿಸಿ',
    addProductDesc:
      'ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಲು, ಬಹುಭಾಷಾ ಕಥೆಗಳನ್ನು ರಚಿಸಲು ಮತ್ತು ನ್ಯಾಯಯುತ ಬೆಲೆ ಸಲಹೆ ಪಡೆಯಲು MyCraft AI ಸ್ಟುಡಿಯೋ ಬಳಸಿ.',
    addProductPendingNote:
      'ಸೂಚನೆ: ನಿಮ್ಮ ಖಾತೆಗೆ ನಿರ್ವಾಹಕರ ಅನುಮೋದನೆ ಬಾಕಿ ಇದೆ. ನೀವು AI ಸ್ಟುಡಿಯೋದಲ್ಲಿ ಕರಡುಗಳನ್ನು ಉಳಿಸಬಹುದು.',
    ordersTitle: 'ಆರ್ಡರ್‌ಗಳು',
    noOrdersSimple: 'ಇನ್ನೂ ಆರ್ಡರ್‌ಗಳಿಲ್ಲ.',
    bulkTitle: 'ಸಗಟು ವಿಚಾರಣೆಗಳು',
    noBulkYet: 'ನಿಮ್ಮ ಕಲೆಗಳಿಗೆ ಇನ್ನೂ ಸಗಟು ವಿಚಾರಣೆಗಳಿಲ್ಲ.',
    qtyLabel: 'ಪ್ರಮಾಣ:',
    estLabel: 'ಅಂದಾಜು:',
    daysLabel: 'ದಿನಗಳು',
    passportsTitle: 'ನನ್ನ ಕ್ರಾಫ್ಟ್ ಪಾಸ್‌ಪೋರ್ಟ್‌ಗಳು',
    noPassportsYet: 'ಇನ್ನೂ ಯಾವುದೇ ಡಿಜಿಟಲ್ ಕ್ರಾಫ್ಟ್ ಪಾಸ್‌ಪೋರ್ಟ್ ನೀಡಲಾಗಿಲ್ಲ.',
    editionLabel: 'ಆವೃತ್ತಿ',
    verifyPassport: 'ಪಾಸ್‌ಪೋರ್ಟ್ ಪರಿಶೀಲಿಸಿ →',
    settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    profileAndHelp: 'ಪ್ರೊಫೈಲ್ ಮತ್ತು ಸಹಾಯ',
    edit: 'ತಿದ್ದುಪಡಿ',
    cancel: 'ರದ್ದುಮಾಡಿ',
    fullName: 'ಪೂರ್ಣ ಹೆಸರು',
    businessName: 'ಕಲಾವಿದರ / ವ್ಯಾಪಾರದ ಹೆಸರು',
    state: 'ರಾಜ್ಯ',
    district: 'ಜಿಲ್ಲೆ',
    village: 'ಗ್ರಾಮ / ಪಟ್ಟಣ',
    craftSpec: 'ಕಲಾ ಪರಿಣತಿ',
    shortBio: 'ಸಂಕ್ಷಿಪ್ತ ಪರಿಚಯ',
    saveChanges: 'ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ',
    appLanguage: 'ಆ್ಯಪ್ ಭಾಷೆ',
    change: 'ಬದಲಾಯಿಸಿ',
    voiceGuidance: 'ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ',
    readScreensAloud: 'ಪರದೆಯನ್ನು ಜೋರಾಗಿ ಓದಿ',
    on: 'ಚಾಲೂ',
    off: 'ಬಂದ್',
    workshopLocation: 'ಕಾರ್ಯಾಗಾರದ ಸ್ಥಳ',
    update: 'ನವೀಕರಿಸಿ',
    needHelp: 'ಸಹಾಯ ಬೇಕೇ?',
    freeSupport: 'ಕನ್ನಡ, ಹಿಂದಿ ಮತ್ತು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಉಚಿತ ಕಲಾವಿದರ ಬೆಂಬಲ.',
    callHelpline: '📞 MyCraft ಸಹಾಯವಾಣಿ: 1800-123-CRAFT',
    helplineHours: 'ಸೋಮ–ಶನಿ, ಬೆಳಿಗ್ಗೆ 9:00 – ಸಂಜೆ 6:00 IST',
    helplineEmail: 'support@mycraft.in',
    helplineTip1: '• AI ಸ್ಟುಡಿಯೋ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮತ್ತು ಬೆಲೆ ಸಹಾಯ',
    helplineTip2: '• ಕ್ರಾಫ್ಟ್ ಪಾಸ್‌ಪೋರ್ಟ್ ಮತ್ತು ಅನುಮೋದನೆ ಸ್ಥಿತಿ',
    helplineTip3: '• ಆರ್ಡರ್ ಪೂರೈಕೆ ಮತ್ತು ಪಾವತಿ ಬೆಂಬಲ',
    switchMarketplace: '→ ಗ್ರಾಹಕ ಮಾರುಕಟ್ಟೆಗೆ ಬದಲಾಯಿಸಿ',
    mockTips: [
      { id: 'm1', text: 'ಸಲಹೆ: ಇಂಗ್ಲಿಷ್, ಕನ್ನಡ ಮತ್ತು ಹಿಂದಿಯಲ್ಲಿ ಕಥೆಗಳನ್ನು ರಚಿಸಲು AI ಸ್ಟುಡಿಯೋದಲ್ಲಿ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.', time: 'ಮಾದರಿ ಮಾರ್ಗದರ್ಶಿ' },
      { id: 'm2', text: 'ಸಲಹೆ: ಪ್ರತಿ ಕಲೆಗೂ ವಿಶಿಷ್ಟ SHA-256 ಡಿಜಿಟಲ್ ಕ್ರಾಫ್ಟ್ ಪಾಸ್‌ಪೋರ್ಟ್ ಸಿಗುತ್ತದೆ.', time: 'ಮಾದರಿ ಮಾರ್ಗದರ್ಶಿ' },
    ],
  },
  hi: {
    mobileTitle: 'कारीगर डैशबोर्ड',
    menu: 'मेनू ☰',
    closeMenu: 'मेनू बंद करें',
    workspace: 'कारीगर कार्यक्षेत्र',
    logout: 'लॉगआउट',
    tabs: {
      overview: 'अवलोकन',
      products: 'मेरे शिल्प',
      'add-product': 'नया शिल्प जोड़ें',
      orders: 'ऑर्डर',
      bulk: 'थोक पूछताछ',
      passports: 'मेरा क्राफ्ट पासपोर्ट',
      profile: 'मेरी प्रोफ़ाइल',
    },
    pendingBannerTitle: 'स्वीकृति स्थिति: एडमिन समीक्षा लंबित',
    pendingBannerDesc:
      'आपकी कारीगर प्रोफ़ाइल सबमिट हो गई है। उत्पादों को प्रकाशित करने से पहले हमारी टीम विवरण की समीक्षा करेगी।',
    loading: 'आपका डैशबोर्ड लोड हो रहा है...',
    totalProducts: 'कुल शिल्प',
    activeProducts: 'सक्रिय शिल्प',
    pendingApproval: 'स्वीकृति लंबित',
    totalOrders: 'कुल ऑर्डर',
    recentOrders: 'हालिया ऑर्डर',
    recentActivity: 'हालिया गतिविधि',
    liveDb: 'लाइव DB',
    mockPreview: 'नमूना दृश्य',
    noOrdersYet: 'आपके शिल्पों के लिए अभी तक कोई ऑर्डर नहीं आया है।',
    orderPrefix: 'ऑर्डर #',
    buyerLabel: 'खरीदार:',
    customerFallback: 'ग्राहक',
    craftPrefix: 'शिल्प',
    myProductsTitle: 'मेरे शिल्प',
    newInStudio: '+ AI स्टूडियो में नया जोड़ें',
    noProductsYet:
      'आपने अभी तक कोई शिल्प नहीं जोड़ा है। अपना पहला ड्राफ्ट बनाने के लिए AI स्टूडियो खोलें!',
    deleteBtn: 'हटाएं',
    addProductTitle: 'नया शिल्प जोड़ें',
    addProductDesc:
      'फोटो अपलोड करने, बहुभाषी कहानियाँ बनाने और उचित मूल्य सुझाव पाने के लिए MyCraft AI स्टूडियो का उपयोग करें।',
    addProductPendingNote:
      'नोट: आपका खाता अभी एडमिन स्वीकृति के लिए लंबित है। आप AI स्टूडियो में ड्राफ्ट सहेज सकते हैं।',
    ordersTitle: 'ऑर्डर',
    noOrdersSimple: 'अभी तक कोई ऑर्डर नहीं।',
    bulkTitle: 'थोक पूछताछ',
    noBulkYet: 'आपके शिल्पों के लिए अभी कोई थोक पूछताछ नहीं है।',
    qtyLabel: 'मात्रा:',
    estLabel: 'अनुमानित:',
    daysLabel: 'दिन',
    passportsTitle: 'मेरे क्राफ्ट पासपोर्ट',
    noPassportsYet: 'अभी तक कोई डिजिटल क्राफ्ट पासपोर्ट जारी नहीं हुआ है।',
    editionLabel: 'संस्करण',
    verifyPassport: 'पासपोर्ट सत्यापित करें →',
    settings: 'सेटिंग्स',
    profileAndHelp: 'प्रोफ़ाइल और सहायता',
    edit: 'संपादित करें',
    cancel: 'रद्द करें',
    fullName: 'पूरा नाम',
    businessName: 'कारीगर / व्यवसाय का नाम',
    state: 'राज्य',
    district: 'जिला',
    village: 'गाँव / शहर',
    craftSpec: 'शिल्प विशेषज्ञता',
    shortBio: 'संक्षिप्त परिचय',
    saveChanges: 'बदलाव सहेजें',
    appLanguage: 'ऐप की भाषा',
    change: 'बदलें',
    voiceGuidance: 'आवाज़ मार्गदर्शन',
    readScreensAloud: 'स्क्रीन को ज़ोर से पढ़ें',
    on: 'चालू',
    off: 'बंद',
    workshopLocation: 'कार्यशाला स्थान',
    update: 'अपडेट करें',
    needHelp: 'मदद चाहिए?',
    freeSupport: 'कन्नड़, हिन्दी और अंग्रेज़ी में मुफ़्त कारीगर सहायता।',
    callHelpline: '📞 MyCraft हेल्पलाइन: 1800-123-CRAFT',
    helplineHours: 'सोम–शनि, सुबह 9:00 – शाम 6:00 IST',
    helplineEmail: 'support@mycraft.in',
    helplineTip1: '• AI स्टूडियो फोटो अपलोड और कीमत सहायता',
    helplineTip2: '• क्राफ्ट पासपोर्ट और एडमिन स्वीकृति स्थिति',
    helplineTip3: '• ऑर्डर और कारीगर भुगतान सहायता',
    switchMarketplace: '→ ग्राहक बाज़ार में जाएं',
    mockTips: [
      { id: 'm1', text: 'सुझाव: अंग्रेज़ी, कन्नड़ और हिन्दी में कहानियाँ बनाने के लिए AI स्टूडियो में फोटो अपलोड करें।', time: 'सैंपल गाइड' },
      { id: 'm2', text: 'सुझाव: हर शिल्प को एक अनूठा SHA-256 डिजिटल क्राफ्ट पासपोर्ट मिलता है।', time: 'सैंपल गाइड' },
    ],
  },
};

const SIDEBAR_ITEMS = [
  { id: 'overview' },
  { id: 'products' },
  { id: 'add-product' },
  { id: 'orders' },
  { id: 'bulk' },
  { id: 'passports' },
  { id: 'profile' },
];

function Dashboard() {
  const { user, artisan: ctxArtisan, logout, updateSessionProfile } = useAuth();
  const { lang, setLang } = useAuthLang();
  const c = DASHBOARD_COPY[lang] || DASHBOARD_COPY.en;
  const location = useLocation();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingProfile, setEditingProfile] = useState(false);
  const [voiceGuidance, setVoiceGuidance] = useState(() => isVoiceGuidanceEnabled());
  const [helplineNote, setHelplineNote] = useState(false);

  // Editable profile form inside My Profile tab
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    displayName: '',
    state: '',
    district: '',
    village: '',
    craft: '',
    bio: '',
  });
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  const submittedNotice = location.state?.profileSubmittedMessage || '';

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/artisans/dashboard');
      setDashboard(data);
      setProfileForm({
        fullName: data.user?.name || '',
        displayName: data.artisan?.displayName || '',
        state: data.artisan?.state || '',
        district: data.artisan?.district || '',
        village: data.artisan?.village || '',
        craft: data.artisan?.craft || '',
        bio: data.artisan?.bio || '',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/auth/artisan/login', { replace: true });
  };

  const handleDeleteProduct = async (productId, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setError('');
    try {
      await api.delete(`/studio/${productId}`);
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete product.');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileSavedMsg('');
    try {
      const { data } = await api.post('/artisans/complete-profile', profileForm);
      updateSessionProfile({ user: data.user, artisan: data.artisan });
      setProfileSavedMsg('Profile updated successfully.');
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    }
  };

  const artisan = dashboard?.artisan || ctxArtisan;
  const stats = dashboard?.stats || {
    totalProducts: 0,
    activeProducts: 0,
    pendingApproval: 0,
    totalOrders: 0,
  };
  const products = dashboard?.products || [];
  const orders = dashboard?.recentOrders || [];
  const bulkInquiries = dashboard?.bulkInquiries || [];
  const passports = dashboard?.passports || [];

  const artisanDisplayName =
    artisan?.displayName || dashboard?.user?.name || user?.name || 'Artisan';

  const toggleVoiceGuidance = () => {
    setVoiceGuidance((prev) => {
      const next = !prev;
      setVoiceGuidanceEnabled(next);
      if (next) {
        const msg =
          lang === 'kn'
            ? 'ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ ಆನ್ ಆಗಿದೆ.'
            : lang === 'hi'
            ? 'वॉइस गाइडेंस चालू है।'
            : 'Voice guidance is now on.';
        speakText(msg, lang);
      }
      return next;
    });
  };

  useEffect(() => {
    if (!voiceGuidance || loading) return;
    const prompts = {
      en: {
        overview: `Overview. You have ${stats.totalProducts} products and ${stats.totalOrders} orders.`,
        products: `My Products. Showing ${products.length} crafts.`,
        'add-product': 'Add New Product. Tap the card to open AI Studio and upload your craft photo.',
        orders: `Orders. You have ${orders.length} orders.`,
        bulk: `Bulk Inquiries. You have ${bulkInquiries.length} inquiries.`,
        passports: `My Craft Passports. ${passports.length} passports issued.`,
        profile: 'Profile and Help. Manage your artisan details, language, and voice guidance.',
      },
      kn: {
        overview: `ಅವಲೋಕನ. ನಿಮ್ಮ ಬಳಿ ${stats.totalProducts} ಕಲಾಕೃತಿಗಳು ಮತ್ತು ${stats.totalOrders} ಆರ್ಡರ್‌ಗಳಿವೆ.`,
        products: `ನನ್ನ ಕಲಾಕೃತಿಗಳು. ಒಟ್ಟು ${products.length} ಕಲಾಕೃತಿಗಳು.`,
        'add-product': 'ಹೊಸ ಕಲಾಕೃತಿ ಸೇರಿಸಿ. AI ಸ್ಟುಡಿಯೋ ತೆರೆಯಲು ಕಾರ್ಡ್ ಮೇಲೆ ಟ್ಯಾಪ್ ಮಾಡಿ.',
        orders: `ಆರ್ಡರ್‌ಗಳು. ಒಟ್ಟು ${orders.length} ಆರ್ಡರ್‌ಗಳಿವೆ.`,
        bulk: `ಬಲ್ಕ್ ವಿಚಾರಣೆಗಳು. ${bulkInquiries.length} ವಿಚಾರಣೆಗಳಿವೆ.`,
        passports: `ನನ್ನ ಕ್ರಾಫ್ಟ್ ಪಾಸ್‌ಪೋರ್ಟ್. ${passports.length} ಪಾಸ್‌ಪೋರ್ಟ್‌ಗಳು.`,
        profile: 'ಪ್ರೊಫೈಲ್ ಮತ್ತು ಸಹಾಯ. ಭಾಷೆ ಮತ್ತು ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನವನ್ನು ಬದಲಾಯಿಸಿ.',
      },
      hi: {
        overview: `सारांश। आपके पास ${stats.totalProducts} उत्पाद और ${stats.totalOrders} ऑर्डर हैं।`,
        products: `मेरे उत्पाद। कुल ${products.length} शिल्प दिखाए जा रहे हैं।`,
        'add-product': 'नया उत्पाद जोड़ें। AI स्टूडियो खोलने के लिए कार्ड पर टैप करें।',
        orders: `ऑर्डर। आपके पास ${orders.length} ऑर्डर हैं।`,
        bulk: `थोक पूछताछ। ${bulkInquiries.length} पूछताछ उपलब्ध हैं।`,
        passports: `मेरा क्राफ्ट पासपोर्ट। ${passports.length} पासपोर्ट जारी किए गए हैं।`,
        profile: 'प्रोफ़ाइल और सहायता। अपनी भाषा और वॉइस गाइडेंस यहाँ बदलें।',
      },
    };
    const msg = (prompts[lang] || prompts.en)[activeTab];
    if (msg) speakText(msg, lang);
  }, [activeTab, voiceGuidance, loading, lang]);

  useEffect(() => () => stopSpeaking(), []);

  const selectTab = (id) => {
    setActiveTab(id);
    setSidebarOpen(false);
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-cream overflow-hidden">
      <img
        src="/images/bg-dashboard-mandala.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 w-full h-full object-cover opacity-[0.38] mix-blend-multiply z-0"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-6 lg:py-8 flex flex-col lg:flex-row gap-6">
        {/* Mobile sidebar toggle */}
        <div className="lg:hidden flex items-center justify-between bg-white border border-sand rounded-2xl p-3">
          <span className="font-serif font-bold text-ink text-sm">
            {c.mobileTitle}
          </span>
          <button
            type="button"
            onClick={() => setSidebarOpen((o) => !o)}
            className="px-3 py-1.5 rounded-xl border border-sand bg-cream text-xs font-semibold"
          >
            {sidebarOpen ? c.closeMenu : c.menu}
          </button>
        </div>

        {/* Sidebar Navigation */}
        <aside
          className={`${
            sidebarOpen ? 'block' : 'hidden'
          } lg:block w-full lg:w-64 shrink-0 bg-white border border-sand rounded-2xl p-4 h-fit space-y-1.5`}
        >
          <div className="px-2 py-2 mb-2 border-b border-sand flex items-center gap-3">
            <img
              src={artisan?.avatar || '/images/artisan-1.svg'}
              alt={artisanDisplayName}
              className="w-11 h-11 rounded-full object-cover border border-sand shrink-0 bg-cream"
            />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-terracotta">
                {c.workspace}
              </p>
              <p className="font-serif font-bold text-sm text-ink truncate">
                {artisanDisplayName}
              </p>
              <p className="text-[11px] text-muted truncate">
                {user?.mobileNumber || user?.email}
              </p>
            </div>
          </div>

          {SIDEBAR_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`relative w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive ? 'text-white' : 'text-ink hover:bg-cream'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="artisan-dash-tab"
                    className="absolute inset-0 rounded-xl bg-terracotta"
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  />
                )}
                <span className="relative z-10">{c.tabs[item.id]}</span>
              </button>
            );
          })}

          <div className="pt-2 mt-2 border-t border-sand">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-700 hover:bg-red-50 transition"
            >
              {c.logout}
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
          {/* Pending approval banner (shown on overview) */}
          {activeTab === 'overview' && artisan && !artisan.approved && (
            <div className="p-4 rounded-2xl bg-terracotta/10 border border-terracotta/30 text-sm text-ink space-y-1">
              <p className="font-semibold text-terracotta">
                {c.pendingBannerTitle}
              </p>
              <p className="text-xs text-ink">
                {submittedNotice || c.pendingBannerDesc}
              </p>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="bg-white border border-sand rounded-2xl p-10 text-center text-sm text-muted">
              {c.loading}
            </div>
          ) : (
            <>
              {/* OVERVIEW TAB */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Stats */}
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <SpotlightCard
                      color="rgba(192, 86, 33, 0.14)"
                      size={260}
                      className="bg-white border-sand p-5 shadow-sm hover:shadow-md transition"
                    >
                      <p className="text-xs text-muted">{c.totalProducts}</p>
                      <p className="font-serif text-3xl font-bold text-ink mt-1">
                        {stats.totalProducts}
                      </p>
                    </SpotlightCard>
                    <SpotlightCard
                      color="rgba(192, 86, 33, 0.14)"
                      size={260}
                      className="bg-white border-sand p-5 shadow-sm hover:shadow-md transition"
                    >
                      <p className="text-xs text-muted">{c.activeProducts}</p>
                      <p className="font-serif text-3xl font-bold text-forest mt-1">
                        {stats.activeProducts}
                      </p>
                    </SpotlightCard>
                    <SpotlightCard
                      color="rgba(192, 86, 33, 0.14)"
                      size={260}
                      className="bg-white border-sand p-5 shadow-sm hover:shadow-md transition"
                    >
                      <p className="text-xs text-muted">{c.pendingApproval}</p>
                      <p className="font-serif text-3xl font-bold text-terracotta mt-1">
                        {stats.pendingApproval}
                      </p>
                    </SpotlightCard>
                    <SpotlightCard
                      color="rgba(192, 86, 33, 0.14)"
                      size={260}
                      className="bg-white border-sand p-5 shadow-sm hover:shadow-md transition"
                    >
                      <p className="text-xs text-muted">{c.totalOrders}</p>
                      <p className="font-serif text-3xl font-bold text-indigo mt-1">
                        {stats.totalOrders}
                      </p>
                    </SpotlightCard>
                  </div>

                  {/* Recent Orders & Recent Activity */}
                  <div className="grid gap-6 lg:grid-cols-2">
                    <SpotlightCard
                      color="rgba(192, 86, 33, 0.10)"
                      size={320}
                      className="bg-white border-sand p-6 space-y-3 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <h2 className="font-serif text-lg font-bold text-ink">
                          {c.recentOrders}
                        </h2>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-forest/10 text-forest font-medium">
                          {c.liveDb}
                        </span>
                      </div>
                      {orders.length === 0 ? (
                        <p className="text-xs text-muted py-4">
                          {c.noOrdersYet}
                        </p>
                      ) : (
                        <div className="space-y-2.5">
                          {orders.map((ord) => (
                            <div
                              key={ord._id}
                              className="p-3 rounded-xl bg-cream border border-sand flex items-center justify-between text-xs"
                            >
                              <div>
                                <p className="font-semibold text-ink">
                                  {c.orderPrefix}{ord._id.slice(-6).toUpperCase()}
                                </p>
                                <p className="text-muted">
                                  {c.buyerLabel} {ord.buyerId?.name || c.customerFallback}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-ink">
                                  ₹{ord.totalAmount?.toLocaleString('en-IN')}
                                </p>
                                <span className="uppercase text-[10px] font-semibold text-forest">
                                  {ord.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </SpotlightCard>

                    <SpotlightCard
                      color="rgba(192, 86, 33, 0.10)"
                      size={320}
                      className="bg-white border-sand p-6 space-y-3 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <h2 className="font-serif text-lg font-bold text-ink">
                          {c.recentActivity}
                        </h2>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-sand text-muted font-medium">
                          {products.length > 0 ? c.liveDb : c.mockPreview}
                        </span>
                      </div>
                      {products.length > 0 ? (
                        <div className="space-y-2.5">
                          {products.slice(0, 4).map((p) => (
                            <div
                              key={p._id}
                              className="p-3 rounded-xl bg-cream border border-sand flex items-center justify-between text-xs"
                            >
                              <span className="text-ink font-medium truncate">
                                {c.craftPrefix} "{p.title}" ({p.status})
                              </span>
                              <span className="text-muted shrink-0 ml-2">
                                {new Date(p.createdAt).toLocaleDateString('en-IN')}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {c.mockTips.map((act) => (
                            <div
                              key={act.id}
                              className="p-3 rounded-xl bg-cream border border-sand text-xs space-y-0.5"
                            >
                              <p className="text-ink">{act.text}</p>
                              <p className="text-[10px] text-muted">{act.time}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </SpotlightCard>
                  </div>
                </div>
              )}

              {/* MY PRODUCTS TAB */}
              {activeTab === 'products' && (
                <div className="bg-white border border-sand rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-2xl font-bold text-ink">
                      {c.myProductsTitle} ({products.length})
                    </h2>
                    <Link
                      to="/studio"
                      className="px-4 py-2 rounded-xl bg-terracotta text-white text-xs font-semibold"
                    >
                      {c.newInStudio}
                    </Link>
                  </div>
                  {products.length === 0 ? (
                    <p className="text-sm text-muted">
                      {c.noProductsYet}
                    </p>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {products.map((p) => (
                        <SpotlightCard
                          key={p._id}
                          color="rgba(192, 86, 33, 0.14)"
                          size={280}
                          className="bg-cream border-sand p-4 shadow-sm hover:shadow-md transition"
                        >
                          <div className="flex gap-4 items-center">
                            <img
                              src={p.images?.ai || p.images?.raw || '/images/cobalt-vase.jpg'}
                              alt={p.title}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = '/images/cobalt-vase.jpg';
                              }}
                              className="w-16 h-16 rounded-xl object-cover border border-sand"
                            />
                            <div className="flex-1 min-w-0">
                              <h3 className="font-serif text-sm font-semibold text-ink truncate">
                                {p.title}
                              </h3>
                              <p className="text-xs text-muted">
                                ₹{p.price?.total} •{' '}
                                <span className="uppercase font-semibold text-terracotta">
                                  {p.status}
                                </span>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p._id, p.title)}
                              className="px-3 py-1.5 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-600 text-xs font-semibold shrink-0 transition"
                            >
                              {c.deleteBtn}
                            </button>
                          </div>
                        </SpotlightCard>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ADD NEW PRODUCT TAB */}
              {activeTab === 'add-product' && (
                <SpotlightCard
                  color="rgba(192, 86, 33, 0.14)"
                  size={340}
                  className="bg-white border-sand hover:border-terracotta transition shadow-sm hover:shadow-md"
                >
                  <Link
                    to="/studio"
                    className="group block p-6"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <h2 className="font-serif text-2xl font-bold text-ink group-hover:text-terracotta transition">
                          {c.addProductTitle}
                        </h2>
                        <p className="text-sm text-muted">
                          {c.addProductDesc}
                        </p>
                        {!artisan?.approved && (
                          <p className="text-xs text-terracotta bg-terracotta/10 p-2.5 rounded-xl mt-2">
                            {c.addProductPendingNote}
                          </p>
                        )}
                      </div>

                      <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-terracotta group-hover:bg-terracotta-dark text-white shrink-0 transition">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="w-7 h-7"
                        >
                          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                          <circle cx="12" cy="13" r="4" />
                        </svg>
                      </span>
                    </div>
                  </Link>
                </SpotlightCard>
              )}

              {/* ORDERS TAB */}
              {activeTab === 'orders' && (
                <div className="bg-white border border-sand rounded-2xl p-6 space-y-4">
                  <h2 className="font-serif text-2xl font-bold text-ink">
                    {c.ordersTitle} ({orders.length})
                  </h2>
                  {orders.length === 0 ? (
                    <p className="text-sm text-muted">{c.noOrdersSimple}</p>
                  ) : (
                    <div className="space-y-3">
                      {orders.map((ord) => (
                        <div
                          key={ord._id}
                          className="p-4 rounded-2xl bg-cream border border-sand flex flex-wrap justify-between gap-4 text-sm"
                        >
                          <div>
                            <p className="font-semibold text-ink">
                              {c.orderPrefix}{ord._id.slice(-6).toUpperCase()}
                            </p>
                            <p className="text-xs text-muted">
                              {c.buyerLabel} {ord.buyerId?.name || c.customerFallback} •{' '}
                              {new Date(ord.createdAt).toLocaleDateString('en-IN')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-ink">
                              ₹{ord.totalAmount?.toLocaleString('en-IN')}
                            </p>
                            <span className="text-xs font-semibold uppercase text-forest">
                              {ord.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* BULK INQUIRIES TAB */}
              {activeTab === 'bulk' && (
                <div className="bg-white border border-sand rounded-2xl p-6 space-y-4">
                  <h2 className="font-serif text-2xl font-bold text-ink">
                    {c.bulkTitle} ({bulkInquiries.length})
                  </h2>
                  {bulkInquiries.length === 0 ? (
                    <p className="text-sm text-muted">
                      {c.noBulkYet}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {bulkInquiries.map((inq) => (
                        <div
                          key={inq._id}
                          className="p-4 rounded-2xl bg-cream border border-sand flex justify-between items-center text-sm"
                        >
                          <div>
                            <p className="font-semibold text-ink">{inq.company}</p>
                            <p className="text-xs text-muted">
                              {inq.productId?.title} • {c.qtyLabel} {inq.quantity} • {c.estLabel}{' '}
                              {inq.estimatedDays} {c.daysLabel}
                            </p>
                          </div>
                          <span className="text-xs font-semibold uppercase px-2.5 py-1 rounded-full bg-white border border-sand">
                            {inq.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* MY CRAFT PASSPORT TAB */}
              {activeTab === 'passports' && (
                <div className="bg-white border border-sand rounded-2xl p-6 space-y-4">
                  <h2 className="font-serif text-2xl font-bold text-ink">
                    {c.passportsTitle} ({passports.length})
                  </h2>
                  {passports.length === 0 ? (
                    <p className="text-sm text-muted">
                      {c.noPassportsYet}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {passports.map((pp) => (
                        <SpotlightCard
                          key={pp._id}
                          color="rgba(192, 86, 33, 0.14)"
                          size={280}
                          className="bg-cream border-sand p-4 shadow-sm hover:shadow-md transition"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
                            <div>
                              <p className="font-semibold text-ink">{pp.code}</p>
                              <p className="text-xs text-muted">
                                {pp.productId?.title || c.craftPrefix} • {c.editionLabel} {pp.editionNo}
                              </p>
                            </div>
                            <Link
                              to={`/verify?code=${encodeURIComponent(pp.code)}`}
                              className="text-xs font-semibold text-terracotta hover:underline"
                            >
                              {c.verifyPassport}
                            </Link>
                          </div>
                        </SpotlightCard>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* MY PROFILE TAB (Profile & Help) */}
              {activeTab === 'profile' && (
                <div className="max-w-3xl space-y-5">
                  {/* Top Header */}
                  <div className="flex items-center justify-between gap-4 pb-2 border-b border-sand">
                    <div>
                      <p className="text-xs text-muted">{c.settings}</p>
                      <h2 className="font-serif text-2xl font-bold text-ink">
                        {c.profileAndHelp}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      <LanguageSelector />
                      <button
                        type="button"
                        onClick={toggleVoiceGuidance}
                        aria-label="Toggle voice guidance"
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-sm transition ${
                          voiceGuidance
                            ? 'bg-[#0D6E7A] text-white'
                            : 'bg-white border border-sand text-muted'
                        }`}
                      >
                        🔊
                      </button>
                      <button
                        type="button"
                        onClick={() => setHelplineNote((h) => !h)}
                        aria-label="Help"
                        className="w-9 h-9 rounded-full border border-sand bg-white text-xs font-bold text-ink hover:bg-cream"
                      >
                        ?
                      </button>
                    </div>
                  </div>

                  {profileSavedMsg && (
                    <div className="p-3 rounded-xl bg-forest/10 border border-forest/20 text-xs text-forest font-medium">
                      {profileSavedMsg}
                    </div>
                  )}

                  {/* Artisan Identity Card */}
                  <SpotlightCard
                    color="rgba(192, 86, 33, 0.14)"
                    size={320}
                    className="bg-white border-sand p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <img
                          src={artisan?.avatar || '/images/artisan-1.svg'}
                          alt={artisanDisplayName}
                          className="w-14 h-14 rounded-full object-cover border border-sand shrink-0 bg-cream"
                        />
                        <div className="min-w-0">
                          <h3 className="font-serif text-lg font-bold text-ink truncate">
                            {artisanDisplayName}
                          </h3>
                          <p className="text-xs text-muted truncate">
                            {artisan?.craft || 'Handloom Artisan'}
                          </p>
                          <p className="text-xs text-muted mt-0.5 truncate">
                            {user?.mobileNumber || user?.email}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setEditingProfile((e) => !e)}
                        className="text-xs font-semibold text-terracotta hover:underline shrink-0"
                      >
                        {editingProfile ? c.cancel : c.edit}
                      </button>
                    </div>
                  </SpotlightCard>

                  {/* Inline Edit Form (shown when Edit or Update is clicked) */}
                  {editingProfile && (
                    <form
                      onSubmit={async (e) => {
                        await handleProfileSave(e);
                        setEditingProfile(false);
                      }}
                      className="bg-white border border-sand rounded-2xl p-5 space-y-4"
                    >
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium text-ink mb-1">
                            Full Name
                          </label>
                          <input
                            type="text"
                            required
                            value={profileForm.fullName}
                            onChange={(e) =>
                              setProfileForm({ ...profileForm, fullName: e.target.value })
                            }
                            className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-ink mb-1">
                            Artisan / Business Name
                          </label>
                          <input
                            type="text"
                            required
                            value={profileForm.displayName}
                            onChange={(e) =>
                              setProfileForm({ ...profileForm, displayName: e.target.value })
                            }
                            className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <input
                          type="text"
                          required
                          placeholder="State"
                          value={profileForm.state}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, state: e.target.value })
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                        />
                        <input
                          type="text"
                          placeholder="District"
                          value={profileForm.district}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, district: e.target.value })
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Village / Town"
                          value={profileForm.village}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, village: e.target.value })
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                        />
                      </div>

                      <input
                        type="text"
                        required
                        placeholder="Craft Specialization"
                        value={profileForm.craft}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, craft: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                      />

                      <textarea
                        rows="2"
                        placeholder="Short Biography"
                        value={profileForm.bio}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, bio: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                      />

                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl bg-terracotta hover:bg-terracotta-dark text-white text-xs font-semibold"
                      >
                        {c.saveChanges}
                      </button>
                    </form>
                  )}

                  {/* Settings List Card */}
                  <SpotlightCard
                    color="rgba(192, 86, 33, 0.10)"
                    size={320}
                    className="bg-white border-sand shadow-sm"
                  >
                    <div className="divide-y divide-sand">
                    <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <span className="w-8 h-8 rounded-lg bg-terracotta/10 text-terracotta flex items-center justify-center text-sm font-bold shrink-0">
                          文A
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink">{c.appLanguage}</p>
                          <p className="text-xs text-muted">
                            {lang === 'en'
                              ? 'English (active) / ಕನ್ನಡ / हिन्दी'
                              : lang === 'kn'
                              ? 'ಕನ್ನಡ (ಸಕ್ರಿಯ) / English / हिन्दी'
                              : 'हिन्दी (सक्रिय) / English / ಕನ್ನಡ'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setLang(lang === 'en' ? 'kn' : lang === 'kn' ? 'hi' : 'en')
                        }
                        className="px-3.5 py-1.5 rounded-full border border-sand bg-cream hover:bg-sand/50 text-xs font-semibold text-ink"
                      >
                        {c.change}
                      </button>
                    </div>

                    <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <span className="w-8 h-8 rounded-lg bg-[#0D6E7A]/10 text-[#0D6E7A] flex items-center justify-center text-sm shrink-0">
                          🗣️
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink">{c.voiceGuidance}</p>
                          <p className="text-xs text-muted">{c.readScreensAloud}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={toggleVoiceGuidance}
                        className={`px-3.5 py-1 rounded-full text-xs font-semibold transition ${
                          voiceGuidance
                            ? 'bg-forest/15 text-forest'
                            : 'bg-sand/60 text-muted'
                        }`}
                      >
                        {voiceGuidance ? c.on : c.off}
                      </button>
                    </div>

                    <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <span className="w-8 h-8 rounded-lg bg-forest/10 text-forest flex items-center justify-center text-sm shrink-0">
                          📍
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink">{c.workshopLocation}</p>
                          <p className="text-xs text-muted">
                            {[artisan?.village || artisan?.city, artisan?.district, artisan?.state]
                              .filter(Boolean)
                              .join(', ') || 'India'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingProfile(true)}
                        className="text-xs font-semibold text-terracotta hover:underline"
                      >
                        {c.update}
                      </button>
                    </div>
                    </div>
                  </SpotlightCard>

                  {/* Need Help? Teal Card */}
                  <div className="rounded-2xl bg-[#0D6E7A] border border-[#0D6E7A] text-white p-5 space-y-3.5 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-lg font-bold text-white">{c.needHelp}</h3>
                        <p className="text-xs text-white/85 mt-0.5">
                          {c.freeSupport}
                        </p>
                      </div>
                      <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/15 text-white">
                        {c.helplineHours}
                      </span>
                    </div>

                    <div className="grid gap-1 text-xs text-white/90 bg-white/10 rounded-xl p-3">
                      <p>{c.helplineTip1}</p>
                      <p>{c.helplineTip2}</p>
                      <p>{c.helplineTip3}</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <a
                        href="tel:180012327238"
                        onClick={() => setHelplineNote(true)}
                        className="flex-1 min-w-[200px] py-2.5 px-4 rounded-xl bg-white hover:bg-cream text-ink text-xs font-semibold text-center transition"
                      >
                        {c.callHelpline}
                      </a>
                      <a
                        href={`mailto:${c.helplineEmail}`}
                        className="py-2.5 px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold text-center transition"
                      >
                        ✉ {c.helplineEmail}
                      </a>
                    </div>

                    {helplineNote && (
                      <p className="text-xs text-white/90 text-center">
                        1800-123-CRAFT (27238) • {c.helplineHours}
                      </p>
                    )}
                  </div>

                  {/* Switch to Buyer Marketplace */}
                  <SpotlightCard
                    color="rgba(192, 86, 33, 0.12)"
                    size={260}
                    className="bg-white border-sand hover:bg-cream transition shadow-sm"
                  >
                    <Link
                      to="/shop"
                      className="block w-full py-3 text-center text-xs font-semibold text-ink"
                    >
                      {c.switchMarketplace}
                    </Link>
                  </SpotlightCard>
                </div>
              )}
            </>
          )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
