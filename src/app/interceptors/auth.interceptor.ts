
import { inject } from '@angular/core';
import {
  HttpInterceptorFn
} from '@angular/common/http';

import { Auth } from '../services/auth';

export const authInterceptor: HttpInterceptorFn =
  (request, next) => {

    const authService = inject(Auth);
    const token = authService.getToken();

    const apiBase =
      'http://127.0.0.1:5000/api/v1.0/';

    const isApiRequest = request.url.startsWith(apiBase);

    const isPublicAuthRequest =
      request.url === `${apiBase}auth/login` ||
      request.url === `${apiBase}auth/register`;

    if (!isApiRequest || isPublicAuthRequest || !token) {
      return next(request);
    }

    const authenticatedRequest = request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });

    return next(authenticatedRequest);
  };
