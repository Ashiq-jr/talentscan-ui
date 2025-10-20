import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of } from 'rxjs';
import { tap } from 'rxjs/operators';

// Simple in-memory cache
const cache = new Map<string, { response: HttpResponse<any>, timestamp: number }>();
const CACHE_DURATION = 30000; // 30 seconds

export const cacheInterceptor: HttpInterceptorFn = (req, next) => {
  // Only cache GET requests
  if (req.method !== 'GET') {
    return next(req);
  }

  // Check if we have a cached response
  const cachedData = cache.get(req.url);
  
  if (cachedData) {
    const age = Date.now() - cachedData.timestamp;
    
    // Return cached response if it's still fresh
    if (age < CACHE_DURATION) {
      return of(cachedData.response.clone());
    } else {
      // Remove stale cache
      cache.delete(req.url);
    }
  }

  // Make the request and cache the response
  return next(req).pipe(
    tap(event => {
      if (event instanceof HttpResponse) {
        cache.set(req.url, {
          response: event.clone(),
          timestamp: Date.now()
        });
      }
    })
  );
};

// Function to clear cache (useful after mutations)
export function clearCache(urlPattern?: string): void {
  if (urlPattern) {
    // Clear specific URLs matching pattern
    for (const key of cache.keys()) {
      if (key.includes(urlPattern)) {
        cache.delete(key);
      }
    }
  } else {
    // Clear all cache
    cache.clear();
  }
}
