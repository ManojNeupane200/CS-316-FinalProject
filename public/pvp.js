let matchId =
    null;

let latestMatch =
    null;

let matchFinished =
    false;

let lastAnimatedTime =
    0;



// ELEMENTS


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


const playerTeamDisplay =
    document.getElementById(
        "playerTeamDisplay"
    );

const opponentTeamDisplay =
    document.getElementById(
        "opponentTeamDisplay"
    );

const switchButtons =
    document.getElementById(
        "pvpSwitchButtons"
    );

const inventoryText =
    document.getElementById(
        "pvpInventoryText"
    );


const moveButtons =
    document.querySelectorAll(
        "[data-pvp-move]"
    );


const potionButton =
    document.getElementById(
        "pvpPotionButton"
    );

const speedBoostButton =
    document.getElementById(
        "pvpSpeedBoostButton"
    );



// BASIC HELPERS


function wait(milliseconds) {

    return new Promise(
        resolve =>
            setTimeout(
                resolve,
                milliseconds
            )
    );
}


function getActiveMonster(player) {

    if (
        !player ||
        !Array.isArray(
            player.team
        )
    ) {

        return null;
    }


    return player.team[
        player.activeIndex
    ];
}


function disableAllActions(
    disabled
) {

    moveButtons.forEach(
        button => {

            button.disabled =
                disabled;
        }
    );


    potionButton.disabled =
        disabled;

    speedBoostButton.disabled =
        disabled;


    switchButtons
        .querySelectorAll(
            "button"
        )
        .forEach(
            button => {

                button.disabled =
                    disabled;
            }
        );
}



// ANIMATIONS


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


function animateFaint(
    element
) {

    element.classList.remove(
        "faint-animation"
    );


    void element.offsetWidth;


    element.classList.add(
        "faint-animation"
    );
}


function resetAnimation(
    element
) {

    element.classList.remove(
        "attack-animation"
    );

    element.classList.remove(
        "damage-animation"
    );

    element.classList.remove(
        "faint-animation"
    );
}



// TEAM DISPLAY


function renderTeam(
    container,
    player,
    hideOpponentHp
) {

    container.innerHTML =
        "";


    if (
        !player ||
        !Array.isArray(
            player.team
        )
    ) {

        return;
    }


    player.team.forEach(
        (monster, index) => {

            const item =
                document.createElement(
                    "div"
                );


            item.className =
                "team-monster";


            if (
                index ===
                player.activeIndex
            ) {

                item.classList.add(
                    "active-monster"
                );
            }


            if (
                monster.hp <= 0
            ) {

                item.classList.add(
                    "fainted-monster"
                );
            }


            let status;


            if (
                monster.hp <= 0
            ) {

                status =
                    "Fainted";

            } else if (
                hideOpponentHp
            ) {

                status =
                    "Ready";

            } else {

                status =
                    monster.hp +
                    "/" +
                    monster.maxHp +
                    " HP";
            }


            item.innerHTML = `

                <span class="team-icon">
                    ${monster.icon}
                </span>

                <strong>
                    ${monster.name}
                </strong>

                <span>
                    ${status}
                </span>
            `;


            container.appendChild(
                item
            );
        }
    );
}



// SWITCH BUTTONS


function renderSwitchButtons(
    player
) {

    switchButtons.innerHTML =
        "";


    if (!player) {
        return;
    }


    player.team.forEach(
        (monster, index) => {

            const button =
                document.createElement(
                    "button"
                );


            button.textContent =
                monster.icon +
                " " +
                monster.name +
                " (" +
                Math.max(
                    0,
                    monster.hp
                ) +
                " HP)";


            button.disabled =
                matchFinished ||
                monster.hp <= 0 ||
                index ===
                    player.activeIndex ||
                (
                    Boolean(
                        player.action
                    ) &&
                    !player.needsSwitch
                );


            button.addEventListener(
                "click",
                () => {

                    submitSwitch(
                        index
                    );
                }
            );


            switchButtons.appendChild(
                button
            );
        }
    );
}



// MOVE DISPLAY


function updateMoves(player) {

    const monster =
        getActiveMonster(
            player
        );


    if (!monster) {

        moveButtons.forEach(
            button => {

                button.disabled =
                    true;
            }
        );

        return;
    }


    monster.moves.forEach(
        (move, index) => {

            const button =
                moveButtons[index];


            button.textContent =
                move.name +
                " | " +
                move.power +
                " Power | PP " +
                move.pp +
                "/" +
                move.maxPP;


            button.disabled =
                matchFinished ||
                player.needsSwitch ||
                Boolean(
                    player.action
                ) ||
                move.pp <= 0;
        }
    );
}



