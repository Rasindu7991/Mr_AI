import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Auth } from './auth';
import { ChatRequest, ChatResponse } from '../models/chat-message';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Agent {
  private apiUrl = `${environment.apiUrl}/Chat`;

  constructor(private http: HttpClient, private authService: Auth) { }

  sendMessage(message: string): Observable<ChatResponse>{
    const request: ChatRequest = {
      message
    };
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${this.authService.token}`
    });
  return this.http.post<ChatResponse>(this.apiUrl,request,{headers});
  }
  
}
