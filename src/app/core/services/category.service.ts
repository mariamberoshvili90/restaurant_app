import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Category, CategoryApiResponse } from '../../models/category.model';
import { API_URL, API_KEY} from '../api.config';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private http = inject(HttpClient);

  private headers = new HttpHeaders({
    'X-STEP-KEY': API_KEY
  });

getCategories(): Observable<CategoryApiResponse> {
  return this.http.get<CategoryApiResponse>(
    `${API_URL}/categories`,
    { headers: this.headers }
  );
}
}