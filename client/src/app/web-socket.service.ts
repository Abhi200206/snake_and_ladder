import { Injectable } from '@angular/core';
import {webSocket, WebSocketSubject} from 'rxjs/webSocket';
@Injectable({
  providedIn: 'root'
})
export class WebSocketService {
  private socket$!:WebSocketSubject<any>;
  url='wss://snake-and-ladder-cgdf.onrender.com';
  constructor() { }
  connect(){
    if(!this.socket$|| this.socket$.closed)
    {
      this.socket$=webSocket(`${this.url}`);
      this.socket$.next({
        "type":"join",
        "code":sessionStorage.getItem('code')
      });
    }
    return this.socket$;
  }
  sendMessage(data: any) {
    this.connect().next(data);
  }

  getMessages() {
    return this.connect().asObservable();
  }

  disconnect() {
    this.socket$?.complete();
  }
}
