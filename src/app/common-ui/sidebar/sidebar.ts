import { Component, inject, OnInit } from '@angular/core';
import { SvgIcon } from '../svg-icon/svg-icon';
import { NgForOf } from '@angular/common';
import { SubscriberCard } from './subscriber-card/subscriber-card';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ProfileService } from '../../data/services/profile.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';
import { ImgUrlPipe } from '../../helpers/pipes/img-url.pipe';

@Component({
  selector: 'app-sidebar',
  imports: [SvgIcon, NgForOf, RouterLink, ImgUrlPipe, SubscriberCard, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar implements OnInit {
  private profileService = inject(ProfileService);

  subscribers = toSignal(this.profileService.getSubscribersShortList());
  me = this.profileService.me;

  menuItems = [
    {
      label: 'Моя страница',
      icon: 'home',
      link: 'profile/me',
    },
    {
      label: 'Поиск',
      icon: 'search',
      link: 'search',
    },
    {
      label: 'Чаты',
      icon: 'chat',
      link: 'chats',
    },
  ];

  ngOnInit() {
    firstValueFrom(this.profileService.getMe());
  }
}
