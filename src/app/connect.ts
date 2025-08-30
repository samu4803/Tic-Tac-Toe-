// user.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Connect {
  _id?: string;
  name: string;
  email: string;
  age: number;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) { }

  getUsers(): Observable<Connect[]> {
    return this.http.get<Connect[]>(`${this.apiUrl}/users`);
  }

  createUser(user: Connect): Observable<Connect> {
    return this.http.post<Connect>(`${this.apiUrl}/users`, user);
  }

  updateUser(id: string, user: Connect): Observable<Connect> {
    return this.http.put<Connect>(`${this.apiUrl}/users/${id}`, user);
  }

  deleteUser(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/users/${id}`);
  }
}