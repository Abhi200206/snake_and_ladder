import { Component } from '@angular/core';
import { WebSocketService } from '../web-socket.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-lobby',
  templateUrl: './lobby.component.html',
  styleUrls: ['./lobby.component.css']
})
export class LobbyComponent {
  code:any;
  state:any;
  playerId:any;
  constructor(private webScoketApi:WebSocketService,private router:Router){}
  ngOnInit(){
    this.code=sessionStorage.getItem('code');
    this.playerId=sessionStorage.getItem('playerId');
    this.webScoketApi.getMessages().subscribe({
      next:(data:any)=>{
        this.state=data;
        if(this.state.started)
        {
          this.router.navigate(['game']);
        }
      },
      error:(err)=>{
        console.log(err);
      }
    })
  }

  send()
  {
    this.webScoketApi.sendMessage({
      type:'start',
      code:this.code
    })
  }
}
