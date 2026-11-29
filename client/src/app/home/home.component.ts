import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../api.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {

  constructor(private router:Router,private apiService:ApiService){}

  create(){
    this.apiService.create().subscribe({
      next:(data:any)=>{
        sessionStorage.setItem('code',data.code);
        sessionStorage.setItem('playerId',data.playerId);
        this.router.navigate(['lobby']);
      },
      error:(err)=>{
        console.log(err);
        alert("Error while creating game code");
      }
    })
  }

  join(code:string){
    this.apiService.join(parseInt(code)).subscribe({
      next:(data:any)=>{
        sessionStorage.setItem('code',data.code);
        sessionStorage.setItem('playerId',data.playerId);
        this.router.navigate(['lobby']);
      },
      error:(err)=>{
        console.log(err);
        alert("Error while creating game code");
      }
    })
  }
}
