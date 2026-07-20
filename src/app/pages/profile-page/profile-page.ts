import { Component, inject } from '@angular/core';
import { ProfileHeader } from '../../common-ui/profile-header/profile-header';
import { ProfileService } from '../../data/services/profile.service';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { SvgIcon } from '../../common-ui/svg-icon/svg-icon';
import { ImgUrlPipe } from '../../helpers/pipes/img-url.pipe';
import { PostFeed } from './post-feed/post-feed';

@Component({
  selector: 'app-profile-page',
  imports: [ProfileHeader, SvgIcon, RouterLink, ImgUrlPipe, PostFeed],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.scss',
})
export class ProfilePage {
  private profileService = inject(ProfileService);
  private route = inject(ActivatedRoute);

  private me$ = toObservable(this.profileService.me);
  subscribers = toSignal(this.profileService.getSubscribersShortList(5));

  profile = toSignal(
    this.route.params.pipe(
      switchMap(({ id }) => {
        if (id === 'me') return this.me$;

        return this.profileService.getAccount(id);
      }),
    ),
    { initialValue: null },
  );
}
