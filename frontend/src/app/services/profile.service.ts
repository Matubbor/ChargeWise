import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { User } from '../models/user.model';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly auth = inject(AuthService);

  getProfile(): Observable<User> {
    return this.auth.refreshProfile().pipe(map(({ user }) => user));
  }
}
