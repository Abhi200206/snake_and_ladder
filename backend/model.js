class Game {
    static snakes = {
        27:5,
        40:3,
        43:18,
        54:31,
        66:45,
        89:53,
        95:77,
        99:41
    }
    static ladders={
        4:25,
        13:46,
        33:49,
        42:63,
        50:69,
        62:81,
        74:92
    }
    static playerColors=["green","yellow","blue","magenta","pink","violet"]
    constructor(code, playerId) {
        this.code = code;
        this.started=false;
        this.players = [];
        this.players.push({ playerId, current: 0,color:"red" });
        this.clients = [];
        this.startPrivilege = playerId;
        this.current = 0;
        this.playerClr=0;
    }

    addPlayer(playerId) {
        this.players.push({ playerId, current: 0,color:Game.playerColors[this.playerClr++] });  
    }
    setStarted()
    {
        this.started=!this.started;
    }
    addClient(client) {
        this.clients.push(client);
    }
    setPlayerState(playerId, current) {
        let player = this.players.find((p) => p.playerId == playerId)
        if (player) {
            if (player.current + current <= 100) {
                try{
                    let count=player.current+current;
                if(Game.snakes[count.toString()])
                {
                    player.current=Game.snakes[count.toString()]
                    return {
                        sound:true,
                        play:"hoho"
                    }
                }
                else if(Game.ladders[count.toString()])
                {
                    player.current=Game.ladders[count.toString()]
                     return {
                        sound:true,
                        play:"emhusharu"
                    }
                }
                else{
                    if(current==6)
                    {
                        this.decrementCurrent();
                    }
                    player.current += current;
                    return {
                        sound:false
                    }
                }
                }
                catch(err)
                {
                    console.log("Error while calculation !");
                    console.log(err);
                }
            }
            else{

            }
        }
    }
    resetGame(){
        this.players=this.players.map((player)=>{
            return {
                ...player,
                current:0
            }
        });
        this.current=0;
    }
    getCurrentPlayerChance() {
        return this.players[this.current % this.players.length].playerId;
    }
    decrementCurrent()
    {
        this.current-=1;
    }
    changeCurrentChance(){
        this.current+=1;
    }
}

module.exports = Game;