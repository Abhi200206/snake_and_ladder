import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private url="https://snake-and-ladder-cgdf.onrender.com";
  constructor(private http:HttpClient) { }

  create(){
    return this.http.post(`${this.url}/create`,{});
  }
  join(code:number)
  {
    return this.http.post(`${this.url}/join/${code}`,{});
  }
  getCurrentPlayer(code:number)
  {
    return this.http.post(`${this.url}/getcurrentplayer/${code}`,{});
  }

  getSnakeAndLadder(){
    return this.http.get(`${this.url}/snakeandladder`);
  }

}
