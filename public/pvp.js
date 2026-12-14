const creatures = {

    Emberfox: {

        type: "Fire",

        icon: "🔥",

        moves: [
            "Flame Burst",
            "Fire Claw",
            "Quick Strike",
            "Heat Wave"
        ]
    },


    Aquafin: {

        type: "Water",

        icon: "💧",

        moves: [
            "Water Blast",
            "Aqua Tail",
            "Quick Strike",
            "Tidal Wave"
        ]
    },


    Mossling: {

        type: "Grass",

        icon: "🌿",

        moves: [
            "Leaf Slash",
            "Vine Whip",
            "Quick Strike",
            "Nature Burst"
        ]
    }
};


let matchId = null;

let currentTurn = 0;

let lastAnimatedTurn = 0;

let matchFinished = false;


const matchStatus =
    document.getElementById(
        "matchStatus"
    );


const battleMessage =
    document.getElementById(
        "battleMessage"
    );


const playerName =
    document.getElementById(
        "playerName"
    );


const playerType =
    document.getElementById(
        "playerType"
    );


const playerCreature =
    document.getElementById(
        "playerCreature"
    );


const playerHpBar =
    document.getElementById(
        "playerHpBar"
    );


const playerHpText =
    document.getElementById(
        "playerHpText"
    );


const opponentName =
    document.getElementById(
        "opponentName"
    );


const opponentType =
    document.getElementById(
        "opponentType"
    );


const opponentCreature =
    document.getElementById(
        "opponentCreature"
    );


const opponentHpBar =
    document.getElementById(
        "opponentHpBar"
    );


const opponentHpText =
    document.getElementById(
        "opponentHpText"
    );


const moveButtons =
    document.querySelectorAll(
        "[data-pvp-move]"
    );


function disableMoves(
    disabled
) {

    moveButtons.forEach(
        button => {

            button.disabled =
                disabled;
        }
    );
}


function animateAttack(
    element
) {

    element.classList.remove(
        "attack-animation"
    );


    void element.offsetWidth;


    element.classList.add(
        "attack-animation"
    );
}


function animateDamage(
    element
) {

    element.classList.remove(
        "damage-animation"
    );


    void element.offsetWidth;


    element.classList.add(
        "damage-animation"
    );
}


async function animateTurn(
    resolution,
    myUsername
) {

    if (!resolution) {
        return;
    }


    if (
        resolution.turn <=
        lastAnimatedTurn
    ) {
        return;
    }


    lastAnimatedTurn =
        resolution.turn;


    for (
        const event of
        resolution.events
    ) {

        const iAttacked =
            event.attacker ===
            myUsername;


        if (iAttacked) {

            animateAttack(
                playerCreature
            );


            setTimeout(
                () => {

                    animateDamage(
                        opponentCreature
                    );
                },
                300
            );

        } else {

            animateAttack(
                opponentCreature
            );


            setTimeout(
                () => {

                    animateDamage(
                        playerCreature
                    );
                },
                300
            );
        }


        await new Promise(
            resolve =>
                setTimeout(
                    resolve,
                    700
                )
        );
    }
}


function updateBattleDisplay(
    data
) {

    matchStatus.textContent =
        "Status: " +
        data.status;


    if (
        data.status ===
        "waiting"
    ) {

        battleMessage.textContent =
            "Waiting for another player...";

        disableMoves(
            true
        );

        return;
    }


    if (
        data.status ===
        "disrupted"
    ) {

        matchFinished = true;

        battleMessage.textContent =
            "Battle disrupted. No win or loss was recorded.";

        disableMoves(
            true
        );

        return;
    }


    if (
        data.status ===
        "finished"
    ) {

        matchFinished = true;

        disableMoves(
            true
        );


        if (
            data.winnerId ===
            data.myAccountId
        ) {

            battleMessage.textContent =
                "You won the PvP battle! +50 coins!";

        } else {

            battleMessage.textContent =
                "You lost the PvP battle.";
        }
    }


    if (
        !data.player ||
        !data.opponent
    ) {
        return;
    }


    const myCreature =
        creatures[
            data.player.creature
        ];


    const enemyCreatureData =
        creatures[
            data.opponent.creature
        ];


    playerName.textContent =
        data.player.username;


    playerType.textContent =
        "Type: " +
        myCreature.type;


    playerCreature.textContent =
        myCreature.icon;


    opponentName.textContent =
        data.opponent.username;


    opponentType.textContent =
        "Type: " +
        enemyCreatureData.type;


    opponentCreature.textContent =
        enemyCreatureData.icon;


    const playerPercent =
        Math.max(
            0,
            data.player.hp /
            data.player.maxHp *
            100
        );


    const opponentPercent =
        Math.max(
            0,
            data.opponent.hp /
            data.opponent.maxHp *
            100
        );


    playerHpBar.style.width =
        playerPercent + "%";


    opponentHpBar.style.width =
        opponentPercent + "%";


    playerHpText.textContent =
        data.player.hp +
        " / " +
        data.player.maxHp +
        " HP";


    opponentHpText.textContent =
        data.opponent.hp +
        " / " +
        data.opponent.maxHp +
        " HP";


    myCreature.moves.forEach(
        (move, index) => {

            moveButtons[
                index
            ].textContent =
                move;
        }
    );


    if (
        data.status ===
        "active"
    ) {

        if (
            data.player.actionSubmitted
        ) {

            battleMessage.textContent =
                "Move selected. Waiting for opponent...";

            disableMoves(
                true
            );

        } else {

            battleMessage.textContent =
                "Choose your move.";

            disableMoves(
                false
            );
        }
    }


    if (
        data.lastResolution
    ) {

        animateTurn(
            data.lastResolution,
            data.player.username
        );
    }


    currentTurn =
        data.turn;
}


