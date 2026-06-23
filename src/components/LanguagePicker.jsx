import { useTranslation } from "react-i18next";

// EN / EL toggle shown at the bottom of the sidebar. The chosen language is
// persisted to localStorage by i18next's language detector.
const LanguagePicker = () => {
  const { i18n } = useTranslation();
  const current = i18n.language?.startsWith("el") ? "el" : "en";

  const langs = [
    { code: "en", label: "EN" },
    { code: "el", label: "EL" },
  ];

  return (
    <div className="lang-picker" role="group" aria-label="Language">
      {langs.map((l) => (
        <button
          key={l.code}
          type="button"
          className={`lang-btn ${current === l.code ? "active" : ""}`}
          onClick={() => i18n.changeLanguage(l.code)}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
};

export default LanguagePicker;
