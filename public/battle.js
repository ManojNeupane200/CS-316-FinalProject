const creatureTemplates = {

    Emberfox: {

        type: "Fire",

        icon: "🔥",

        maxHp: 100,

        speed: 80,

        moves: [

            {
                name: "Flame Burst",
                type: "Fire",
                power: 25,
                maxPP: 5
            },

            {
                name: "Fire Claw",
                type: "Fire",
                power: 20,
                maxPP: 8
            },

            {
                name: "Quick Strike",
                type: "Normal",
                power: 15,
                maxPP: 10
            },

            {
                name: "Heat Wave",
                type: "Fire",
                power: 30,
                maxPP: 4
            }

        ]
    },


    Aquafin: {

        type: "Water",

        icon: "💧",

        maxHp: 110,

        speed: 65,

        moves: [

            {
                name: "Water Blast",
                type: "Water",
                power: 25,
                maxPP: 5
            },

            {
                name: "Aqua Tail",
                type: "Water",
                power: 20,
                maxPP: 8
            },

            {
                name: "Quick Strike",
                type: "Normal",
                power: 15,
                maxPP: 10
            },

            {
                name: "Tidal Wave",
                type: "Water",
                power: 30,
                maxPP: 4
            }

        ]
    },


    Mossling: {

        type: "Grass",

        icon: "🌿",

        maxHp: 120,

        speed: 55,

        moves: [

            {
                name: "Leaf Slash",
                type: "Grass",
                power: 25,
                maxPP: 5
            },

            {
                name: "Vine Whip",
                type: "Grass",
                power: 20,
                maxPP: 8
            },

            {
                name: "Quick Strike",
                type: "Normal",
                power: 15,
                maxPP: 10
            },

            {
                name: "Nature Burst",
                type: "Grass",
                power: 30,
                maxPP: 4
            }

        ]
    }

};



// STATE


let playerTeam = [];

let enemyTeam = [];

let playerActiveIndex = 0;

let enemyActiveIndex = 0;

let potionCount = 0;

let speedBoostCount = 0;

let playerSpeedBoosted = false;

let battleFinished = false;

let turnRunning = false;

let forcedSwitch = false;



// ELEMENTS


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


const enemyName =
    document.getElementById(
        "enemyName"
    );

const enemyType =
    document.getElementById(
        "enemyType"
    );

const enemyCreature =
    document.getElementById(
        "enemyCreature"
    );

const enemyHpBar =
    document.getElementById(
        "enemyHpBar"
    );

const enemyHpText =
    document.getElementById(
        "enemyHpText"
    );


const battleMessage =
    document.getElementById(
        "battleMessage"
    );

const inventoryText =
    document.getElementById(
        "inventoryText"
    );

const playerTeamDisplay =
    document.getElementById(
        "playerTeamDisplay"
    );

const enemyTeamDisplay =
    document.getElementById(
        "enemyTeamDisplay"
    );

const switchButtons =
    document.getElementById(
        "switchButtons"
    );

const moveButtons =
    document.querySelectorAll(
        "[data-move]"
    );



// HELPERS


function wait(milliseconds) {

    return new Promise(
        resolve =>
            setTimeout(
                resolve,
                milliseconds
            )
    );
}


function createMonster(name) {

    const template =
        creatureTemplates[
            name
        ];


    return {

        name:
            name,

        type:
            template.type,

        icon:
            template.icon,

        maxHp:
            template.maxHp,

        hp:
            template.maxHp,

        speed:
            template.speed,

        fainted:
            false,

        moves:
            template.moves.map(
                move => ({

                    name:
                        move.name,

                    type:
                        move.type,

                    power:
                        move.power,

                    maxPP:
                        move.maxPP,

                    pp:
                        move.maxPP
                })
            )
    };
}


function typeMultiplier(
    moveType,
    defenderType
) {

    if (
        moveType === "Fire" &&
        defenderType === "Grass"
    ) {
        return 2;
    }


    if (
        moveType === "Grass" &&
        defenderType === "Water"
    ) {
        return 2;
    }


    if (
        moveType === "Water" &&
        defenderType === "Fire"
    ) {
        return 2;
    }


    if (
        moveType === "Grass" &&
        defenderType === "Fire"
    ) {
        return 0.5;
    }


    if (
        moveType === "Water" &&
        defenderType === "Grass"
    ) {
        return 0.5;
    }


    if (
        moveType === "Fire" &&
        defenderType === "Water"
    ) {
        return 0.5;
    }


    return 1;
}


