let upPressed = false;
let downPressed = false;
let leftPressed = false;
let rightPressed = false;

const main = document.querySelector('main');
const startGameButton = document.querySelector('.start');
const startScreen = document.querySelector('.startDiv');

// sound effect
const pointSound = new Howl({ src: ['sounds/point.wav'] });
const hitSound = new Howl({ src: ['sounds/hit.wav'] });
const gameoverSound = new Howl({ src: ['sounds/gameover.wav'] });

let livesRemaining = 3;
let totalPointsCount = 51;
let recentlyHit = false;

//Player = 2, Wall = 1, Enemy = 3, Point = 0
let maze = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 0, 1, 0, 0, 0, 0, 3, 1],
    [1, 0, 0, 0, 0, 0, 0, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 1, 1, 1],
    [1, 0, 0, 1, 0, 3, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 1, 0, 1],
    [1, 3, 1, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
];

function randomizeMaze(maze) {
    let innerCells = [];
    for (let i = 1; i < maze.length - 1; i++){
        innerCells.push(maze[i].slice(1, maze[i].length - 1));
        console.table(innerCells);
    }

     for (let i = innerCells.length - 1; i > 0; i--) {
         for (let j = innerCells[i].length - 1; j > 0; j--) {
            const randI = Math.floor(Math.random() * (i + 1));
            const randJ = Math.floor(Math.random() * (j + 1));
            [innerCells[i][j], innerCells[randI][randJ]] = [
                innerCells[randI][randJ],
                innerCells[i][j],
            ];

        }
    }

    for (let i = 1; i < maze.length - 1; i++) {
        for (let j = 1; j < maze[i].length - 1; j++) {
            maze[i][j] = innerCells[i - 1][j - 1];
        }
    }

    return maze;
}

maze = randomizeMaze(maze);

for (let y of maze) {
    for (let x of y) {
        let block = document.createElement('div');
        block.classList.add('block');

        switch (x) {
            case 1:
                block.classList.add('wall');
                break;
            case 2:
                block.id = 'player';
                let mouth = document.createElement('div');
                mouth.classList.add('mouth');
                block.appendChild(mouth);
                break;
            case 3:
                block.classList.add('enemy');
                break;
            default:
                block.classList.add('point');
                block.style.height = '1vh';
                block.style.width = '1vh';
        }

        main.appendChild(block);
    }
}

//Player movement
function keyUp(event) {
    if (event.key === 'ArrowUp') {
        upPressed = false;
    } else if (event.key === 'ArrowDown') {
        downPressed = false;
    } else if (event.key === 'ArrowLeft') {
        leftPressed = false;
    } else if (event.key === 'ArrowRight') {
        rightPressed = false;
    }
}

function keyDown(event) {
    if (event.key === 'ArrowUp') {
        upPressed = true;
    } else if (event.key === 'ArrowDown') {
        downPressed = true;
    } else if (event.key === 'ArrowLeft') {
        leftPressed = true;
    } else if (event.key === 'ArrowRight') {
        rightPressed = true;
    }
}

let player = document.querySelector('#player');
let playerMouth = player.querySelector('.mouth');
let playerTop = 0;
let playerLeft = 0;

let playerMovementInterval;

function startPlayerMovement() {
    clearInterval(playerMovementInterval);

    playerMovementInterval = setInterval(function() {

        check();
    
        if(downPressed) {
            let position = player.getBoundingClientRect()
            let newBottom = position.bottom + 1;
    
            let btmL = document.elementFromPoint(position.left, newBottom);
            let btmR = document.elementFromPoint(position.right, newBottom);
    
            if (btmL.classList.contains('wall') == false && btmR.classList.contains('wall') == false) {
                playerTop++;
                player.style.top = playerTop + 'px';
            }
    
            playerMouth.classList = 'down';
        }
    
        else if(upPressed) {
            let position = player.getBoundingClientRect()
            let newTop = position.top - 1;
    
            let topL = document.elementFromPoint(position.left, newTop);
            let topR = document.elementFromPoint(position.right, newTop);
    
            if (topL.classList.contains('wall') == false && topR.classList.contains('wall') == false) {
                playerTop--;
                player.style.top = playerTop + 'px';
            }
    
            playerMouth.classList = 'up';
        }
    
        else if(leftPressed) {
            let position = player.getBoundingClientRect();
            let newLeft = position.left - 1;
        
            let leftL = document.elementFromPoint(newLeft, position.top);
            let leftR = document.elementFromPoint(newLeft, position.bottom);
        
            if (leftL.classList.contains('wall') == false && leftR.classList.contains('wall') == false) {
                playerLeft--;
                player.style.left = playerLeft + 'px';
            }
        
            playerMouth.classList = 'left';
        }
        
        else if (rightPressed) {
            let position = player.getBoundingClientRect();
            let newRight = position.right + 1;
            
            let rightL = document.elementFromPoint(newRight, position.top);
            let rightR = document.elementFromPoint(newRight, position.bottom);
        
            if (rightL.classList.contains('wall') == false && rightR.classList.contains('wall') == false) {
                playerLeft++;
                player.style.left = playerLeft + 'px';
            }
        
            playerMouth.classList = 'right';
        }    
    }, 10);
}

