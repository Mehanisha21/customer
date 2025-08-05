import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http'; // This is correct for Angular 15+

import { routes } from './app.routes'; // Your existing routes

export const API_BASE_URL = 'http://localhost:3000/api'; // Your base URL for APIs

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    // This provides HttpClient for your entire standalone application
    provideHttpClient(withFetch()), // withFetch is optional but good practice for newer apps
    // This enables experimental Zoneless Change Detection (Angular 17+)
    provideZonelessChangeDetection()
  ]
};
