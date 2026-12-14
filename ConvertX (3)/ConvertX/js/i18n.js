/* ConvertX - i18n.js
 * Loaded on every page. Injects a language picker into the navbar, translates
 * the navbar and the converter page, remembers the choice, and sets <html lang>.
 * Values stored in the database (units, categories) stay English on purpose.
 */
(function () {
  "use strict";

  var KEYS = [
    "nav_home", "nav_converter", "nav_history", "nav_favorites", "nav_about",
    "tab_units", "tab_currency", "select_category", "from", "to",
    "enter_value", "swap", "convert_now", "copy", "favorite",
    "amount", "convert_currency", "voice", "listening",
    "length", "weight", "temperature", "area", "volume",
    "speed", "time", "data", "from_currency", "to_currency", "decimal",
    "nav_calculators"
  ];

  /* name = label in the picker, stt = speech-recognition/speech-synthesis code.
     Strings follow the KEYS order above. Missing strings fall back to English. */
  var LANGS = {
    en: { name: "English", stt: "en-IN", t: ["Home","Converter","History","Favorites","About","Units","Currency","Select Category","From","To","Enter Value","Swap Units","Convert Now","Copy","Favorite","Amount","Convert Currency","Speak","Listening...","Length","Weight","Temperature","Area","Volume","Speed","Time","Digital Data","From Currency","To Currency","Decimal Places","Calculators"] },
    as: { name: "অসমীয়া (Assamese)", stt: "as-IN", t: ["ঘৰ","ৰূপান্তৰক","ইতিহাস","প্ৰিয়","আমাৰ বিষয়ে","একক","মুদ্ৰা","শ্ৰেণী বাছক","পৰা","লৈ","মান লিখক","একক সলনি কৰক","এতিয়া ৰূপান্তৰ কৰক","কপি","প্ৰিয়","পৰিমাণ","মুদ্ৰা ৰূপান্তৰ কৰক","কওক","শুনি আছোঁ...","দৈৰ্ঘ্য","ওজন","উষ্ণতা","ক্ষেত্ৰফল","আয়তন","গতি","সময়","ডিজিটেল ডেটা","মুদ্ৰাৰ পৰা","মুদ্ৰালৈ","দশমিক স্থান","গণনাযন্ত্ৰ"] },
    hi: { name: "हिन्दी (Hindi)", stt: "hi-IN", t: ["होम","कन्वर्टर","इतिहास","पसंदीदा","परिचय","इकाइयाँ","मुद्रा","श्रेणी चुनें","से","में","मान दर्ज करें","इकाइयाँ बदलें","अभी बदलें","कॉपी","पसंदीदा","राशि","मुद्रा बदलें","बोलें","सुन रहा हूँ...","लंबाई","वजन","तापमान","क्षेत्रफल","आयतन","गति","समय","डिजिटल डेटा","मुद्रा से","मुद्रा में","दशमलव स्थान","कैलकुलेटर"] },
    bn: { name: "বাংলা (Bengali)", stt: "bn-IN", t: ["হোম","কনভার্টার","ইতিহাস","প্রিয়","সম্পর্কে","একক","মুদ্রা","বিভাগ নির্বাচন করুন","থেকে","যাতে","মান লিখুন","একক পরিবর্তন","এখনই রূপান্তর করুন","কপি","প্রিয়","পরিমাণ","মুদ্রা রূপান্তর করুন","বলুন","শুনছি...","দৈর্ঘ্য","ওজন","তাপমাত্রা","ক্ষেত্রফল","আয়তন","গতি","সময়","ডিজিটাল ডেটা","মুদ্রা থেকে","মুদ্রায়","দশমিক স্থান","ক্যালকুলেটর"] },
    ne: { name: "नेपाली (Nepali)", stt: "ne-NP", t: ["गृहपृष्ठ","कन्भर्टर","इतिहास","मनपर्ने","बारेमा","एकाइहरू","मुद्रा","वर्ग छान्नुहोस्","बाट","मा","मान लेख्नुहोस्","एकाइ साट्नुहोस्","अहिले रूपान्तरण गर्नुहोस्","प्रतिलिपि","मनपर्ने","रकम","मुद्रा रूपान्तरण गर्नुहोस्","बोल्नुहोस्","सुन्दैछु...","लम्बाइ","तौल","तापक्रम","क्षेत्रफल","आयतन","गति","समय","डिजिटल डेटा","मुद्राबाट","मुद्रामा","दशमलव स्थान","क्याल्कुलेटर"] },
    ml: { name: "മലയാളം (Malayalam)", stt: "ml-IN", t: ["ഹോം","കൺവെർട്ടർ","ചരിത്രം","പ്രിയപ്പെട്ടവ","ഞങ്ങളെക്കുറിച്ച്","യൂണിറ്റുകൾ","കറൻസി","വിഭാഗം തിരഞ്ഞെടുക്കുക","നിന്ന്","ലേക്ക്","മൂല്യം നൽകുക","യൂണിറ്റുകൾ മാറ്റുക","ഇപ്പോൾ പരിവർത്തനം ചെയ്യുക","പകർത്തുക","പ്രിയപ്പെട്ടത്","തുക","കറൻസി പരിവർത്തനം ചെയ്യുക","സംസാരിക്കുക","കേൾക്കുന്നു...","നീളം","ഭാരം","താപനില","വിസ്തീർണ്ണം","വ്യാപ്തം","വേഗത","സമയം","ഡിജിറ്റൽ ഡാറ്റ","കറൻസിയിൽ നിന്ന്","കറൻസിയിലേക്ക്","ദശാംശ സ്ഥാനങ്ങൾ","കാൽക്കുലേറ്ററുകൾ"] },
    pa: { name: "ਪੰਜਾਬੀ (Punjabi)", stt: "pa-IN", t: ["ਮੁੱਖ ਪੰਨਾ","ਕਨਵਰਟਰ","ਇਤਿਹਾਸ","ਮਨਪਸੰਦ","ਸਾਡੇ ਬਾਰੇ","ਇਕਾਈਆਂ","ਮੁਦਰਾ","ਸ਼੍ਰੇਣੀ ਚੁਣੋ","ਤੋਂ","ਵਿੱਚ","ਮੁੱਲ ਦਰਜ ਕਰੋ","ਇਕਾਈਆਂ ਬਦਲੋ","ਹੁਣੇ ਬਦਲੋ","ਕਾਪੀ","ਮਨਪਸੰਦ","ਰਕਮ","ਮੁਦਰਾ ਬਦਲੋ","ਬੋਲੋ","ਸੁਣ ਰਿਹਾ ਹਾਂ...","ਲੰਬਾਈ","ਭਾਰ","ਤਾਪਮਾਨ","ਖੇਤਰਫਲ","ਆਇਤਨ","ਗਤੀ","ਸਮਾਂ","ਡਿਜੀਟਲ ਡਾਟਾ","ਮੁਦਰਾ ਤੋਂ","ਮੁਦਰਾ ਵਿੱਚ","ਦਸ਼ਮਲਵ ਸਥਾਨ","ਕੈਲਕੁਲੇਟਰ"] },
    bho: { name: "भोजपुरी (Bhojpuri)", stt: "hi-IN", t: ["होम","कन्वर्टर","इतिहास","पसंद","हमनी के बारे में","इकाई","मुद्रा","श्रेणी चुनीं","से","में","मान डालीं","इकाई बदलीं","अबहीं बदलीं","कॉपी","पसंद","रकम","मुद्रा बदलीं","बोलीं","सुनत बानी...","लंबाई","वजन","तापमान","क्षेत्रफल","आयतन","रफ्तार","समय","डिजिटल डेटा","मुद्रा से","मुद्रा में","दशमलव स्थान","कैलकुलेटर"] },
    mr: { name: "मराठी (Marathi)", stt: "mr-IN", t: ["मुख्यपृष्ठ","कन्व्हर्टर","इतिहास","आवडते","आमच्याबद्दल","एकके","चलन","श्रेणी निवडा","पासून","मध्ये","मूल्य प्रविष्ट करा","एकके अदलाबदल करा","आता रूपांतर करा","कॉपी","आवडते","रक्कम","चलन रूपांतर करा","बोला","ऐकत आहे...","लांबी","वजन","तापमान","क्षेत्रफळ","घनफळ","वेग","वेळ","डिजिटल डेटा","चलनातून","चलनात","दशांश स्थाने","कॅल्क्युलेटर"] },
    gu: { name: "ગુજરાતી (Gujarati)", stt: "gu-IN", t: ["હોમ","કન્વર્ટર","ઇતિહાસ","મનપસંદ","અમારા વિશે","એકમો","ચલણ","શ્રેણી પસંદ કરો","થી","માં","મૂલ્ય દાખલ કરો","એકમો બદલો","હમણાં રૂપાંતર કરો","કૉપિ","મનપસંદ","રકમ","ચલણ રૂપાંતર કરો","બોલો","સાંભળી રહ્યો છું...","લંબાઈ","વજન","તાપમાન","ક્ષેત્રફળ","કદ","ઝડપ","સમય","ડિજિટલ ડેટા","ચલણમાંથી","ચલણમાં","દશાંશ સ્થાન","કેલ્ક્યુલેટર"] }
  };

  function tr(code, key) {
    var i = KEYS.indexOf(key);
    var l = LANGS[code];
    var v = l && l.t[i];
    return v || LANGS.en.t[i];
  }

  /* [css selector, key, text before, text after] */
  var MAP = [
    ['.nav-links a[href="index.php"]', "nav_home", "", ""],
    ['.nav-links a[href="converter.php"]', "nav_converter", "", ""],
    ['.nav-links a[href="calculators.php"]', "nav_calculators", "", ""],
    ['.nav-links a[href="history.php"]', "nav_history", "", ""],
    ['.nav-links a[href="favorites.php"]', "nav_favorites", "", ""],
    ['.nav-links a[href="about.php"]', "nav_about", "", ""],
    ["#unitTab", "tab_units", "📏 ", ""],
    ["#currencyTab", "tab_currency", "💰 ", ""],
    ['button[onclick="swapUnits()"]', "swap", "⇅ ", ""],
    ['button[onclick="convertUnit()"]', "convert_now", "", " →"],
    ['button[onclick="convertCurrency()"]', "convert_currency", "", " →"],
    ['button[onclick="copyResult()"]', "copy", "📋 ", ""],
    ['button[onclick="copyCurrencyResult()"]', "copy", "📋 ", ""],
    ['button[onclick="saveFavorite()"]', "favorite", "⭐ ", ""],
    ['button[onclick="saveCurrencyFavorite()"]', "favorite", "⭐ ", ""],
    ['#category option[value="length"]', "length", "", ""],
    ['#category option[value="weight"]', "weight", "", ""],
    ['#category option[value="temperature"]', "temperature", "", ""],
    ['#category option[value="area"]', "area", "", ""],
    ['#category option[value="volume"]', "volume", "", ""],
    ['#category option[value="speed"]', "speed", "", ""],
    ['#category option[value="time"]', "time", "", ""],
    ['#category option[value="data"]', "data", "", ""]
  ];
  /* labels are found through the control they belong to */
  var LABELS = [
    ["category", "select_category"], ["fromUnit", "from"], ["toUnit", "to"],
    ["inputValue", "enter_value"], ["precision", "decimal"],
    ["fromCurrency", "from_currency"], ["toCurrency", "to_currency"],
    ["currencyAmount", "amount"]
  ];

  function apply(code) {
    MAP.forEach(function (m) {
      document.querySelectorAll(m[0]).forEach(function (el) {
        el.textContent = m[2] + tr(code, m[1]) + m[3];
      });
    });
    LABELS.forEach(function (p) {
      var c = document.getElementById(p[0]);
      var lab = c && c.closest(".form-group") && c.closest(".form-group").querySelector("label");
      if (lab) lab.textContent = tr(code, p[1]);
    });
    document.documentElement.lang = code === "bho" ? "hi" : code;
    window.dispatchEvent(new CustomEvent("convertx:lang", { detail: { code: code } }));
  }

  function current() {
    try { return localStorage.getItem("convertx_lang") || "en"; } catch (e) { return "en"; }
  }

  function setLang(code) {
    if (!LANGS[code]) code = "en";
    try { localStorage.setItem("convertx_lang", code); } catch (e) {}
    apply(code);
  }

  function buildPicker() {
    var nav = document.querySelector(".nav-links");
    if (!nav || document.getElementById("langSelect")) return;
    var sel = document.createElement("select");
    sel.id = "langSelect";
    sel.setAttribute("aria-label", "Language");
    sel.style.cssText = "margin-left:12px;padding:6px 8px;border-radius:8px;border:1px solid #cbd5e1;font:inherit;max-width:150px;";
    Object.keys(LANGS).forEach(function (c) {
      var o = document.createElement("option");
      o.value = c; o.textContent = LANGS[c].name;
      sel.appendChild(o);
    });
    sel.value = LANGS[current()] ? current() : "en";
    sel.addEventListener("change", function () { setLang(sel.value); });
    nav.appendChild(sel);
  }

  window.ConvertXI18n = {
    langs: LANGS,
    t: function (key) { return tr(current(), key); },
    current: current,
    setLang: setLang,
    speechCode: function () { return (LANGS[current()] || LANGS.en).stt; }
  };

  document.addEventListener("DOMContentLoaded", function () {
    buildPicker();
    apply(LANGS[current()] ? current() : "en");
  });
})();