let currentScore = 0
const scoreDisplay = document.querySelector(' .score p');

function updateScore() {
    currentScore += 1;
    scoreDisplay.textContent =  currentScore;
}

function constructMaze() {
    mazeContainer.innerHTML = '';

    for (let row = 0; row < maze.length; row++) {
       for (let col = 0; col < maze[row].length; col++) {
           let cell = document.createElement('div');
           cell.classList.add('block');
           cell.dataset.x = col;
           cell.dataset.y = row;

           switch (maze[row] [col]) {
               case 1:
                   cell.classList.add('wall');
                   break;
               case 2:
                   cell.id = 'player';
                   let playerMouth = document.createElement('div');
                   playerMouth.classList.add('mouth');

                   //Adding direction classes based on movement
                   if (upPressed) {
                       playerMouth.classList.add('open', 'up');
                   } else if (downPressed) {
                       playerMouth.classList.add('open', 'down');
                   } else if (leftPressed) {
                       playerMouth.classList.add('open', 'left');
                   } else if (rightPressed) {
                       playerMouth.classList.add('open', 'right');
                   }

                   cell.appendChild(playerMouth);
                   break;
               case 3:
                   cell.classList.add('enemy');
                   break;
               case 0:
                   cell.classList.add('point');
                   cell.style.height = '1vh';
                   cell.style.width = '1vh';
                   break;
           }

           mazeContainer.appendChild(cell);
       }
    }
}

function check() {
    const position = player.getBoundingClientRect();

    const points = document.querySelectorAll('.point');
    for (let i = 0; i < points.length; i++) {
        let pointPos = points[i].getBoundingClientRect();

        if (
            position.right > pointPos.left &&
            position.left < pointPos.right &&
            position.bottom > pointPos.top &&
            position.top < pointPos.bottom 
        ) {
            if (!points[i].classList.contains('eaten')) {
                points[i].classList.add('eaten');
                points[i].style.visibility = 'hidden'; 
                pointSound.play();
                updateScore();
            }
        }
        
    }

    const remainingPoints = document.querySelectorAll('.point:not(.eaten)');
    if (remainingPoints.length === 0) {
        finishGame();
    }

}

let lives = 3;
let canLoseLife = true;

// Add initial lives
function addLife() {
    const li = document.createElement('li');
    const ul = document.querySelector('.lives ul');
    ul.appendChild(li);
}

function removeLife() {
    const li = document.querySelector('.lives ul li');
    if (li) {
        li.parentNode.removeChild(li);
    }
}

addLife();
addLife();
addLife();

// Start game on click
startGameButton.addEventListener('click', () => {
    document.addEventListener('keydown', keyDown);
    document.addEventListener('keyup', keyUp);

    startScreen.style.display = 'none';
    startGame();
});

// Moving enemies only after start
function startGame() {
    const enemies = document.querySelectorAll('.enemy');
    for (let enemy of enemies) {
        moveEnemy(enemy);
    }

    startPlayerMovement();
}

// Movement logic
function moveEnemy(enemy) {
    let enemyTop = 0;
    let enemyLeft = 0;
    let direction = Math.ceil(Math.random() * 4);

    setInterval(() => {
        let newTop = enemyTop;
        let newLeft = enemyLeft;

        if (direction === 1) newTop++;
        if (direction === 2) newTop--;
        if (direction === 3) newLeft++;
        if (direction === 4) newLeft--;

        if (!isColliding(newTop, newLeft, enemy)) {
            enemyTop = newTop;
            enemyLeft = newLeft;
            enemy.style.top = enemyTop + 'px';
            enemy.style.left = enemyLeft + 'px';
        } else {
            direction = Math.ceil(Math.random() * 4);
        }
    }, 10);

}

// Collision detection
function isColliding(newTop, newLeft, enemy) {
    enemy.style.top = newTop + 'px';
    enemy.style.left = newLeft + 'px';

    let isBlocked = false;

    const walls = document.querySelectorAll('.wall');
    for (let wall of walls) {
        if (
            enemy.getBoundingClientRect().left < wall.getBoundingClientRect().right &&
            enemy.getBoundingClientRect().right > wall.getBoundingClientRect().left &&
            enemy.getBoundingClientRect().top < wall.getBoundingClientRect().bottom &&
            enemy.getBoundingClientRect().bottom > wall.getBoundingClientRect().top
        ) {
            isBlocked = true;
        }
    }

    if (
        player &&
        enemy.getBoundingClientRect().left < player.getBoundingClientRect().right &&
        enemy.getBoundingClientRect().right > player.getBoundingClientRect().left &&
        enemy.getBoundingClientRect().top < player.getBoundingClientRect().bottom &&
        enemy.getBoundingClientRect().bottom > player.getBoundingClientRect().top
    ) {
        if (canLoseLife && lives > 0) {
            removeLife();
            lives--;
            hitSound.play();
            canLoseLife = false;

            player.classList.add('flash');
            setTimeout(() => {
                player.classList.remove('flash');
            }, 300);

            setTimeout(() => {
                canLoseLife = true;
                if (lives === 0) {
                    finishGame();
                }
            }, 1000);
        }

        isBlocked = true;
    }

    return isBlocked;
}

