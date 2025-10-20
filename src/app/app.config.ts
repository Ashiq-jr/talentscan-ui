import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { cacheInterceptor } from './interceptors/cache.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    // Use zone-based change detection for better performance with async operations
    provideZoneChangeDetection({ eventCoalescing: true }),
    
    // Router optimizations
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({
        scrollPositionRestoration: 'enabled',
        anchorScrolling: 'enabled'
      })
    ),
    
    // HTTP optimizations - withFetch for better performance + caching interceptor
    provideHttpClient(
      withFetch(),
      withInterceptors([cacheInterceptor])
    )
  ]
};
