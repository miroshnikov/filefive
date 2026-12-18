import React, { StrictMode } from "react"
import { createRoot } from 'react-dom/client'
import './api'
import './assets/styles.css'
import App from './components/App/App'
import i18next from 'i18next'
import en from './locales/en.json';


i18next
    .use({
        type: 'postProcessor',
        name: 'test',
        process: function(value: any, key: any, options: any, translator: any) {
            return value;
        }
    })
    .init({
        lng: 'en',
        fallbackLng: 'en',
        returnEmptyString: true,
        resources: {
            en: {
                translation: en
            }
        }
    })

window.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('app')
    const root = createRoot(container!)
    root.render(<App/>)
})
