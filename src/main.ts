import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import 'sweetalert2/dist/sweetalert2.min.css'
import Multiselect from '@vueform/multiselect'
import '@vueform/multiselect/themes/default.css'
// FullCalendar styles are loaded via CDN in index.html to avoid package export issues with CSS

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.component('Multiselect', Multiselect)
app.mount('#app')
