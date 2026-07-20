import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Profile } from '../interfaces/profile.interface';
import { Pageble } from '../interfaces/pageble.interface';
import { map, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private http = inject(HttpClient);
  private baseURL = 'https://icherniakov.ru/yt-course';
  private profilesSignal = signal<Profile[] | null>(null)
  public readonly profiles = this.profilesSignal.asReadonly()
  me = signal<Profile | null>(null);


  getSubscribersShortList(countAmount = 3) {
    return this.http
      .get<Pageble<Profile>>(`${this.baseURL}/account/subscribers/`)
      .pipe(map((res) => res.items.slice(0, countAmount)));
  }

  getTestAccount() {
    return this.http.get<Profile[]>(`${this.baseURL}/account/test_accounts`);
  }

  getMe() {
    return this.http
      .get<Profile>(`${this.baseURL}/account/me`)
      .pipe(tap((res) => this.me.set(res)));
  }

  getAccount(id: string) {
    return this.http.get<Profile>(`${this.baseURL}/account/${id}`);
  }

  patchProfile(profile: Partial<Profile>) {
    return this.http.patch<Profile>(`${this.baseURL}/account/me`, profile);
  }

  uploadPhoto(file: File) {
    const fd = new FormData();
    fd.append('image', file);
    return this.http.post(`${this.baseURL}/account/upload_image`, fd);
  }

  filterProfiles(params: Record<string, any>) {
    return this.http.get<Pageble<Profile>>(`${this.baseURL}/account/accounts`,
      {params}
      ).pipe(
        tap(res => this.profilesSignal.set(res.items))
    )
  }
}
