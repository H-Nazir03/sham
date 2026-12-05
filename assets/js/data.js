/* ==========================================================================
   data.js — كل المحتوى المتغيّر في مكان واحد
   --------------------------------------------------------------------------
   • الروابط (link) الفارغة "" تظهر للزائر كحالة «قريباً» ولا تعمل كروابط وهمية.
     ضع الرابط الحقيقي بين علامتي الاقتباس فيتحول الزر تلقائياً إلى رابط يعمل.
   • الصور: الحقل image. يمكن استبداله بمسار محلي مثل "assets/images/training/excel.jpg".
   • إذا تعذّر تحميل أي صورة يظهر بديل مصمَّم تلقائياً (لا مساحات فارغة).
   ========================================================================== */
(function () {
  // صور Pexels (ترخيص مجاني). غيّر الرقم أو استبدل image بمسار محلي.
  const px = (id, w) =>
    `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w || 900}`;

  window.SITE_DATA = {
    /* الشعار: ضع الملف هنا فيظهر تلقائياً في الترويسة والواجهة والتذييل.
       إن لم يوجد الملف يبقى المكان فارغاً. */
    logo: "assets/images/logo/logo.png",

    /* ---------------- معلومات الإنجازات (كما في الموقع القديم) ---------------- */
    achievements: {
      date: "2025/12/15",
      beneficiaries: 2000000, // يُعرض كاملاً: 2,000,000
      employed: 5500          // أكثر من 5500 شخص تم توظيفهم
    },

    /* ---------------- مناطق التغطية ----------------
       الخريطة توضيحية: المواقع من إحداثيات المدن الحقيقية، والحدود مبسّطة. */
    coverage: {
      countries: [
        { id: "sy", name: { ar: "سوريا", en: "Syria" },  cities: ["damascus", "aleppo", "idlib"] },
        { id: "tr", name: { ar: "تركيا", en: "Turkey" }, cities: ["istanbul"] }
      ],
      cities: {
        damascus: { name: { ar: "دمشق",    en: "Damascus" }, lon: 36.29, lat: 33.51, label: "s" },
        aleppo:   { name: { ar: "حلب",     en: "Aleppo" },   lon: 37.16, lat: 36.20, label: "e" },
        idlib:    { name: { ar: "إدلب",    en: "Idlib" },    lon: 36.63, lat: 35.93, label: "w" },
        istanbul: { name: { ar: "إسطنبول", en: "Istanbul" }, lon: 28.98, lat: 41.01, label: "s" }
      },
      routes: [["istanbul", "aleppo"], ["aleppo", "idlib"], ["idlib", "damascus"]],
      shapes: {
        sy: [[36.0,36.5],[35.9,35.9],[35.95,34.65],[36.4,34.6],[36.55,34.2],[36.35,33.5],[35.85,33.3],[35.8,32.75],[36.5,32.4],[37.2,32.5],[38.8,33.4],[40.0,33.9],[41.2,34.8],[41.4,35.7],[42.35,37.1],[41.0,37.1],[40.0,36.9],[38.2,36.9],[37.0,36.65],[36.7,36.8],[36.2,36.7]],
        tr: [[26.3,39.3],[26.2,38.3],[27.2,37.0],[28.3,36.7],[29.5,36.2],[30.6,36.6],[32.0,36.1],[33.6,36.1],[34.7,36.8],[36.2,36.7],[36.7,36.8],[37.0,36.65],[38.2,36.9],[40.0,36.9],[41.0,37.1],[42.35,37.1],[44.0,37.2],[44.6,38.0],[44.4,39.4],[43.6,41.1],[41.5,41.5],[40.0,41.0],[38.3,40.9],[36.5,41.3],[35.1,42.0],[33.3,42.0],[31.5,41.1],[29.9,41.2],[29.1,41.2],[28.0,41.6],[27.0,42.0],[26.3,41.7],[26.1,40.9],[26.7,40.4]]
      }
    },

    /* ---------------- آراء المتدربين ----------------
       الآراء الحالية تجريبية للمعاينة فقط (أسماء وصياغات افتراضية، وليست شهادات حقيقية).
       لاستبدالها بآراء حقيقية: عدّل القائمة وغيّر testimonialsDemo إلى false فتختفي ملاحظة «تجريبية».
       شكل كل رأي: { name, field, rating (1-5), text, link (اختياري) } والحقول بلغتين {ar,en}. */
    testimonialsDemo: true,
    testimonials: [
      { name: { ar: "ريم الأحمد", en: "Reem Al-Ahmad" }, field: { ar: "الإكسل من الصفر للاحتراف", en: "Excel from Scratch to Professional" }, rating: 5,
        text: { ar: "بدأت الدورة وأنا لا أعرف من الإكسل سوى الجداول البسيطة. شرح المدرب متدرج وواضح، وكل درس ينتهي بتمرين أطبّقه فوراً، فصرت أنجز تقارير عملي بنفسي.",
                en: "I started the course knowing only basic tables. The instructor builds things up step by step, and every lesson ends with an exercise I could apply right away. I now prepare my own work reports." } },
      { name: { ar: "محمد خليل", en: "Mohammad Khalil" }, field: { ar: "POWER BI", en: "Power BI" }, rating: 5,
        text: { ar: "المحتوى منظم من أول لوحة بيانات حتى نشرها. أفادني أننا عملنا على بيانات قريبة مما نراه في الشركات، وليس على أمثلة مبسطة فقط.",
                en: "The content is well organised, from the first dashboard to publishing it. It helped that we worked on data close to what companies actually use, not only simplified examples." } },
      { name: { ar: "ليلى الحوراني", en: "Layla Al-Hourani" }, field: { ar: "دبلوم التمريض والاسعافات الأولية", en: "Nursing & First Aid Diploma" }, rating: 4,
        text: { ar: "الجانب العملي في الإسعافات الأولية كان مفيداً، وترتيب المحاضرات سهّل عليّ المتابعة مع دوامي. تمنيت لو كانت الجلسات التطبيقية أطول قليلاً.",
                en: "The practical side of first aid was useful, and the lecture schedule made it easy to follow alongside my shifts. I would have liked the hands-on sessions to be a little longer." } },
      { name: { ar: "أحمد النجار", en: "Ahmad Al-Najjar" }, field: { ar: "الذكاء الصناعي", en: "Artificial Intelligence" }, rating: 5,
        text: { ar: "شرح مبسط لمفاهيم كنت أظنها معقدة. تعلمت كيف أستخدم الأدوات في عملي اليومي وأوفر وقتاً، والمدرب يجيب عن الأسئلة بصبر.",
                en: "Concepts I thought were complicated were explained simply. I learned to use the tools in my daily work and save time, and the instructor answers questions patiently." } },
      { name: { ar: "سلمى عيسى", en: "Salma Issa" }, field: { ar: "تشكيل الـ CV", en: "CV Writing" }, rating: 4,
        text: { ar: "ساعدتني الدورة على ترتيب خبراتي بشكل واضح ومختصر، وحصلت على ملاحظات مباشرة على سيرتي الذاتية قبل إرسالها.",
                en: "The course helped me present my experience clearly and concisely, and I received direct feedback on my CV before sending it out." } },
      { name: { ar: "عمر البكور", en: "Omar Al-Bakkour" }, field: { ar: "تغذية الرضع وصغار الأطفال", en: "Infant & Young Child Nutrition" }, rating: 5,
        text: { ar: "المعلومات مبنية على مصادر معتمدة ومشروحة بلغة بسيطة، وقد أفادتني في عملي مع الأمهات. التنظيم جيد والمواعيد ملتزم بها.",
                en: "The information is based on recognised sources and explained in plain language, and it has helped me in my work with mothers. The organisation is good and schedules are respected." } }
    ],

    /* ---------------- التواصل ---------------- */
    contact: {
      phone: "",        // مثال: "+90XXXXXXXXXX" — يظهر زر الاتصال عند تعبئته
      whatsapp: "",
      telegram: ""
    },

    /* ---------------- المنصات الرسمية للأكاديمية ---------------- */
    social: [
      { id: "whatsapp",  name: { ar: "واتساب",   en: "WhatsApp" },  link: "" },
      { id: "telegram",  name: { ar: "تيليجرام", en: "Telegram" },  link: "" },
      { id: "youtube",   name: { ar: "يوتيوب",   en: "YouTube" },   link: "" },
      { id: "facebook",  name: { ar: "فيسبوك",   en: "Facebook" },  link: "" },
      { id: "instagram", name: { ar: "إنستغرام", en: "Instagram" }, link: "" }
    ],

    /* ---------------- متابعة فرص العمل في سوريا وتركيا ---------------- */
    jobs: {
      image: px(5439157, 1400),
      channels: [
        { id: "facebook", name: { ar: "فيسبوك",   en: "Facebook" }, link: "" },
        { id: "telegram", name: { ar: "تيليجرام", en: "Telegram" }, link: "" },
        { id: "whatsapp", name: { ar: "واتساب",   en: "WhatsApp" }, link: "" }
      ]
    },

    /* ---------------- صور الواجهة والتعريف ---------------- */
    images: {
      heroMain: px(5530515, 1000),
      heroSecondary: px(8199167, 700),
      about: px(18999540, 1000),
      availFree: px(8586182, 1000),
      availPaid: px(8276193, 1000)
    },

    /* ---------------- الخدمات الأخرى ----------------
       link فارغ = زر الاستفسار ينقل الزائر إلى قسم التواصل. */
    services: [
      { id: "design",  name: { ar: "التصميم",          en: "Design" },            image: px(13451104, 800), link: "" },
      { id: "montage", name: { ar: "المونتاج",         en: "Video Editing" },     image: px(17147713, 800), link: "" },
      { id: "cv",      name: { ar: "تشكيل الـ CV",     en: "CV Writing" },        image: px(6077600, 800),  link: "" },
      { id: "hall",    name: { ar: "تأمين قاعة تدريبية", en: "Training Hall Booking" }, image: px(17154532, 800), link: "" }
    ],

    /* ---------------- تدريبات برسوم رمزية (17) — بترتيب الموقع القديم ---------------- */
    paid: [
      { id: "montage",    name: { ar: "دبلوم المونتاج",            en: "Video Editing Diploma" },       image: px(30229850, 500), link: "" },
      { id: "photoshop",  name: { ar: "دبلوم الفوتوشوب",           en: "Photoshop Diploma" },           image: px(7014931, 500),  link: "" },
      { id: "powerbi",    name: { ar: "POWER BI",                  en: "Power BI" },                    image: px(34804005, 500), link: "" },
      { id: "photo",      name: { ar: "دبلوم التصوير الفوتوغرافي", en: "Photography Diploma" },         image: px(14408918, 500), link: "" },
      { id: "alameen",    name: { ar: "دبلوم محاسبة الأمين",       en: "Al-Ameen Accounting Diploma" }, image: px(8296981, 500),  link: "" },
      { id: "icdl",       name: { ar: "ICDL",                      en: "ICDL" },                        image: px(4990471, 500),  link: "" },
      { id: "dataentry",  name: { ar: "إدخال البيانات",            en: "Data Entry" },                  image: px(5385526, 500),  link: "" },
      { id: "me",         name: { ar: "دبلوم المراقبة والتقييم",   en: "Monitoring & Evaluation Diploma" }, image: px(30535623, 500), link: "" },
      { id: "hr",         name: { ar: "إدارة الموارد البشرية",     en: "Human Resources Management" },  image: px(18848927, 500), link: "" },
      { id: "kobo",       name: { ar: "الكوبو",                    en: "KoBo" },                        image: px(3770179, 500),  link: "" },
      { id: "excel",      name: { ar: "الإكسل من الصفر للاحتراف",  en: "Excel from Scratch to Pro" },   image: px(34639577, 500), link: "" },
      { id: "logistics",  name: { ar: "الإدارة اللوجستية",         en: "Logistics Management" },        image: px(5156696, 500),  link: "" },
      { id: "ai",         name: { ar: "الذكاء الصناعي",            en: "Artificial Intelligence" },     image: px(17483849, 500), link: "" },
      { id: "english",    name: { ar: "ممارسة اللغة الإنجليزية",   en: "English Practice" },            image: px(6550408, 500),  link: "" },
      { id: "business",   name: { ar: "دبلوم إدارة الأعمال",       en: "Business Administration Diploma" }, image: px(6914063, 500), link: "" },
      { id: "voice",      name: { ar: "التعليق الصوتي",            en: "Voice-Over" },                  image: px(3783471, 500),  link: "" },
      { id: "pm",         name: { ar: "إدارة المشاريع",            en: "Project Management" },          image: px(6804077, 500),  link: "" }
    ],

    /* ---------------- تصنيفات التدريبات المجانية ---------------- */
    freeCategories: [
      { id: "health",     ar: "الصحة والتمريض",       en: "Health & Nursing" },
      { id: "nutrition",  ar: "التغذية",              en: "Nutrition" },
      { id: "protection", ar: "الحماية والدعم النفسي", en: "Protection & Psychosocial" },
      { id: "skills",     ar: "المهارات والإدارة",     en: "Skills & Management" }
    ],

    /* ---------------- تدريبات مجانية (20) — بترتيب الموقع القديم ---------------- */
    free: [
      { id: "nursing",     cat: "health",     name: { ar: "دبلوم التمريض والاسعافات الأولية", en: "Nursing & First Aid Diploma" }, image: px(7345465, 700),  link: "" },
      { id: "psychosocial",cat: "protection", name: { ar: "الدعم النفسي الاجتماعي",           en: "Psychosocial Support" },         image: px(29258671, 700), link: "" },
      { id: "community",   cat: "health",     name: { ar: "الصحة المجتمعية",                  en: "Community Health" },             image: px(33127693, 700), link: "" },
      { id: "childprot",   cat: "protection", name: { ar: "حماية الطفل",                      en: "Child Protection" },             image: px(28731612, 700), link: "" },
      { id: "infant",      cat: "nutrition",  name: { ar: "تغذية الرضع وصغار الأطفال",        en: "Infant & Young Child Feeding" }, image: px(7282318, 700),  link: "" },
      { id: "cmam",        cat: "nutrition",  name: { ar: "التدبير المجتمعي لسوء التغذية الحاد", en: "Community Management of Acute Malnutrition" }, image: px(3376787, 700), link: "" },
      { id: "pfa",         cat: "protection", name: { ar: "الاسعاف النفسي الأولي",            en: "Psychological First Aid" },      image: px(7176324, 700),  link: "" },
      { id: "gbv",         cat: "protection", name: { ar: "العنف القائم على النوع الاجتماعي", en: "Gender-Based Violence" },        image: px(10545012, 700), link: "" },
      { id: "datacollect", cat: "skills",     name: { ar: "جامع بيانات",                      en: "Data Collector" },               image: px(6097768, 700),  link: "" },
      { id: "awareness",   cat: "health",     name: { ar: "التوعية الصحية",                   en: "Health Awareness" },             image: px(23625648, 700), link: "" },
      { id: "ttt",         cat: "skills",     name: { ar: "إعداد المدربين",                   en: "Training of Trainers" },         image: px(8761330, 700),  link: "" },
      { id: "pharma",      cat: "health",     name: { ar: "مساعد صيدلاني",                    en: "Pharmacy Assistant" },           image: px(13119976, 700), link: "" },
      { id: "safety",      cat: "skills",     name: { ar: "الأمن والسلامة",                   en: "Safety & Security" },            image: px(34670925, 700), link: "" },
      { id: "casemgmt",    cat: "protection", name: { ar: "إدارة الحالة",                     en: "Case Management" },              image: px(9870141, 700),  link: "" },
      { id: "comm",        cat: "skills",     name: { ar: "مهارات التواصل",                   en: "Communication Skills" },         image: px(7964140, 700),  link: "" },
      { id: "cvfree",      cat: "skills",     name: { ar: "تشكيل السيرة الذاتية",             en: "Building Your CV" },             image: px(5989941, 700),  link: "" },
      { id: "infection",   cat: "health",     name: { ar: "ضبط العدوى",                       en: "Infection Control" },            image: px(3943906, 700),  link: "" },
      { id: "nutritionist",cat: "nutrition",  name: { ar: "إعداد أخصائي تغذية",               en: "Nutrition Specialist Preparation" }, image: px(5966430, 700), link: "" },
      { id: "ngo",         cat: "skills",     name: { ar: "إدارة المنظمات غير الربحية",       en: "Non-Profit Management" },        image: px(6995106, 700),  link: "" },
      { id: "lab",         cat: "health",     name: { ar: "قراءة التحاليل المخبرية",          en: "Reading Laboratory Tests" },     image: px(6629362, 700),  link: "" }
    ]
  };
})();
