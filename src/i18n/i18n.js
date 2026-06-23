import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import en from "./locales/en.json";
import el from "./locales/el.json";

// App internationalization. Language is read from (and saved to) localStorage,
// falling back to English. The EN/EL picker in the sidebar calls
// i18n.changeLanguage(...) to switch.
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      el: { translation: el },
    },
    fallbackLng: "en",
    supportedLngs: ["en", "el"],
    detection: {
      order: ["localStorage"],
      caches: ["localStorage"],
    },
    interpolation: { escapeValue: false },
  });

export default i18n;
