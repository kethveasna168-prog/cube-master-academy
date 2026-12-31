import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import km from '../translations/km/common.json'
import en from '../translations/en/common.json'

i18n.use(initReactI18next).init({
  resources: { km: { translation: km }, en: { translation: en } },
  lng: 'km',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})
export default i18n
