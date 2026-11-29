/*
 F n*irsi FNAC-28 Monitor - i18n module
 Copyright (C) 2026 Alejandro García adga137
 Licensed under GPLv3
 */

const I18N_STORAGE_KEY = 'fnac28_language';
const DEFAULT_LANG = 'es';
const SUPPORTED_LANGS = ['es', 'en', 'pt-BR'];

let translations = {};
let currentLang = DEFAULT_LANG;

// Carga el archivo JSON del idioma
async function loadLanguage(lang) {
    try {
        const response = await fetch(`locales/${lang}.json`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        translations = await response.json();
        currentLang = lang;
        localStorage.setItem(I18N_STORAGE_KEY, lang);
        document.documentElement.lang = lang;
        return true;
    } catch (err) {
        console.error(`Error cargando idioma ${lang}:`, err);
        // Fallback al idioma por defecto
        if (lang !== DEFAULT_LANG) {
            return loadLanguage(DEFAULT_LANG);
        }
        return false;
    }
}

// Obtiene el idioma guardado o el por defecto
function getStoredLanguage() {
    const stored = localStorage.getItem(I18N_STORAGE_KEY);
    if (stored && SUPPORTED_LANGS.includes(stored)) {
        return stored;
    }
    // Detectar idioma del sistema como segunda opción
    const sysLang = navigator.language;
    if (SUPPORTED_LANGS.includes(sysLang)) return sysLang;
    if (sysLang && sysLang.startsWith('pt')) return 'pt-BR';
    if (sysLang && sysLang.startsWith('en')) return 'en';
    return DEFAULT_LANG;
}

// Traduce una clave
function t(key, fallback) {
    return translations[key] || fallback || key;
}

// Aplica traducciones a todos los elementos con data-i18n
function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        const text = t(key);
        if (text !== undefined) {
            el.textContent = text;
        }
    });

    // Placeholder de inputs/selects
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        el.placeholder = t(key);
    });

    // Títulos (tooltips)
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
        const key = el.getAttribute('data-i18n-title');
        el.title = t(key);
    });
}

// Inicializa el sistema i18n
async function initI18n() {
    const lang = getStoredLanguage();
    await loadLanguage(lang);
    applyTranslations();
    return lang;
}

// Cambia el idioma en tiempo real
async function changeLanguage(lang) {
    if (!SUPPORTED_LANGS.includes(lang)) return false;
    const ok = await loadLanguage(lang);
    if (ok) applyTranslations();
    return ok;
}

// Exporta para uso en renderer
window.i18n = {
    init: initI18n,
    change: changeLanguage,
    t: t,
    getLang: () => currentLang,
    getSupported: () => SUPPORTED_LANGS
};
