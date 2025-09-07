document.addEventListener("DOMContentLoaded", function (event) {
    const introPage = document.getElementById("intro-page");
    const gamePage = document.getElementById("game-page");
    const paddle1 = document.getElementById("paddle1");
    const paddle2 = document.getElementById("paddle2");
    const ball = document.getElementById("ball");
    const player1ScoreDisplay = document.getElementById("player1-score");
    const player2ScoreDisplay = document.getElementById("player2-score");
    const resultMessage = document.getElementById("result-message");
    const playAgainButton = document.getElementById("play-again-button");
    const helpButton = document.getElementById("help-button");
    const helpText = document.getElementById("help-text");
    const gameArea = document.querySelector(".game-area");
    const displayGameOver = document.getElementById("gameover");
    const statusButton = document.getElementById("status")
    const statusText = document.getElementById("status-text");
    const player1Win = document.getElementById("player1-win");
    const player2Win = document.getElementById("player2-win");
    const viewportWidth = window.innerWidth;
    const gameOption = document.getElementById("gamemode-options");
    const gameFormComputer = document.getElementById("game-form-computer");
    const gameFormCoop = document.getElementById("game-form-coop");




    let player1Score = 0;
    let player2Score = 0;
    let ballX = 250;
    let ballY = 150;
    let ballSpeedX = 2;
    let ballSpeedY = 2;
    let paddle1Y = 120;
    let paddle2Y = 120;
    let controlType, difficulty;
    let gameForm;
    let selectedMode;
    let gameOver = false;
    let player1Name, player2Name;
    let computerPaddleSpeed;
    let paddleSpeed = 4;
    let player1wins = 0, player2wins = 0;

    const keys = {
        W: false,
        S: false,
        ArrowUp: false,
        ArrowDown: false
    }

    // Handle mobile case (auto-selects single-player mode)
    if (viewportWidth <= 500) {
        selectedMode = "computer";
        gameOption.style.display = "none";
        gameFormComputer.style.display = "flex";
        gameForm = gameFormComputer;
    }

    gameOption.addEventListener("click", function (event) {
        if (event.target.classList.contains("gamemode")) {
            selectedMode = event.target.classList.contains("coop") ? "coop" : "computer";

            gameOption.style.display = "none";

            gameForm = selectedMode === "computer" ? gameFormComputer : gameFormCoop;
            gameForm.style.display = "flex";
        }
    });

    gameFormComputer.addEventListener("submit", function (e) {
        e.preventDefault();
        const playerName = document.getElementById("player").value;
        const playerColor = document.getElementById("color").value;
        const controlType = document.getElementById("control").value || "touch"; // Default to touch controls

        gameFormComputer.style.display = "none";
        startGame(playerName, playerColor, controlType);
    });

    // Add event listener for two-player form
    gameFormCoop.addEventListener("submit", function (e) {
        e.preventDefault();
        startGame();
    });




    helpButton.addEventListener("click", function (event) {
        helpText.classList.toggle("hidden");
    });

    playAgainButton.addEventListener("click", function (event) {
        resetGame();
    });

    statusButton.addEventListener("click", function (event) {
        statusText.classList.toggle("hidden")
    });

    // Start Game
    function startGame() {
        console.log("game started");
        player2Name = document.getElementById("player2").value;
        let color1;
        let color2;

        // Adjust ball position for mobile devices
        ballX = gameArea.offsetWidth / 2;
        ballY = gameArea.offsetHeight / 2;

        if (selectedMode === "computer") {
            difficulty = document.getElementById("difficulty").value;

            player1Name = document.getElementById("player").value;
            color1 = document.getElementById("color").value;

            player2Name = "CPU";
            color2 = "#00ffff"


            //set computer difficulty
            if (difficulty === "beginner") {
                computerPaddleSpeed = 0.5;
            }
            else if (difficulty === "intermediate") {
                computerPaddleSpeed = 1;
                ballSpeedX = 2.5;
                ballSpeedY = 2.5;
            }
            else if (difficulty === "professional") {
                computerPaddleSpeed = 2;
                ballSpeedX = 3;
                ballSpeedY = 3;
            }
        }
        else if (selectedMode === "coop") {
            player1Name = document.getElementById("player1").value;
            color1 = document.getElementById("color1").value;

            player2Name = document.getElementById("player2").value;
            color2 = document.getElementById("color2").value;
        }

        gameArea.style.setProperty("--start", color2);
        gameArea.style.setProperty("--end", color1);

        paddle1.style.backgroundColor = color1;
        paddle2.style.backgroundColor = color2;

        introPage.classList.add("hidden");
        gamePage.classList.remove("hidden");

        if (viewportWidth <= 500 || !document.getElementById("control")) {
            controlType = "touch";
        } else {
            controlType = document.getElementById("control").value;
        }


        if (controlType === "touch") {
            gameArea.addEventListener("touchstart", handleTouchStart);
            gameArea.addEventListener("touchmove", handleTouchMove);
            gameArea.addEventListener("touchend", handleTouchEnd);
        }
        else if (controlType === "mouse") {
            document.addEventListener("mousemove", mousePaddle);
        } else {
            document.addEventListener("keydown", handleKeyDown);
            document.addEventListener("keyup", handleKeyUp);
        }




        gameLoop();
    }

    // Game Logic
    function gameLoop() {
        if (gameOver) {
            return;
        }

        updateBall();
        updatePaddles();
        checkCollisions();
        checkWin();

        // Update paddle positions based on key states
        if (keys.W && paddle1Y > 0) {
            paddle1Y -= paddleSpeed; // Move paddle 1 up
        }
        if (keys.S && paddle1Y < 240) {
            paddle1Y += paddleSpeed; // Move paddle 1 down
        }
        if (selectedMode === "coop") {
            if (keys.ArrowUp && paddle2Y > 0) {
                paddle2Y -= paddleSpeed; // Move paddle 2 up
            }
            if (keys.ArrowDown && paddle2Y < 240) {
                paddle2Y += paddleSpeed; // Move paddle 2 down
            }
        }

        if (selectedMode === "computer") {
            moveComputerPaddle();
        }

        requestAnimationFrame(gameLoop);
    }

    function updateBall() {
        ballX += ballSpeedX;
        ballY += ballSpeedY;

        ball.style.top = `${ballY}px`;
        ball.style.left = `${ballX}px`;
        ball.style.width = "15px";
        ball.style.height = "15px";


    }

    function updatePaddles() {
        if (paddle1Y < 0) paddle1Y = 0;
        if (paddle1Y > gameArea.offsetHeight - 60) paddle1Y = gameArea.offsetHeight - 60; 

        if (paddle2Y < 0) paddle2Y = 0;
        if (paddle2Y > gameArea.offsetHeight - 60) paddle2Y = gameArea.offsetHeight - 60;

        paddle1.style.top = `${paddle1Y}px`;
        paddle2.style.top = `${paddle2Y}px`;
    }

    function checkCollisions() {
        const ballLeft = ballX;
        const ballRight = ballX + 15; // Ball width
        const ballTop = ballY;
        const ballBottom = ballY + 15; // Ball height
    
        const paddle1Left = 10; // Paddle1's left position
        const paddle1Right = paddle1Left + 10; // Paddle1's width
        const paddle1Top = paddle1Y;
        const paddle1Bottom = paddle1Y + 60; // Paddle1's height
    
        const paddle2Right = gameArea.offsetWidth - 10; // Paddle2's right position
        const paddle2Left = paddle2Right - 10; // Paddle2's width
        const paddle2Top = paddle2Y;
        const paddle2Bottom = paddle2Y + 60; // Paddle2's height
    
        // Check collision with paddle1
        if (
            ballLeft <= paddle1Right && // Ball's left edge is to the left of paddle1's right edge
            ballRight >= paddle1Left && // Ball's right edge is to the right of paddle1's left edge
            ballBottom >= paddle1Top && // Ball's bottom edge is below paddle1's top edge
            ballTop <= paddle1Bottom // Ball's top edge is above paddle1's bottom edge
        ) {
            ballSpeedX = Math.abs(ballSpeedX); // Reverse ball's horizontal direction
        }
    
        // Check collision with paddle2
        if (
            ballRight >= paddle2Left && // Ball's right edge is to the right of paddle2's left edge
            ballLeft <= paddle2Right && // Ball's left edge is to the left of paddle2's right edge
            ballBottom >= paddle2Top && // Ball's bottom edge is below paddle2's top edge
            ballTop <= paddle2Bottom // Ball's top edge is above paddle2's bottom edge
        ) {
            ballSpeedX = -Math.abs(ballSpeedX); // Reverse ball's horizontal direction
        }
    
        // Ball collision with walls (top and bottom)
        if (ballTop <= 0 || ballBottom >= gameArea.offsetHeight) {
            ballSpeedY = -ballSpeedY; // Reverse ball's vertical direction
        }
    
        // Ball out of bounds (left and right)
        if (ballLeft <= 0) {
            player2Score++; // Player 2 scores
            resetBall();
        }
        if (ballRight >= gameArea.offsetWidth) {
            player1Score++; // Player 1 scores
            resetBall();
        }
    
        // Update score display
        player1ScoreDisplay.textContent = `${player1Name} ${player1Score}`;
        player2ScoreDisplay.textContent = `${player2Name} ${player2Score}`;
    }

    function checkWin() {
        if (player1Score >= 10) {
            player1wins++;

        }
        else if (player2Score >= 10) {
            player2wins++;
        }
        player1Win.textContent = `${player1Name} wins: ${player1wins}`;
        player2Win.textContent = `${player2Name} wins: ${player2wins}`;

        if (player1Score >= 10 || player2Score >= 10) {
            resultMessage.textContent = player1Score >= 10 ? `${player1Name} Wins!` : `${player2Name} Wins!`;
            resultMessage.classList.remove("hidden");
            playAgainButton.classList.remove("hidden");
            displayGameOver.classList.remove("hidden");
            gameOver = true;

        }

    }

    function resetBall() {
        ballX = gameArea.offsetWidth / 2;
        ballY = gameArea.offsetHeight / 2;

        if (difficulty === "beginner") {
            ballSpeedX = Math.random() > 0.5 ? 2 : -2;
            ballSpeedY = Math.random() > 0.5 ? 2 : -2;
        }
        else if (difficulty === "intermediate") {
            ballSpeedX = Math.random() > 0.5 ? 2.5 : -2.5;
            ballSpeedY = Math.random() > 0.5 ? 2.5 : -2.5;
        }
        else if (difficulty === "professional") {
            ballSpeedX = Math.random() > 0.5 ? 3 : -3;
            ballSpeedY = Math.random() > 0.5 ? 3 : -3;
        }

    }

    function resetGame() {
        player1Score = 0;
        player2Score = 0;
        player1ScoreDisplay.textContent = "0";
        player2ScoreDisplay.textContent = "0";
        resultMessage.classList.add("hidden");
        playAgainButton.classList.add("hidden");
        displayGameOver.classList.add("hidden");


        resetBall();

        gameOver = false;
        startGame();
    }

    function handleKeyDown(e) {
        console.log(`Key pressed: ${e.key}`);
        if (e.key === "ArrowUp") keys.ArrowUp = true;
        if (e.key === "ArrowDown") keys.ArrowDown = true;
        if (e.key === "w") keys.W = true;
        if (e.key === "s") keys.S = true;
    }

    function handleKeyUp(e) {
        console.log(`Key released: ${e.key}`);
        if (e.key === "ArrowUp") keys.ArrowUp = false;
        if (e.key === "ArrowDown") keys.ArrowDown = false;
        if (e.key === "w") keys.W = false;
        if (e.key === "s") keys.S = false;
    }

    function moveComputerPaddle() {
        const paddleCenter = paddle2Y + 30;
        const ballCenter = ballY + 7.5;

        if (paddleCenter < ballCenter) {
            paddle2Y += computerPaddleSpeed;
        }
        else if (paddleCenter > ballCenter) {
            paddle2Y -= computerPaddleSpeed;
        }
        if (paddle2Y < 0) {
            paddle2Y = 0;
        }
        else if (paddle2Y > 240) {
            paddle2Y = 240;
        }
    }

    function mousePaddle(e) {
        const gameAreaRect = gameArea.getBoundingClientRect();
        let newY = e.clientY - gameAreaRect.top - 30;

        if (newY < 0) {
            newY = 0;
        }
        else if (newY > 240) {
            newY = 240;
        }

        paddle1Y = newY;
        paddle1.style.top = `${paddle1Y}px`;
    }

    function handleTouchStart(e) {
        e.preventDefault();
        console.log("Touch started at:", e.touches[0].clientX, e.touches[0].clientY);
        touchPaddle(e.touches[0]);
    }

    function handleTouchMove(e) {
        e.preventDefault();
        console.log("Touch moved to:", e.touches[0].clientX, e.touches[0].clientY); // Debugging: Log touch coordinates
        touchPaddle(e.touches[0]);
    }
    function handleTouchEnd(e) {
        e.preventDefault();
        console.log("Touch ended"); // Debugging: Log touch end
    }

    function touchPaddle(touch) {
        const gameAreaRect = gameArea.getBoundingClientRect();
        let newY = touch.clientY - gameAreaRect.top - 30;

        if (newY < 0) {
            newY = 0;
        }
        else if (newY > 240) {
            newY = 240;
        }

        paddle1Y = newY;
        paddle1.style.top = `${paddle1Y}px`;
    }
});