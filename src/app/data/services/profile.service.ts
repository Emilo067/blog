import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Profile } from '../interfaces/profile.interface';
import { Pageble } from '../interfaces/pageble.interface';
import { map, take, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private http = inject(HttpClient)

  private baseURL = 'https://icherniakov.ru/yt-course';
  me = signal<Profile | null>(null)

getSubscribersShortList() {
  return this.http.get<Pageble<Profile>>(`${this.baseURL}/account/subscribers/`).pipe(
    map(res => res.items.slice(0,3)),
  )
}

  getTestAccount() {
    return this.http.get<Profile[]>(`${this.baseURL}/account/test_accounts`)
  }

  getMe() {
    return this.http.get<Profile>(`${this.baseURL}/account/me`).pipe(
      tap(res => this.me.set(res))
    )
  }
}