window.onload = function() {
    document.querySelector('.game-end').style.display = 'none';
};

function restartGame() {

    document.querySelector('.game-end').style.display = 'none';

    lives = 3;
    currentScore = 0;
    playerTop = 0;
    playerLeft = 0;
    upPressed =  downPressed = leftPressed = rightPressed = false;
    
    maze = randomizeMaze([
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 2, 0, 1, 0, 0, 0, 0, 3, 1],
        [1, 0, 0, 0, 0, 0, 0, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 1, 1, 1],
        [1, 0, 0, 1, 0, 3, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 1, 0, 1],
        [1, 3, 1, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ]);

    main.innerHTML = '';
    const ul = document.querySelector('.lives ul');
    ul.innerHTML = '';
    addLife();
    addLife();
    addLife();

    scoreDisplay.textContent =  currentScore;

    for (let row = 0; row < maze.length; row++) {
        for (let col = 0; col < maze[row].length; col++) {
            let cell = document.createElement('div');
            cell.classList.add('block');
            cell.dataset.x = col;
            cell.dataset.y = row;
 
            switch (maze[row] [col]) {
                case 1:
                    cell.classList.add('wall');
                    break;
                case 2:
                    cell.id = 'player';
                    let playerMouth = document.createElement('div');
                    playerMouth.classList.add('mouth');
 
                    //Add direction classes based on movement
                    if (upPressed) {
                        playerMouth.classList.add('open', 'up');
                    } else if (downPressed) {
                        playerMouth.classList.add('open', 'down');
                    } else if (leftPressed) {
                        playerMouth.classList.add('open', 'left');
                    } else if (rightPressed) {
                        playerMouth.classList.add('open', 'right');
                    }
 
                    cell.appendChild(playerMouth);
                    break;
                case 3:
                    cell.classList.add('enemy');
                    break;
                case 0:
                    cell.classList.add('point');
                    cell.style.height = '1vh';
                    cell.style.width = '1vh';
                    break;
            }
 
            main.appendChild(cell);
        }
     }

     player = document.querySelector('#player');
     playerMouth = player.querySelector('.mouth');

    document.addEventListener('keydown', keyDown);
    document.addEventListener('keyup', keyUp);
    startGame();
}

let leaderboard = [];

function finishGame() {
    gameoverSound.play();
    
    clearInterval(playerMovementInterval);

    document.removeEventListener('keydown', keyDown);
    document.removeEventListener('keyup', keyUp);

    setTimeout(() => {
        const playerName = prompt("Game Over! Enter your name:");

        if (playerName) {
            leaderboard.push({ name: playerName, score: currentScore });
            leaderboard.sort((a, b) => b.score - a.score);
            if (leaderboard.length > 5) {
                leaderboard.pop();
            }
    
            updateLeaderboard();
        }
        
        document.querySelector('.game-end').style.display = 'flex';
    }, 100);


}

function updateLeaderboard() {
    const leaderboardList = document.getElementById('leaderboard-list');
    leaderboardList.innerHTML = '';

    leaderboard.forEach((entry) => {
        const listItem = document.createElement('li');
        listItem.textContent = `${entry.name}......${entry.score}`;
        leaderboardList.appendChild(listItem);
    });
}

document.addEventListener('keydown', keyDown);
document.addEventListener('keyup', keyUp);

const btnLeft = document.getElementById('lbttn');
const btnUp = document.getElementById('ubttn');
const btnRight = document.getElementById('rbttn');
const btnDown = document.getElementById('dbttn');

btnLeft.addEventListener('mousedown', () => { leftPressed = true; });
btnUp.addEventListener('mousedown', () => { upPressed = true; });
btnRight.addEventListener('mousedown', () => { rightPressed = true; });
btnDown.addEventListener('mousedown', () => { downPressed = true; });

[btnLeft, btnUp, btnRight, btnDown].forEach(btn => {
    btn.addEventListener('mouseup', () => {
        upPressed = downPressed = leftPressed = rightPressed = false;
    });
    btn.addEventListener('mouseleave', () => {
        upPressed = downPressed = leftPressed = rightPressed = false;
    });
});

