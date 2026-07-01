export type Locale = "fa" | "en";

export const defaultLocale: Locale = "fa";

export const translations = {
    fa: {
        brand: "دیوار آگهی",
        browse: "مشاهده آگهی‌ها",
        postAd: "+ ثبت آگهی",
        messages: "پیام‌ها",
        myListings: "آگهی‌های من",
        signOut: "خروج",
        signIn: "ورود",
        signUp: "ثبت‌نام",
        switchLanguage: "تغییر زبان",

        backToListings: "← بازگشت به آگهی‌ها",
        loadingListing: "در حال بارگذاری آگهی...",
        job: "💼 شغلی",
        house: "🏠 مسکونی",
        location: "موقعیت",
        phone: "تلفن",
        price: "قیمت",
        liked: "پسندیدم",
        like: "پسندیدن",
        postedBy: "ثبت شده توسط",
        anonymous: "ناشناس",

        sendMessage: "📨 ارسال پیام",
        loginToMessage: "برای ارسال پیام باید وارد شوید.",
        messageSent: "✅ پیام ارسال شد! مالک آگهی در داشبورد شما پاسخ خواهد داد.",
        messagePlaceholder: "پیام خود را برای مالک آگهی بنویسید...",
        sending: "در حال ارسال...",
        sendMessageBtn: "ارسال پیام",

        comments: "💬 نظرات",
        yourNamePlaceholder: "نام شما (در صورت عدم ورود الزامی است)",
        commentPlaceholder: "نظر خود را بنویسید...",
        posting: "در حال ارسال...",
        postComment: "ثبت نظر",
        noComments: "هنوز نظری ثبت نشده. اولین نفر باشید!",
        guest: "مهمان",
    },
    en: {
        brand: "DivarAds",
        browse: "Browse",
        postAd: "+ Post Ad",
        messages: "Messages",
        myListings: "My Listings",
        signOut: "Sign Out",
        signIn: "Sign In",
        signUp: "Sign Up",
        switchLanguage: "Switch language",

        backToListings: "← Back to listings",
        loadingListing: "Loading listing...",
        job: "💼 Job",
        house: "🏠 House",
        location: "Location",
        phone: "Phone",
        price: "Price",
        liked: "Liked",
        like: "Like",
        postedBy: "Posted by",
        anonymous: "Anonymous",

        sendMessage: "📨 Send a Message",
        loginToMessage: "You need to be logged in to send messages.",
        messageSent: "✅ Message sent! The owner will reply in your dashboard.",
        messagePlaceholder: "Write your message to the listing owner...",
        sending: "Sending...",
        sendMessageBtn: "Send Message",

        comments: "💬 Comments",
        yourNamePlaceholder: "Your name (required if not logged in)",
        commentPlaceholder: "Write a comment...",
        posting: "Posting...",
        postComment: "Post Comment",
        noComments: "No comments yet. Be the first!",
        guest: "guest",
    },
} as const;

export type TranslationKey = keyof typeof translations.fa;
