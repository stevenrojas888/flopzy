const SUPPORTED_LANGS = ['en', 'es'];
const DEFAULT_LANG = 'en';

export function detectDeviceLang() {
    const ua = (navigator.userAgent || '').toLowerCase();
    const navLang = (navigator.language || navigator.userLanguage || '').toLowerCase();

    if (navLang.startsWith('es') || /\b(es-es|es-co|es-mx|es-ar|es-419|es)\b/.test(ua)) {
        return 'es';
    }
    if (navLang.startsWith('en') || /\b(en-us|en-gb|en)\b/.test(ua)) {
        return 'en';
    }
    return DEFAULT_LANG;
}

class I18nService {
    constructor() {
        this.lang = DEFAULT_LANG;
        this.dict = {};
    }

    async init(preferredLang = 'auto') {
        const target = preferredLang === 'auto' || !SUPPORTED_LANGS.includes(preferredLang)
            ? detectDeviceLang()
            : preferredLang;

        this.lang = target;
        const res = await fetch(`i18n/${target}.json`);
        if (res.ok) {
            this.dict = await res.json();
        }
        return this.lang;
    }

    t(key) {
        const parts = key.split('.');
        let cur = this.dict;
        for (const p of parts) {
            if (cur && typeof cur === 'object' && p in cur) {
                cur = cur[p];
            } else {
                return key;
            }
        }
        return typeof cur === 'string' ? cur : key;
    }

    formatCurrency(amount) {
        const locale = this.lang === 'es' ? 'es-CO' : 'en-US';
        try {
            return new Intl.NumberFormat(locale, {
                maximumFractionDigits: 0
            }).format(amount);
        } catch {
            return String(amount);
        }
    }

    formatNumber(num) {
        const locale = this.lang === 'es' ? 'es-CO' : 'en-US';
        return new Intl.NumberFormat(locale).format(num);
    }
}

export const i18n = new I18nService();
