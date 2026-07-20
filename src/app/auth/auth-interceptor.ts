// import { HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
// import { AuthService } from './auth,service';
// import { inject } from '@angular/core';
// import { catchError, switchMap, throwError } from 'rxjs';
//
//
//
// let isRefreshing = false
//
// export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
//   const authService = inject(AuthService)
//   const token = authService.token;
//
//   if (!token()) return next(req);
//
//   if(isRefreshing) {
//     return refreshAndProceed(authService, req, next);
//   }
//
//   return next(addToken(req, token()!)).pipe(
//     catchError(error => {
//       if (error.status === 403) {
//         return refreshAndProceed(authService, req, next);
//       }
//
//       return throwError(error);
//     }),
//   );
// };
//
// const refreshAndProceed = (authService: AuthService, req: HttpRequest<any>, next: HttpHandlerFn) => {
//   if(!isRefreshing) {
//     isRefreshing = true
//     return authService.refreshAuthToken().pipe(
//       switchMap((res) => {
//         isRefreshing = false
//         return next(addToken(req, res.access_token))
//       })
//     )
//   }
//
//   return next(addToken(req, authService.token()!))
// };
//
// const addToken = (req: HttpRequest<any>, token: string) => {
//   return req.clone({
//     setHeaders: {
//       Authorization: `Bearer ${token}`,
//     },
//   });
// }

// import { HttpHandlerFn, HttpInterceptorFn, HttpRequest, HttpErrorResponse } from '@angular/common/http';
// import { inject } from '@angular/core';
// import { BehaviorSubject, catchError, filter, switchMap, take, throwError } from 'rxjs';
// import { AuthService } from './auth,service';
//
// // Глобальные переменные для управления состоянием рефреша
// let isRefreshing = false;
// const refreshSubject = new BehaviorSubject<string | null>(null);
//
// export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
//   const authService = inject(AuthService);
//   const token = authService.token();
//
//   // 1. ИСКЛЮЧЕНИЕ: Запросы на логин и рефреш пропускаем БЕЗ добавления старого access-токена
//   if (req.url.includes('/auth/token') || req.url.includes('/auth/refresh')) {
//     return next(req);
//   }
//
//   // Если токена вообще нет — просто пропускаем запрос дальше
//   if (!token) {
//     return next(req);
//   }
//
//   // Если прямо сейчас идет обновление токена, отправляем запрос в "режим ожидания"
//   if (isRefreshing) {
//     return refreshSubject.pipe(
//       filter(newToken => newToken !== null), // ждем, пока токен не станет валидной строкой
//       take(1),                               // берем только первое значение и отписываемся
//       switchMap(newToken => next(addToken(req, newToken!))) // повторяем запрос с новым токеном
//     );
//   }
//
//   // Обычный флоу: отправляем запрос с текущим токеном
//   return next(addToken(req, token)).pipe(
//     catchError((error) => {
//       // Ловим 401 или 403 ошибки
//       if (error instanceof HttpErrorResponse && (error.status === 401 || error.status === 403)) {
//         return refreshAndProceed(authService, req, next);
//       }
//       return throwError(() => error);
//     })
//   );
// };
//
// const refreshAndProceed = (authService: AuthService, req: HttpRequest<any>, next: HttpHandlerFn) => {
//   // Если кто-то уже запустил рефреш, просто встаем в очередь
//   if (isRefreshing) {
//     return refreshSubject.pipe(
//       filter(newToken => newToken !== null),
//       take(1),
//       switchMap(newToken => next(addToken(req, newToken!)))
//     );
//   }
//
//   // Мы первые! Блокируем очередь и начинаем обновление
//   isRefreshing = true;
//   refreshSubject.next(null); // сбрасываем старый токен в Subject
//
//   return authService.refreshAuthToken().pipe(
//     switchMap((res) => {
//       isRefreshing = false;
//       const newToken = res.access_token;
//
//       refreshSubject.next(newToken); // Раздаем новый токен всем ожидавщим запросам
//
//       // Повторяем наш исходный упавший запрос (например, /me) уже с новым токеном
//       return next(addToken(req, newToken));
//     }),
//     catchError((err) => {
//       // Если обновить токен не удалось (например, refresh_token тоже просрочен)
//       isRefreshing = false;
//       refreshSubject.next(null);
//       authService.logout(); // Чистим куки и отправляем на страницу логина
//       return throwError(() => err);
//     })
//   );
// };
//
// const addToken = (req: HttpRequest<any>, token: string) => {
//   return req.clone({
//     setHeaders: {
//       Authorization: `Bearer ${token}`,
//     },
//   });
// };

import { BehaviorSubject, catchError, filter, switchMap, tap, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { AuthService } from './auth,service';
import { HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';

let isRefreshing$ = new BehaviorSubject<boolean>(false);

export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.token;

  if (!token()) return next(req);

  if (isRefreshing$.value) {
    return refreshAndProceed(authService, req, next);
  }

  return next(addToken(req, token()!)).pipe(
    catchError((error) => {
      if (error.status === 403) {
        return refreshAndProceed(authService, req, next);
      }

      return throwError(error);
    }),
  );
};

const refreshAndProceed = (
  authService: AuthService,
  req: HttpRequest<any>,
  next: HttpHandlerFn,
) => {
  if (!isRefreshing$.value) {
    isRefreshing$.next(false);
    return authService.refreshAuthToken().pipe(
      switchMap((res) => {
        return next(addToken(req, res.access_token)).pipe(
          tap(() => {
            isRefreshing$.next(false);
          }),
        );
      }),
    );
  }

  if (req.url.includes('refresh')) next(addToken(req, authService.token()!));

  return isRefreshing$.pipe(
    filter((isRefreshing$) => !isRefreshing$),
    switchMap(() => {
      return next(addToken(req, authService.token()!));
    }),
  );
  // return next(addToken(req, authService.token()))
};

const addToken = (req: HttpRequest<any>, token: string) => {
  return req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`,
    },
  });
};
