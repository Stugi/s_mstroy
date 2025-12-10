import { createApp } from "vue";
import App from "./App.vue";
import { LicenseManager } from "ag-grid-enterprise";

// Установка лицензии AgGrid Enterprise (пробная версия для ознакомления)
// В продакшене здесь должен быть реальный ключ лицензии
LicenseManager.setLicenseKey(
  "For_Trialing_ag-Grid_Only-Not-For-Real-Development-Or-Production-Projects-Valid-Until-15_February_2025_[v2]_MTczOTU4MTIwMDAwMA==3f6f8ec4f9f65c0a02d5f3e7a5a8db3e"
);

const app = createApp(App);

app.mount("#app");
