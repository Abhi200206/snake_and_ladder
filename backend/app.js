const express = require('express');
const cors = require('cors');
const http = require('http');
const websocket = require('ws');
const Game = require('./model');
const { error } = require('console');
const port = process.env.PORT | 3000;
const app = express();

const state = [];

const server = http.createServer(app);
const wss = new websocket.Server({ server });

wss.on('connection', (ws) => {
    console.log('new client connected !');
    ws.on('message', (message) => {
        let obj = JSON.parse(message);
        let game = state.find((g) => g.code == obj.code);
        if (game) {
            if (obj.type == 'join') {

                game.addClient(ws);
                game.currentPlayer=game.getCurrentPlayerChance();
                game.clients.forEach((client) => client.send(JSON.stringify(game)));
            }
            else if(obj.type=='start')
            {
                game.setStarted();
                game.currentPlayer=game.getCurrentPlayerChance();
                game.clients.forEach((client) => client.send(JSON.stringify(game)));
            }
            else if (obj.type == 'roll') {
                try {
                    let curr = game.getCurrentPlayerChance();
                    if (obj.playerId == curr) {
                        let diceRoll = Math.floor(Math.random() * 6) + 1;
                        let value=game.setPlayerState(obj.playerId, diceRoll);
                        let sound={
                            present:false,
                            play:""
                        }
                        if(value?.sound)
                        {
                            sound.present=true,
                            sound.play=value.play
                        }
                        game.changeCurrentChance();
                        game.clients.forEach((client) => client.send(JSON.stringify({
                            "dice": diceRoll,
                            "currentPlayer": game.getCurrentPlayerChance(),
                            "playerId": obj.playerId,
                            "players": game.players,
                            sound
                        })));
                    }
                }
                catch(err)
                {
                    console.log("error in ws message !");
                    console.log(err);
                }
            }
            else if(obj.type=='reset')
            {
                console.log("inside");
                game.resetGame();
                game.currentPlayer=game.getCurrentPlayerChance();
                game.clients.forEach((client) => client.send(JSON.stringify(game)));

            }
            else if(game.started){

                game.currentPlayer=game.getCurrentPlayerChance();
                game.clients.forEach((client) => client.send(JSON.stringify(game)));
            }
        }
    });
    ws.on('close', () => {
        console.log('client connecteion closed !')
    });
    ws.on('error', (error) => {
        console.log("error on ws " + error);
    })
})
app.use(cors());
app.use(express.json());
app.get('/', (req, res) => {
    res.send('hello');
})

app.post('/create', (req, res) => {
    const code = Math.floor(Math.random() * 1000000);
    const playerId = Math.floor(Math.random() * 1000000) + "sak";
    let game = new Game(code, playerId);
    state.push(game);
    return res.status(201).json({
        code,
        playerId
    });
});

app.post('/getcurrentplayer/:code',(req,res)=>{
    let code = req.params.code
    let game = state.find((g) => g.code == code);
    if (!game) return res.status(404).json({ message: "404 not found" });
    let currentPlayer=game.getCurrentPlayerChance();
    return res.status(200).json({currentPlayer});
})

app.post('/join/:code', (req, res) => {
    let code = req.params.code
    let game = state.find((g) => g.code == code);
    if (!game) return res.status(404).json({ message: "404 not found" });
    const playerId = Math.floor(Math.random() * 1000000) + "sak";
    game.addPlayer(playerId);
    return res.status(200).json({
        code,
        playerId
    });
});

app.get('/snakeandladder',(req,res)=>{
    res.status(200).json({
        snakes:Game.snakes,
        ladders:Game.ladders
    });
})

app.get('/health',(req,res)=>{
    res.send("hello there");
})

app.use((req, res, next, err) => {
    console.log("error in application : " + err);
    res.status(505);
})

server.listen(port, () => console.log(`server started on port: ${port}`));