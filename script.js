const socket = io('https://super-square-back.onrender.com')
const playeres = [];
let player;
let food;
let timeLeft;

//QUANDO ENTRO NO SITE:
//SOU CARREGADO NA TELA COM COR AZUL
//CASO TENHA JPGADORES ACTIVOS, VEJO OUTROS JOGADOR E A COMIDA
const main = document.createElement('main');
main.id = 'fight-field';
const body = document.body;


socket.on('welcome', ({player, players, food})=>{
    main.appendChild(createPlayer(player));
    if(food) main.appendChild(createFood(food));
    players.forEach(element => {
        if(element.id != player.id) {
            playeres.push(element)
            main.appendChild(createPlayer(element, false))
        }
    });
    
    body.appendChild(main);
});

window.addEventListener('beforeunload', ()=>{
    if(player) socket.emit('sairJogo', player);
})

function createFood(foodd) {

    const element = document.createElement('div');
    element.classList.add('food');
    element.classList.add(foodd.type);
    element.id = 'food';
    if(foodd) food = foodd;
    const {x, y} = foodd.cordenates;
    element.style = `left:${x}px; top:${y}px;`;
    return element;
}

socket.on('jogadorSaiu', (player_id)=>{
    const deleted = document.getElementById(player_id);
    if(deleted) {
        deleted.remove();
    }
})

function createPlayer(config, isMe=true) {
    const pplayer = document.createElement('div')
    pplayer.className = isMe ? 'player-me' : 'player-other';
    const {x, y} = config.cordenates;
    pplayer.id = config.id;
    pplayer.style=`left:${x}px; top:${y}px;`;
    if(config.power) {
        pplayer.classList.add(config.power.type);
    }
    if(isMe) player = config;
    

    return pplayer;
}

function destroyPlayer() {
    const choused = document.getElementById(player.id);
    if(choused) {
        choused.remove();
    }
}

function destroyFood() {
    const choused = document.getElementById('food');
    if(choused) {
        choused.remove();
    }
}

function newPlayerPos(x, y) {
    player.cordenates.x += x;
    player.cordenates.y += y;
}

function atribuirPoder(power) {
    const powerPlayer = document.getElementById(player.id);
    if(powerPlayer) {
        powerPlayer.classList.add(power);
        player.power = food;
        clearTimeout(timeLeft);
        timeLeft = setTimeout(()=>{
            player.power = null;
            powerPlayer.classList.remove(power);
        }, 5000);
    }
}

function poderOrPontos() {
    if(food.type !== 'normal') {
        atribuirPoder(food.type);
    }else {
        player.points += 1;;
    }
}

function moverJogador(event) {
    switch(event.key) {
        case 'ArrowUp':
            newPlayerPos(0, -10);
        break;
        case 'ArrowDown':
            newPlayerPos(0, 10);
        break;
        case 'ArrowRight':
            newPlayerPos(10, 0);
        break;
        case 'ArrowLeft':
            newPlayerPos(-10, 0);
        break;
    }

    if(player) {
        destroyPlayer();
        main.appendChild(createPlayer(player));
        body.appendChild(main);
        socket.emit('jogadorMoveu', player);
        if(food) {
            dist = colisao(player.cordenates, food.cordenates);
            
            if(dist) {
                poderOrPontos();
                destroyFood();
                socket.emit('jogadorComeu', player.id);
            }
            if(player.power) {
                const affectedPlayer = playeres.filter(element=>colisao(player.cordenates, element.cordenates));
                if(affectedPlayer) {

                    const power = player.power;
                    const player_id = affectedPlayer[0];
                    socket.emit('jogador_afectado', {player_id, power});
                }
            }
        }
    }
}

socket.on('jogador_afectado', ({player_id, power})=>{
    if(player_id.id === player.id) console.log(`Upss, fui afectado com o poder do(a) ${power.type}`)
});

socket.on('newFood', (food)=>{
    const lastFood = document.getElementById('food');
    if(lastFood) lastFood.remove();
    main.appendChild(createFood(food));
    body.appendChild(main);
})

//OUTRO JOGADOR MOVEU-SE
socket.on('jogadorMoveu_se', (player)=>{
    //RETIRA DA TELA
    const lastPlayerPos = document.getElementById(player.id);
    if(lastPlayerPos) lastPlayerPos.remove();
    main.appendChild(createPlayer(player, false));

    //ATUALIZA A POSIÇÃO DO JOGADOR
    const index = playeres.findIndex(element=>element.id === player.id);
    if(index !== -1) {
        playeres[index] = player;
    }
})

//NOVO JOGADOR
socket.on('newPlayer', ({player, food})=>{
    main.appendChild(createPlayer(player, false));
    playeres.push(player);
    if(food) {
        main.appendChild(createFood(food));
    }
})

//MOVER O JOGADOR

window.addEventListener('keydown', moverJogador);


