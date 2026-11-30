import { Component } from '@angular/core';
import { WebSocketService } from '../web-socket.service';
import { ApiService } from '../api.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-game',
  templateUrl: './game.component.html',
  styleUrls: ['./game.component.css']
})
export class GameComponent {
  private audio = new Audio('assets/diceRoll.mp3');
  private hoho = new Audio('assets/hohooo.mp3');
  private emhusharura = new Audio('assets/emhusharura.mp3');
  state!: any;
  cells: any[] = [];
  diceValue = 0;
  currentPlayer: any = '';
  snakes: any[] = [];
  ladders: any[] = [];
  players: any[] = [];
  code: any = sessionStorage.getItem('code') || 0;
  playerId = sessionStorage.getItem('playerId');
  constructor(private webSocApi: WebSocketService, private apiService: ApiService, private router: Router) {

  }
  ngOnInit() {
    this.apiService.getSnakeAndLadder().subscribe({
      next: (data: any) => {
        this.snakes = data.snakes;
        this.ladders = data.ladders;
        this.createBoard();
      },
      error: (err: Error) => {
        console.log(err);
      }
    })
    this.apiService.getCurrentPlayer(parseInt(this.code)).subscribe({
      next: (data: any) => {
        this.currentPlayer = data.currentPlayer;
      },
      error: (err: Error) => {
        console.log(err);
      }
    })
    this.webSocApi.getMessages().subscribe((data) => {
      this.state = data;
      this.currentPlayer = this.state.currentPlayer;
      this.diceValue = data.dice || 0;
      this.players = data.players;
      console.log("Sound data:", data.sound);
      if (data.sound?.present) {

        let selectedAudio: HTMLAudioElement | null = null;

        if (data.sound.play === 'hoho') {
          selectedAudio = this.hoho;
        }
        else if (data.sound.play === 'emhusharu') {
          selectedAudio = this.emhusharura;
        }

        if (selectedAudio) {
          selectedAudio.pause();
          selectedAudio.currentTime = 0;

          selectedAudio.play().catch(err => {
            console.error("Audio playback failed:", err.name, err.message);
          });
        }
      }
    });

  }
  leave() {
    let val = confirm("Are you sure to leave the game ?");
    if (val) {
      sessionStorage.removeItem('code');
      sessionStorage.removeItem('playerId');
      this.router.navigate(['home']);
    }
  }
  reset() {
    let res = confirm("are you sure to reset the game ?");
    if (res) {
      this.webSocApi.sendMessage({
        type: "reset",
        code: sessionStorage.getItem('code'),
        playerId: sessionStorage.getItem('playerId')
      })
    }
  }
  tokenStyle(color: string, num: number) {
    return {
      "background-color": color,
      "padding": num + "px"
    }
  }
  createBoard() {

    for (let position = 1; position <= 100; position++) {

      const coordinates = this.getCellCoordinates(position);

      this.cells.push({

        number: position,

        row: coordinates.row,

        column: coordinates.column,

        ladder: {
          present: false,
          from: 0,
          to: 0
        },

        snake: {
          present: false,
          from: 0,
          to: 0
        }

      });

    }

    this.setTheStateOfCells();

  }

  getCellCoordinates(position: number) {

    const index = position - 1;

    const rowFromBottom = Math.floor(index / 10);

    const columnIndex = index % 10;
    return {

      row: 9 - rowFromBottom,

      column: rowFromBottom % 2 === 0

        ? columnIndex

        : 9 - columnIndex

    };

  }

  setTheStateOfCells() {
    let snakeValues: any = Object.values(this.snakes);
    let snakeKeys: any = Object.keys(this.snakes);
    console.log(snakeKeys, snakeValues);
    for (let i = 0; i < snakeKeys.length; i++) {
      this.cells[parseInt(snakeKeys[i]) - 1] = {
        ...this.cells[parseInt(snakeKeys[i]) - 1],
        snake: {
          present: true,
          from: parseInt(snakeKeys[i]) - 1,
          to: parseInt(snakeValues[i])
        }
      }
      console.log(this.cells[parseInt(snakeKeys[i]) - 1]);
    }
    let ladderkeys = Object.keys(this.ladders);
    let laddervalues = Object.values(this.ladders);
    console.log(ladderkeys, laddervalues)
    for (let i = 0; i < ladderkeys.length; i++) {

      this.cells[parseInt(ladderkeys[i]) - 1] = {
        ...this.cells[parseInt(ladderkeys[i]) - 1],
        ladder: {
          present: true,
          from: parseInt(ladderkeys[i]) - 1,
          to: parseInt(laddervalues[i])
        }
      }
      console.log(this.cells[parseInt(ladderkeys[i]) - 1]);
    }
  }

  roll() {
    this.audio.play();
    this.webSocApi.sendMessage({
      type: "roll",
      code: sessionStorage.getItem('code'),
      playerId: sessionStorage.getItem('playerId')
    })
  }



}
