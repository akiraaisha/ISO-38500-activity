import { createApp } from 'vue'
import './assets/main.css'
import App from './App.vue'
import { router } from './router'
import '@fontsource/work-sans'; // Load Work Sans font

createApp(App).use(router).mount('#app')