// INVENTORY DISPLAY


function updateInventory(player) {

    if (!player) {
        return;
    }


    const potionCount =
        player.inventory?.potion || 0;

    const speedCount =
        player.inventory?.speedBoost || 0;


    inventoryText.textContent =
        "Potions: " +
        potionCount +
        " | Speed Boosts: " +
        speedCount;


    potionButton.disabled =
        matchFinished ||
        player.needsSwitch ||
        Boolean(
            player.action
        ) ||
        potionCount <= 0;


    speedBoostButton.disabled =
        matchFinished ||
        player.needsSwitch ||
        Boolean(
            player.action
        ) ||
        speedCount <= 0;
}



// ANIMATE SERVER TURN RESULT


async function animateResolution(
    resolution,
    myUsername
) {

    if (!resolution) {
        return;
    }


    if (
        !resolution.timestamp ||
        resolution.timestamp <=
            lastAnimatedTime
    ) {

        return;
    }


    lastAnimatedTime =
        resolution.timestamp;


    for (
        const event of
        resolution.events
    ) {

        if (!event) {
            continue;
        }


        if (
            event.type ===
            "move"
        ) {

            const iAttacked =
                event.attacker ===
                myUsername;


            const attackerElement =
                iAttacked
                    ? playerCreature
                    : opponentCreature;


            const defenderElement =
                iAttacked
                    ? opponentCreature
                    : playerCreature;


            battleMessage.textContent =
                event.attacker +
                " used " +
                event.move +
                "!";


            animateAttack(
                attackerElement
            );


            await wait(
                300
            );


            animateDamage(
                defenderElement
            );


            if (
                event.multiplier === 2
            ) {

                battleMessage.textContent +=
                    " Super effective!";

            } else if (
                event.multiplier === 0.5
            ) {

                battleMessage.textContent +=
                    " Not very effective.";
            }


            await wait(
                650
            );


        } else if (
            event.type ===
            "switch"
        ) {

            battleMessage.textContent =
                event.player +
                " switched to " +
                event.to +
                "!";


            resetAnimation(
                playerCreature
            );

            resetAnimation(
                opponentCreature
            );


            await wait(
                500
            );


        } else if (
            event.type ===
            "item"
        ) {

            battleMessage.textContent =
                event.player +
                " used " +
                event.item +
                "!";


            await wait(
                500
            );
        }
    }
}



// UPDATE COMPLETE BATTLE SCREEN


function updateBattleDisplay(data) {

    latestMatch =
        data;


    matchStatus.textContent =
        "Status: " +
        data.status;


    // WAITING

    if (
        data.status ===
        "waiting"
    ) {

        battleMessage.textContent =
            "Waiting for another player...";


        disableAllActions(
            true
        );


        return;
    }


    // DISRUPTED

    if (
        data.status ===
        "disrupted"
    ) {

        matchFinished =
            true;


        battleMessage.textContent =
            "Battle disrupted. No win or loss was recorded.";


        disableAllActions(
            true
        );


        return;
    }


    // CANCELLED

    if (
        data.status ===
        "cancelled"
    ) {

        matchFinished =
            true;


        battleMessage.textContent =
            "Match cancelled.";


        disableAllActions(
            true
        );


        return;
    }


    if (
        !data.player ||
        !data.opponent
    ) {

        disableAllActions(
            true
        );

        return;
    }


    const player =
        data.player;

    const opponent =
        data.opponent;


    const myMonster =
        getActiveMonster(
            player
        );


    const enemyMonster =
        getActiveMonster(
            opponent
        );


    // PLAYER DISPLAY

    if (myMonster) {

        playerName.textContent =
            player.username +
            " - " +
            myMonster.name;


        playerType.textContent =
            "Type: " +
            myMonster.type;


        playerCreature.textContent =
            myMonster.icon;


        playerHpText.textContent =
            myMonster.hp +
            " / " +
            myMonster.maxHp +
            " HP";


        playerHpBar.style.width =
            Math.max(
                0,
                myMonster.hp /
                    myMonster.maxHp *
                    100
            ) +
            "%";
    }


    // OPPONENT DISPLAY

    if (enemyMonster) {

        opponentName.textContent =
            opponent.username +
            " - " +
            enemyMonster.name;


        opponentType.textContent =
            "Type: " +
            enemyMonster.type;


        opponentCreature.textContent =
            enemyMonster.icon;


        opponentHpText.textContent =
            enemyMonster.hp +
            " / " +
            enemyMonster.maxHp +
            " HP";


        opponentHpBar.style.width =
            Math.max(
                0,
                enemyMonster.hp /
                    enemyMonster.maxHp *
                    100
            ) +
            "%";
    }


    renderTeam(
        playerTeamDisplay,
        player,
        false
    );


    renderTeam(
        opponentTeamDisplay,
        opponent,
        true
    );


    updateMoves(
        player
    );


    renderSwitchButtons(
        player
    );


    updateInventory(
        player
    );


    // FINISHED

    if (
        data.status ===
        "finished"
    ) {

        matchFinished =
            true;


        disableAllActions(
            true
        );


        if (
            data.winnerId ===
            data.myAccountId
        ) {

            battleMessage.textContent =
                "Victory! You defeated all 3 opponent monsters and earned +50 coins!";

        } else {

            battleMessage.textContent =
                "All 3 of your monsters fainted. You lost the PvP battle.";
        }


        return;
    }


    // ACTIVE

    if (
        data.status ===
        "active"
    ) {

        if (
            player.needsSwitch
        ) {

            battleMessage.textContent =
                "Your monster fainted. Choose another monster!";


            moveButtons.forEach(
                button => {

                    button.disabled =
                        true;
                }
            );


            potionButton.disabled =
                true;

            speedBoostButton.disabled =
                true;


        } else if (
            opponent.needsSwitch
        ) {

            battleMessage.textContent =
                "Waiting for your opponent to choose another monster...";


        } else if (
            player.action
        ) {

            battleMessage.textContent =
                "Action selected. Waiting for opponent...";


        } else {

            battleMessage.textContent =
                "Choose a move, switch monster, or use an item.";
        }
    }


    animateResolution(
        data.lastResolution,
        player.username
    );
}



