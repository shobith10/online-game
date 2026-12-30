function startGame(inningsChoice) {
    window.location.href = `front.html?mode=${inningsChoice}`;
}

const choicePanel = document.getElementById("runChoices");

if (choicePanel) {
    const images = {
        1: "one.png",
        2: "two.png",
        3: "three.png",
        4: "four.png",
        5: "five.png",
        6: "six.png"
    };
    const params = new URLSearchParams(window.location.search);
    const firstBatsmanIsPlayer = params.get("mode") !== "bowling";
    let playerBatting = firstBatsmanIsPlayer;
    let playerScore = 0;
    let computerScore = 0;
    let target = null;
    let innings = 1;
    let gameFinished = false;
    let playerIsOut = false;
    let computerIsOut = false;

    const playerScoreOutput = document.getElementById("pscore");
    const computerScoreOutput = document.getElementById("cscore");
    const targetOutput = document.getElementById("tscore");
    const playerHand = document.getElementById("playerHand");
    const computerHand = document.getElementById("computerHand");
    const playerMove = document.getElementById("playerMove");
    const computerMove = document.getElementById("computerMove");
    const playerCard = document.getElementById("playerCard");
    const computerCard = document.getElementById("computerCard");
    const message = document.getElementById("gameMessage");
    const messageText = document.getElementById("messageText");
    const resultDialog = document.getElementById("matchResult");
    const resultKicker = document.getElementById("resultKicker");
    const resultTitle = document.getElementById("resultTitle");
    const resultCopy = document.getElementById("resultCopy");
    const resultScore = document.getElementById("resultScore");
    const replayLink = document.getElementById("replayLink");
    const choices = [...choicePanel.querySelectorAll("button[data-number]")];

    function updateInnings() {
        document.getElementById("inningsNumber").textContent = String(innings).padStart(2, "0");
        document.getElementById("playerRole").textContent = playerBatting ? "BATTING" : "BOWLING";
        document.getElementById("computerRole").textContent = playerBatting ? "BOWLING" : "BATTING";
        document.getElementById("matchTitle").textContent = innings === 1
            ? (playerBatting ? "Your turn to bat" : "Bowl to stop the computer")
            : (playerBatting ? "Your chase starts now" : "Computer is chasing");
        playerCard.dataset.state = playerIsOut ? "out" : (playerBatting ? "batting" : "bowling");
        computerCard.dataset.state = computerIsOut ? "out" : (playerBatting ? "bowling" : "batting");
        playerCard.querySelector(".card-state").textContent = playerIsOut ? "OUT" : "";
        computerCard.querySelector(".card-state").textContent = computerIsOut ? "OUT" : "";
    }

    function setMessage(text, kind) {
        messageText.textContent = text;
        message.classList.remove("is-boundary", "is-out", "is-finished");
        if (kind) {
            message.classList.add(`is-${kind}`);
        }
    }

    function highlightScore(output) {
        output.classList.remove("is-highlighted");
        requestAnimationFrame(() => output.classList.add("is-highlighted"));
    }

    function showMove(image, moveOutput, number, owner) {
        image.src = images[number];
        image.alt = `${owner} number: ${number}`;
        moveOutput.textContent = String(number).padStart(2, "0");
        image.classList.remove("is-shaking");
        requestAnimationFrame(() => image.classList.add("is-shaking"));
    }

    function finishGame(winner) {
        gameFinished = true;
        choices.forEach((choice) => {
            choice.disabled = true;
        });
        const result = winner === "tie" ? "Match tied!" : `${winner} ${winner === "You" ? "win" : "wins"}!`;
        setMessage(`${result} Final score — You ${playerScore}, Computer ${computerScore}.`, "finished");
        document.getElementById("matchTitle").textContent = winner === "tie"
            ? "Match tied!"
            : `${winner} ${winner === "You" ? "win" : "wins"} the match!`;

        const resultType = winner === "You" ? "win" : (winner === "Computer" ? "loss" : "tie");
        resultDialog.dataset.result = resultType;
        resultKicker.textContent = resultType === "win" ? "MATCH WON" : (resultType === "loss" ? "NEXT MATCH" : "MATCH TIED");
        resultTitle.textContent = resultType === "win"
            ? "You beat the computer!"
            : (resultType === "loss" ? "The computer got this one." : "An even match!");
        resultCopy.textContent = resultType === "win"
            ? "What a performance! Your timing paid off. Ready to make it two in a row?"
            : (resultType === "loss"
                ? "Every great player has a comeback. Take what you learned and give the computer another go!"
                : "So evenly matched! The next one is yours to win—play another round?");
        resultScore.textContent = `Final score · You ${playerScore} — Computer ${computerScore}`;
        replayLink.textContent = resultType === "loss" ? "Try again" : (resultType === "win" ? "Play again" : "Run it back");
        const replayArrow = document.createElement("span");
        replayArrow.setAttribute("aria-hidden", "true");
        replayArrow.textContent = " ↗";
        replayLink.append(replayArrow);
        resultDialog.showModal();
    }

    function endInnings(outPlayer) {
        if (outPlayer) {
            playerIsOut = true;
        } else {
            computerIsOut = true;
        }

        if (innings === 1) {
            target = (playerBatting ? playerScore : computerScore) + 1;
            targetOutput.textContent = target;
            innings = 2;
            playerBatting = !playerBatting;
            updateInnings();
            const firstInningsScore = playerBatting ? computerScore : playerScore;
            const nextBatter = playerBatting ? "Your" : "Computer's";
            setMessage(`OUT! First innings ends at ${firstInningsScore}. ${nextBatter} chase: ${target}.`, "out");
            return;
        }

        if (playerScore === computerScore) {
            finishGame("tie");
        } else {
            finishGame(playerScore > computerScore ? "You" : "Computer");
        }
    }

    function play(userNumber) {
        if (gameFinished) {
            return;
        }

        const computerNumber = Math.floor(Math.random() * 6) + 1;
        showMove(playerHand, playerMove, userNumber, "Your");
        showMove(computerHand, computerMove, computerNumber, "Computer");

        if (userNumber === computerNumber) {
            const outPlayer = playerBatting;
            const batterScore = outPlayer ? playerScore : computerScore;
            endInnings(outPlayer);
            if (!gameFinished) {
                const outName = outPlayer ? "You are" : "The computer is";
                const firstInningsEnded = innings === 2 && target !== null;
                if (firstInningsEnded) {
                    setMessage(`OUT! ${outName} out on ${batterScore}. ${playerBatting ? "Your" : "Computer's"} chase is on — target ${target}.`, "out");
                }
            }
            return;
        }

        const batterNumber = playerBatting ? userNumber : computerNumber;
        const boundaryName = batterNumber === 6 ? "SIX!" : "FOUR!";
        const batterLabel = playerBatting ? "You" : "Computer";

        if (playerBatting) {
            playerScore += batterNumber;
            playerScoreOutput.textContent = playerScore;
            if (batterNumber === 4 || batterNumber === 6) {
                highlightScore(playerScoreOutput);
                setMessage(`${boundaryName} ${batterLabel} score ${batterNumber} runs!`, "boundary");
            } else {
                setMessage(`${batterLabel} score ${batterNumber} ${batterNumber === 1 ? "run" : "runs"}.`);
            }
        } else {
            computerScore += batterNumber;
            computerScoreOutput.textContent = computerScore;
            if (batterNumber === 4 || batterNumber === 6) {
                highlightScore(computerScoreOutput);
                setMessage(`${boundaryName} ${batterLabel} scores ${batterNumber} runs!`, "boundary");
            } else {
                setMessage(`${batterLabel} scores ${batterNumber} ${batterNumber === 1 ? "run" : "runs"}.`);
            }
        }

        if (innings === 2 && ((playerBatting && playerScore >= target) || (!playerBatting && computerScore >= target))) {
            finishGame(playerBatting ? "You" : "Computer");
        }
    }

    choices.forEach((choice) => {
        choice.addEventListener("click", () => play(Number(choice.dataset.number)));
    });
    document.getElementById("closeResult").addEventListener("click", () => resultDialog.close());

    updateInnings();
    targetOutput.textContent = "—";
    setMessage("Choose your number to play the first ball.");
}
