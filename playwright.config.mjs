import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir:'./e2e',
  use:{
    baseURL:'http://127.0.0.1:4862',
    serviceWorkers:'block',
    launchOptions:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
      ? {executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}
      : {},
  },
  webServer:{
    command:'npm run preview -- --host 127.0.0.1 --port 4862 --strictPort --bypass-lock',
    url:'http://127.0.0.1:4862',
  },
});
