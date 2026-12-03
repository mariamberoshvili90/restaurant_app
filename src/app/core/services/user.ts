
import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  ChangePasswordRequest,
  EditUserRequest,
  ProfileResponse,
  UserActionResponse
} from '../../models/profile.model';

import { API_URL } from '../api.config';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);

  getProfile(): Observable<ProfileResponse> {
    return this.http.get<ProfileResponse>(
      `${API_URL}/users/profile`
    );
  }

  updateProfile(
    data: EditUserRequest
  ): Observable<UserActionResponse> {
    return this.http.put<UserActionResponse>(
      `${API_URL}/users/edit`,
      data
    );
  }

  changePassword(
    data: ChangePasswordRequest
  ): Observable<UserActionResponse> {
    return this.http.put<UserActionResponse>(
      `${API_URL}/users/change-password`,
      data
    );
  }

  deleteAccount(): Observable<UserActionResponse> {
  return this.http.delete<UserActionResponse>(
    `${API_URL}/users/delete`
  );
}
}