function getPlayerMonster() {

    return playerTeam[
        playerActiveIndex
    ];
}


function getEnemyMonster() {

    return enemyTeam[
        enemyActiveIndex
    ];
}


function teamHasLivingMonster(
    team
) {

    return team.some(
        monster =>
            monster.hp > 0
    );
}


function getNextLivingMonster(
    team,
    currentIndex
) {

    return team.findIndex(
        (monster, index) =>
            index !==
                currentIndex &&
            monster.hp > 0
    );
}



// DISPLAY


function updateBattleDisplay() {

    const player =
        getPlayerMonster();

    const enemy =
        getEnemyMonster();


    playerName.textContent =
        player.name;

    playerType.textContent =
        "Type: " +
        player.type;

    playerCreature.textContent =
        player.icon;


    enemyName.textContent =
        enemy.name;

    enemyType.textContent =
        "Type: " +
        enemy.type;

    enemyCreature.textContent =
        enemy.icon;


    const playerPercent =
        Math.max(
            0,
            player.hp /
                player.maxHp *
                100
        );


    const enemyPercent =
        Math.max(
            0,
            enemy.hp /
                enemy.maxHp *
                100
        );


    playerHpBar.style.width =
        playerPercent + "%";


    enemyHpBar.style.width =
        enemyPercent + "%";


    playerHpText.textContent =
        Math.max(
            0,
            player.hp
        ) +
        " / " +
        player.maxHp +
        " HP";


    enemyHpText.textContent =
        Math.max(
            0,
            enemy.hp
        ) +
        " / " +
        enemy.maxHp +
        " HP";


    player.moves.forEach(
        (move, index) => {

            const button =
                moveButtons[
                    index
                ];


            button.textContent =
                move.name +
                " | " +
                move.power +
                " Power | PP " +
                move.pp +
                "/" +
                move.maxPP;


            button.disabled =
                battleFinished ||
                turnRunning ||
                forcedSwitch ||
                move.pp <= 0;
        }
    );


    updateTeamDisplay();

    updateSwitchButtons();

    updateInventory();
}