async function pollMatch() {

    if (!matchId) {
        return;
    }


    try {

        const response =
            await fetch(
                "/api/pvp/match/" +
                matchId
            );


        const data =
            await response.json();


        if (!response.ok) {

            battleMessage.textContent =
                data.message;

            return;
        }


        updateBattleDisplay(
            data
        );


    } catch (error) {

        /*
            Do NOT log the player out.

            A temporary network failure
            should leave their account
            usable when connection returns.
        */

        battleMessage.textContent =
            "Connection interrupted. Attempting to reconnect...";
    }
}


async function sendHeartbeat() {

    if (
        !matchId ||
        matchFinished
    ) {
        return;
    }


    try {

        await fetch(
            "/api/pvp/heartbeat/" +
            matchId,
            {
                method:
                    "POST"
            }
        );

    } catch (error) {

        /*
            Intentionally do nothing.

            The opponent's server-side
            heartbeat check will mark
            the battle disrupted.
        */
    }
}


async function joinMatch() {

    try {

        const response =
            await fetch(
                "/api/pvp/join",
                {
                    method:
                        "POST"
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            alert(
                data.message
            );

            window.location.href =
                "menu.html";

            return;
        }


        matchId =
            data.matchId;


        battleMessage.textContent =
            data.status ===
            "waiting"
                ? "Waiting for another player..."
                : "Opponent found!";


        pollMatch();


    } catch (error) {

        alert(
            "Unable to connect to PvP matchmaking."
        );

        window.location.href =
            "menu.html";
    }
}


moveButtons.forEach(
    button => {

        button.addEventListener(
            "click",
            async () => {

                if (
                    !matchId ||
                    matchFinished
                ) {
                    return;
                }


                disableMoves(
                    true
                );


                const moveIndex =
                    Number(
                        button.dataset
                            .pvpMove
                    );


                try {

                    const response =
                        await fetch(
                            "/api/pvp/action/" +
                            matchId,
                            {

                                method:
                                    "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body:
                                    JSON.stringify({
                                        moveIndex:
                                            moveIndex
                                    })
                            }
                        );


                    const data =
                        await response.json();


                    if (!response.ok) {

                        alert(
                            data.message
                        );

                        disableMoves(
                            false
                        );

                        return;
                    }


                    battleMessage.textContent =
                        "Move selected. Waiting for opponent...";


                } catch (error) {

                    battleMessage.textContent =
                        "Connection problem. Move may not have been submitted.";
                }
            }
        );
    }
);


async function forfeitMatch() {

    if (!matchId) {
        return true;
    }


    try {

        const response =
            await fetch(
                "/api/pvp/forfeit/" +
                matchId,
                {
                    method:
                        "POST"
                }
            );


        return response.ok;


    } catch (error) {

        return false;
    }
}


document
    .getElementById(
        "forfeitButton"
    )
    .addEventListener(
        "click",
        async () => {

            if (
                matchFinished
            ) {

                window.location.href =
                    "menu.html";

                return;
            }


            const confirmed =
                confirm(
                    "Forfeit this PvP battle?"
                );


            if (!confirmed) {
                return;
            }


            const success =
                await forfeitMatch();


            if (!success) {

                alert(
                    "Forfeit could not be saved."
                );

                return;
            }


            window.location.href =
                "menu.html";
        }
    );


document
    .getElementById(
        "menuButton"
    )
    .addEventListener(
        "click",
        async () => {

            if (
                !matchFinished &&
                matchId
            ) {

                const confirmed =
                    confirm(
                        "Leaving an active PvP battle counts as a forfeit. Continue?"
                    );


                if (!confirmed) {
                    return;
                }


                const success =
                    await forfeitMatch();


                if (!success) {

                    alert(
                        "Your forfeit could not be saved. You will remain in the battle."
                    );

                    return;
                }
            }


            window.location.href =
                "menu.html";
        }
    );


document
    .getElementById(
        "logoutButton"
    )
    .addEventListener(
        "click",
        async () => {

            if (
                !matchFinished &&
                matchId
            ) {

                const confirmed =
                    confirm(
                        "Logging out during PvP counts as a forfeit. Continue?"
                    );


                if (!confirmed) {
                    return;
                }


                const success =
                    await forfeitMatch();


                if (!success) {

                    alert(
                        "Your battle result could not be saved. Logout cancelled."
                    );

                    return;
                }
            }


            try {

                const response =
                    await fetch(
                        "/api/logout",
                        {
                            method:
                                "POST"
                        }
                    );


                if (!response.ok) {

                    alert(
                        "Account could not be saved. Logout cancelled."
                    );

                    return;
                }


                window.location.href =
                    "index.html";


            } catch (error) {

                alert(
                    "Account could not be saved. Logout cancelled."
                );
            }
        }
    );


joinMatch();


setInterval(
    pollMatch,
    1000
);


setInterval(
    sendHeartbeat,
    2000
);