// POLL MATCH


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
                data.message ||
                "Unable to load battle.";

            return;
        }


        updateBattleDisplay(
            data
        );


    } catch (error) {

        battleMessage.textContent =
            "Connection interrupted. Attempting to reconnect...";
    }
}



// HEARTBEAT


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
            Do nothing here.

            If the connection is actually
            lost, the server will eventually
            mark the battle as disrupted.
        */
    }
}



// JOIN MATCH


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


        if (
            data.status ===
            "waiting"
        ) {

            battleMessage.textContent =
                "Waiting for another player...";

        } else {

            battleMessage.textContent =
                "Opponent found!";
        }


        await pollMatch();


    } catch (error) {

        alert(
            "Unable to connect to PvP matchmaking."
        );


        window.location.href =
            "menu.html";
    }
}



// SUBMIT ACTION


async function submitAction(action) {

    if (
        !matchId ||
        matchFinished
    ) {

        return;
    }


    try {

        disableAllActions(
            true
        );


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
                        JSON.stringify(
                            action
                        )
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            alert(
                data.message
            );


            await pollMatch();


            return;
        }


        if (
            action.type ===
                "switch" &&
            latestMatch?.player
                ?.needsSwitch
        ) {

            battleMessage.textContent =
                "Replacement selected.";

        } else {

            battleMessage.textContent =
                "Action selected. Waiting for opponent...";
        }


        await pollMatch();


    } catch (error) {

        battleMessage.textContent =
            "Connection problem. Your action may not have been submitted.";
    }
}



// MOVE BUTTONS


moveButtons.forEach(
    button => {

        button.addEventListener(
            "click",
            () => {

                submitAction({

                    type:
                        "move",

                    moveIndex:
                        Number(
                            button.dataset
                                .pvpMove
                        )
                });
            }
        );
    }
);



// SWITCH


function submitSwitch(teamIndex) {

    submitAction({

        type:
            "switch",

        teamIndex:
            teamIndex
    });
}



// POTION


potionButton.addEventListener(
    "click",
    () => {

        if (
            !latestMatch?.player
        ) {

            return;
        }


        const monster =
            getActiveMonster(
                latestMatch.player
            );


        if (!monster) {
            return;
        }


        if (
            monster.hp >=
            monster.maxHp
        ) {

            alert(
                "Your monster already has full HP."
            );

            return;
        }


        submitAction({

            type:
                "item",

            item:
                "potion"
        });
    }
);



// SPEED BOOST


speedBoostButton.addEventListener(
    "click",
    () => {

        submitAction({

            type:
                "item",

            item:
                "speedBoost"
        });
    }
);



// FORFEIT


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
                    "Forfeit this PvP battle? This counts as a loss."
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



// MAIN MENU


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
                        "The battle result could not be saved. You will remain in the battle."
                    );

                    return;
                }
            }


            window.location.href =
                "menu.html";
        }
    );



// LOGOUT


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
                        "The battle result could not be saved. Logout cancelled."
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



// START PVP


joinMatch();


setInterval(
    pollMatch,
    1000
);


setInterval(
    sendHeartbeat,
    2000
);