function updateTeamDisplay() {

    playerTeamDisplay.innerHTML =
        "";


    playerTeam.forEach(
        (monster, index) => {

            const item =
                document.createElement(
                    "div"
                );


            item.className =
                "team-monster";


            if (
                index ===
                playerActiveIndex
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


            item.innerHTML = `

                <span class="team-icon">
                    ${monster.icon}
                </span>

                <strong>
                    ${monster.name}
                </strong>

                <span>
                    ${Math.max(0, monster.hp)}/${monster.maxHp} HP
                </span>
            `;


            playerTeamDisplay.appendChild(
                item
            );
        }
    );


    enemyTeamDisplay.innerHTML =
        "";


    enemyTeam.forEach(
        (monster, index) => {

            const item =
                document.createElement(
                    "div"
                );


            item.className =
                "team-monster";


            if (
                index ===
                enemyActiveIndex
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


            item.innerHTML = `

                <span class="team-icon">
                    ${monster.icon}
                </span>

                <strong>
                    ${monster.name}
                </strong>

                <span>
                    ${
                        monster.hp <= 0
                            ? "Fainted"
                            : "Ready"
                    }
                </span>
            `;


            enemyTeamDisplay.appendChild(
                item
            );
        }
    );
}


function updateSwitchButtons() {

    switchButtons.innerHTML =
        "";


    playerTeam.forEach(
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
                index ===
                    playerActiveIndex ||
                monster.hp <= 0 ||
                turnRunning ||
                battleFinished;


            button.addEventListener(
                "click",
                () => {

                    switchMonster(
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


function updateInventory() {

    inventoryText.textContent =
        "Potions: " +
        potionCount +
        " | Speed Boosts: " +
        speedBoostCount;
}



// ANIMATIONS


function attackAnimation(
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


function damageAnimation(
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


function faintAnimation(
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


function resetCreatureAnimation(
    element
) {

    element.classList.remove(
        "faint-animation"
    );

    element.classList.remove(
        "attack-animation"
    );

    element.classList.remove(
        "damage-animation"
    );
}



// ATTACK


async function performAttack(
    attacker,
    defender,
    move,
    attackerElement,
    defenderElement
) {

    battleMessage.textContent =
        attacker.name +
        " used " +
        move.name +
        "!";


    attackAnimation(
        attackerElement
    );


    await wait(
        500
    );


    const multiplier =
        typeMultiplier(
            move.type,
            defender.type
        );


    const damage =
        Math.round(
            move.power *
            multiplier
        );


    defender.hp =
        Math.max(
            0,
            defender.hp -
                damage
        );


    damageAnimation(
        defenderElement
    );


    updateBattleDisplay();


    if (
        multiplier === 2
    ) {

        battleMessage.textContent +=
            " Super effective!";

    } else if (
        multiplier === 0.5
    ) {

        battleMessage.textContent +=
            " Not very effective.";
    }


    await wait(
        900
    );
}



// ENEMY MOVE


function chooseEnemyMove(
    monster
) {

    const usableMoves =
        monster.moves.filter(
            move =>
                move.pp > 0
        );


    if (
        usableMoves.length === 0
    ) {

        return {

            name:
                "Struggle",

            type:
                "Normal",

            power:
                10,

            pp:
                Infinity,

            maxPP:
                Infinity,

            struggle:
                true
        };
    }


    return usableMoves[
        Math.floor(
            Math.random() *
            usableMoves.length
        )
    ];
}



// FAINT HANDLING


async function handleEnemyFaint() {

    const enemy =
        getEnemyMonster();


    if (
        enemy.hp > 0
    ) {
        return false;
    }


    enemy.fainted =
        true;


    faintAnimation(
        enemyCreature
    );


    battleMessage.textContent =
        enemy.name +
        " fainted!";


    await wait(
        1000
    );


    if (
        !teamHasLivingMonster(
            enemyTeam
        )
    ) {

        await finishBattle(
            "win"
        );

        return true;
    }


    const nextIndex =
        getNextLivingMonster(
            enemyTeam,
            enemyActiveIndex
        );


    enemyActiveIndex =
        nextIndex;


    resetCreatureAnimation(
        enemyCreature
    );


    updateBattleDisplay();


    battleMessage.textContent =
        "Computer sent out " +
        getEnemyMonster().name +
        "!";


    await wait(
        800
    );


    return false;
}


async function handlePlayerFaint() {

    const player =
        getPlayerMonster();


    if (
        player.hp > 0
    ) {
        return false;
    }


    player.fainted =
        true;


    faintAnimation(
        playerCreature
    );


    battleMessage.textContent =
        player.name +
        " fainted!";


    await wait(
        1000
    );


    if (
        !teamHasLivingMonster(
            playerTeam
        )
    ) {

        await finishBattle(
            "loss"
        );

        return true;
    }


    /*
        Player MUST choose replacement.
    */

    forcedSwitch =
        true;


    resetCreatureAnimation(
        playerCreature
    );


    updateBattleDisplay();


    battleMessage.textContent =
        "Choose another monster!";


    return true;
}



// PLAYER MOVE TURN


async function playerMoveTurn(
    moveIndex
) {

    if (
        battleFinished ||
        turnRunning ||
        forcedSwitch
    ) {
        return;
    }


    const player =
        getPlayerMonster();


    const enemy =
        getEnemyMonster();


    const playerMove =
        player.moves[
            moveIndex
        ];


    if (
        playerMove.pp <= 0
    ) {

        alert(
            "That move has no PP left."
        );

        return;
    }


    turnRunning =
        true;


    playerMove.pp -= 1;


    const enemyMove =
        chooseEnemyMove(
            enemy
        );


    if (
        !enemyMove.struggle
    ) {

        enemyMove.pp -= 1;
    }


    const playerSpeed =
        player.speed +
        (
            playerSpeedBoosted
                ? 30
                : 0
        );


    playerSpeedBoosted =
        false;


    updateBattleDisplay();


    if (
        playerSpeed >=
        enemy.speed
    ) {

        await performAttack(
            player,
            enemy,
            playerMove,
            playerCreature,
            enemyCreature
        );


        if (
            await handleEnemyFaint()
        ) {

            turnRunning =
                false;

            return;
        }


        /*
            If enemy switched because of faint,
            it does NOT get a free attack.
        */

        if (
            enemy.hp <= 0
        ) {

            turnRunning =
                false;

            return;
        }


        await performAttack(
            enemy,
            player,
            enemyMove,
            enemyCreature,
            playerCreature
        );


        await handlePlayerFaint();


    } else {


        await performAttack(
            enemy,
            player,
            enemyMove,
            enemyCreature,
            playerCreature
        );


        if (
            await handlePlayerFaint()
        ) {

            turnRunning =
                false;

            return;
        }


        await performAttack(
            player,
            enemy,
            playerMove,
            playerCreature,
            enemyCreature
        );


        await handleEnemyFaint();
    }


    turnRunning =
        false;


    updateBattleDisplay();
}



// SWITCH


async function switchMonster(
    newIndex
) {

    if (
        battleFinished ||
        turnRunning
    ) {
        return;
    }


    const monster =
        playerTeam[
            newIndex
        ];


    if (
        !monster ||
        monster.hp <= 0 ||
        newIndex ===
            playerActiveIndex
    ) {
        return;
    }


    turnRunning =
        true;


    const wasForced =
        forcedSwitch;


    playerActiveIndex =
        newIndex;


    forcedSwitch =
        false;


    resetCreatureAnimation(
        playerCreature
    );


    updateBattleDisplay();


    battleMessage.textContent =
        "You switched to " +
        monster.name +
        "!";


    await wait(
        700
    );


    /*
        Forced replacement after fainting
        does NOT cost another turn.

        Normal voluntary switching DOES.
    */

    if (
        !wasForced
    ) {

        await enemyFreeTurn();
    }


    turnRunning =
        false;


    updateBattleDisplay();
}



// COMPUTER ATTACK AFTER ITEM/SWITCH


async function enemyFreeTurn() {

    if (
        battleFinished
    ) {
        return;
    }


    const enemy =
        getEnemyMonster();


    const player =
        getPlayerMonster();


    const enemyMove =
        chooseEnemyMove(
            enemy
        );


    if (
        !enemyMove.struggle
    ) {

        enemyMove.pp -= 1;
    }


    await performAttack(
        enemy,
        player,
        enemyMove,
        enemyCreature,
        playerCreature
    );


    await handlePlayerFaint();
}



// ITEMS


async function usePotion() {

    if (
        battleFinished ||
        turnRunning ||
        forcedSwitch
    ) {
        return;
    }


    if (
        potionCount <= 0
    ) {

        alert(
            "You have no potions."
        );

        return;
    }


    const player =
        getPlayerMonster();


    if (
        player.hp >=
        player.maxHp
    ) {

        alert(
            "This monster already has full HP."
        );

        return;
    }


    turnRunning =
        true;


    const response =
        await fetch(
            "/api/battle/use-item",
            {

                method:
                    "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body:
                    JSON.stringify({
                        item:
                            "potion"
                    })
            }
        );


    const data =
        await response.json();


    if (!response.ok) {

        alert(
            data.message
        );

        turnRunning =
            false;

        return;
    }


    potionCount =
        data.remaining;


    player.hp =
        Math.min(
            player.maxHp,
            player.hp + 30
        );


    updateBattleDisplay();


    battleMessage.textContent =
        player.name +
        " recovered 30 HP!";


    await wait(
        700
    );


    /*
        Item counts as entire turn.
        Computer gets its turn.
    */

    await enemyFreeTurn();


    turnRunning =
        false;


    updateBattleDisplay();
}


async function useSpeedBoost() {

    if (
        battleFinished ||
        turnRunning ||
        forcedSwitch
    ) {
        return;
    }


    if (
        speedBoostCount <= 0
    ) {

        alert(
            "You have no Speed Boosts."
        );

        return;
    }


    turnRunning =
        true;


    const response =
        await fetch(
            "/api/battle/use-item",
            {

                method:
                    "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body:
                    JSON.stringify({
                        item:
                            "speedBoost"
                    })
            }
        );


    const data =
        await response.json();


    if (!response.ok) {

        alert(
            data.message
        );

        turnRunning =
            false;

        return;
    }


    speedBoostCount =
        data.remaining;


    playerSpeedBoosted =
        true;


    updateInventory();


    battleMessage.textContent =
        "Speed Boost activated!";


    await wait(
        700
    );


    /*
        Item use counts as the turn.
    */

    await enemyFreeTurn();


    turnRunning =
        false;


    updateBattleDisplay();
}



// FINISH BATTLE


async function finishBattle(
    result
) {

    if (battleFinished) {
        return;
    }


    battleFinished =
        true;


    forcedSwitch =
        false;


    document
        .querySelectorAll(
            ".move-grid button, .battle-tools button, .switch-grid button"
        )
        .forEach(
            button => {

                button.disabled =
                    true;
            }
        );


    if (
        result === "win"
    ) {

        battleMessage.textContent =
            "You defeated all three enemy monsters!";

    } else {

        battleMessage.textContent =
            "All three of your monsters fainted. You lost.";
    }


    try {

        const response =
            await fetch(
                "/api/battle/result",
                {

                    method:
                        "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify({
                            result:
                                result
                        })
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            alert(
                data.message
            );

            return;
        }


        if (
            result === "win"
        ) {

            battleMessage.textContent =
                "Victory! You defeated all 3 monsters and earned +" +
                data.reward +
                " coins!";

        } else {

            battleMessage.textContent =
                "Defeat. Better luck next battle!";
        }


    } catch (error) {

        alert(
            "Battle result could not be saved."
        );
    }
}



// LOAD BATTLE


async function loadBattle() {

    const response =
        await fetch(
            "/api/battle/start"
        );


    if (!response.ok) {

        window.location.href =
            "index.html";

        return;
    }


    const data =
        await response.json();


    playerTeam =
        data.team.map(
            name =>
                createMonster(
                    name
                )
        );


    const creatureNames =
        Object.keys(
            creatureTemplates
        );


    /*
        Computer gets 3 random monsters.
    */

    for (
        let i = 0;
        i < 3;
        i++
    ) {

        const randomName =
            creatureNames[
                Math.floor(
                    Math.random() *
                    creatureNames.length
                )
            ];


        enemyTeam.push(
            createMonster(
                randomName
            )
        );
    }


    potionCount =
        data.inventory.potion ||
        0;


    speedBoostCount =
        data.inventory.speedBoost ||
        0;


    if (
        data.equippedTheme ===
        "darkTheme"
    ) {

        document.body.classList.add(
            "dark-theme"
        );
    }


    updateBattleDisplay();


    battleMessage.textContent =
        "Battle started! Choose a move.";
}



// MOVE BUTTON EVENTS


moveButtons.forEach(
    button => {

        button.addEventListener(
            "click",
            () => {

                playerMoveTurn(
                    Number(
                        button.dataset.move
                    )
                );
            }
        );
    }
);



// ITEM EVENTS


document
    .getElementById(
        "potionButton"
    )
    .addEventListener(
        "click",
        usePotion
    );


document
    .getElementById(
        "speedBoostButton"
    )
    .addEventListener(
        "click",
        useSpeedBoost
    );



// FORFEIT


document
    .getElementById(
        "forfeitButton"
    )
    .addEventListener(
        "click",
        async () => {

            if (
                battleFinished
            ) {
                return;
            }


            const confirmed =
                confirm(
                    "Forfeit this battle?"
                );


            if (!confirmed) {
                return;
            }


            await finishBattle(
                "loss"
            );
        }
    );



// MAIN MENU


document
    .getElementById(
        "menuButton"
    )
    .addEventListener(
        "click",
        () => {

            if (
                !battleFinished
            ) {

                const leave =
                    confirm(
                        "Leave this computer battle?"
                    );


                if (!leave) {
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
                !battleFinished
            ) {

                const leave =
                    confirm(
                        "Logout during this battle?"
                    );


                if (!leave) {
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
                        "Could not save account. Logout cancelled."
                    );

                    return;
                }


                window.location.href =
                    "index.html";


            } catch (error) {

                alert(
                    "Could not save account. Logout cancelled."
                );
            }
        }
    );


loadBattle();
