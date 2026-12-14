const creatures = {

    Emberfox: {

        type: "Fire",

        icon: "🔥",

        maxHp: 100,

        speed: 80,

        moves: [

            {
                name: "Flame Burst",
                type: "Fire",
                power: 25
            },

            {
                name: "Fire Claw",
                type: "Fire",
                power: 20
            },

            {
                name: "Quick Strike",
                type: "Normal",
                power: 15
            },

            {
                name: "Heat Wave",
                type: "Fire",
                power: 30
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
                power: 25
            },

            {
                name: "Aqua Tail",
                type: "Water",
                power: 20
            },

            {
                name: "Quick Strike",
                type: "Normal",
                power: 15
            },

            {
                name: "Tidal Wave",
                type: "Water",
                power: 30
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
                power: 25
            },

            {
                name: "Vine Whip",
                type: "Grass",
                power: 20
            },

            {
                name: "Quick Strike",
                type: "Normal",
                power: 15
            },

            {
                name: "Nature Burst",
                type: "Grass",
                power: 30
            }

        ]
    }

};


let player;
let enemy;

let playerHp;
let enemyHp;

let potionCount = 0;
let speedBoostCount = 0;

let playerSpeedBoosted = false;

let battleFinished = false;
let turnRunning = false;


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


function wait(milliseconds) {

    return new Promise(
        resolve =>
            setTimeout(
                resolve,
                milliseconds
            )
    );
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


function updateHp() {

    const playerPercent =
        Math.max(
            0,
            playerHp / player.maxHp * 100
        );


    const enemyPercent =
        Math.max(
            0,
            enemyHp / enemy.maxHp * 100
        );


    playerHpBar.style.width =
        playerPercent + "%";

    enemyHpBar.style.width =
        enemyPercent + "%";


    playerHpText.textContent =
        Math.max(
            0,
            playerHp
        ) +
        " / " +
        player.maxHp +
        " HP";


    enemyHpText.textContent =
        Math.max(
            0,
            enemyHp
        ) +
        " / " +
        enemy.maxHp +
        " HP";
}


function updateInventory() {

    inventoryText.textContent =
        "Potions: " +
        potionCount +
        " | Speed Boosts: " +
        speedBoostCount;
}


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

    element.classList.add(
        "faint-animation"
    );
}


async function performAttack(
    attacker,
    defender,
    move,
    attackerElement,
    defenderElement,
    attackerNameText
) {

    battleMessage.textContent =
        attackerNameText +
        " used " +
        move.name +
        "!";


    attackAnimation(
        attackerElement
    );


    await wait(500);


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


    if (
        defender === enemy
    ) {

        enemyHp -= damage;

    } else {

        playerHp -= damage;
    }


    damageAnimation(
        defenderElement
    );


    updateHp();


    if (multiplier === 2) {

        battleMessage.textContent +=
            " Super effective!";

    } else if (
        multiplier === 0.5
    ) {

        battleMessage.textContent +=
            " Not very effective.";
    }


    await wait(900);
}


async function finishBattle(
    result
) {

    if (battleFinished) {
        return;
    }


    battleFinished = true;


    if (result === "win") {

        faintAnimation(
            enemyCreature
        );

        battleMessage.textContent =
            "You won the battle!";


    } else {

        faintAnimation(
            playerCreature
        );

        battleMessage.textContent =
            "You lost the battle.";
    }


    document
        .querySelectorAll(
            ".move-grid button, .battle-tools button"
        )
        .forEach(
            button =>
                button.disabled = true
        );


    try {

        const response =
            await fetch(
                "/api/battle/result",
                {

                    method: "POST",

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


        if (
            response.ok &&
            result === "win"
        ) {

            battleMessage.textContent =
                "You won! +" +
                data.reward +
                " coins!";
        }


    } catch (error) {

        alert(
            "Battle result could not be saved."
        );
    }
}


async function playerTurn(
    moveIndex
) {

    if (
        battleFinished ||
        turnRunning
    ) {
        return;
    }


    turnRunning = true;


    const playerMove =
        player.moves[
            moveIndex
        ];


    const enemyMove =
        enemy.moves[
            Math.floor(
                Math.random() *
                enemy.moves.length
            )
        ];


    const playerCurrentSpeed =
        player.speed +
        (
            playerSpeedBoosted
                ? 30
                : 0
        );


    playerSpeedBoosted =
        false;


    if (
        playerCurrentSpeed >=
        enemy.speed
    ) {

        await performAttack(

            player,
            enemy,
            playerMove,
            playerCreature,
            enemyCreature,
            playerName.textContent

        );


        if (enemyHp <= 0) {

            await finishBattle(
                "win"
            );

            turnRunning = false;

            return;
        }


        await performAttack(

            enemy,
            player,
            enemyMove,
            enemyCreature,
            playerCreature,
            enemyName.textContent

        );


        if (playerHp <= 0) {

            await finishBattle(
                "loss"
            );
        }


    } else {


        await performAttack(

            enemy,
            player,
            enemyMove,
            enemyCreature,
            playerCreature,
            enemyName.textContent

        );


        if (playerHp <= 0) {

            await finishBattle(
                "loss"
            );

            turnRunning = false;

            return;
        }


        await performAttack(

            player,
            enemy,
            playerMove,
            playerCreature,
            enemyCreature,
            playerName.textContent

        );


        if (enemyHp <= 0) {

            await finishBattle(
                "win"
            );
        }
    }


    turnRunning = false;
}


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


    const playerCreatureName =
        data.starter;


    const creatureNames =
        Object.keys(
            creatures
        );


    let enemyCreatureName =
        creatureNames[
            Math.floor(
                Math.random() *
                creatureNames.length
            )
        ];


    player = {
        ...creatures[
            playerCreatureName
        ]
    };


    enemy = {
        ...creatures[
            enemyCreatureName
        ]
    };


    playerHp =
        player.maxHp;

    enemyHp =
        enemy.maxHp;


    potionCount =
        data.inventory.potion || 0;

    speedBoostCount =
        data.inventory.speedBoost || 0;


    playerName.textContent =
        playerCreatureName;

    playerType.textContent =
        "Type: " +
        player.type;

    playerCreature.textContent =
        player.icon;


    enemyName.textContent =
        enemyCreatureName;

    enemyType.textContent =
        "Type: " +
        enemy.type;

    enemyCreature.textContent =
        enemy.icon;


    const moveButtons =
        document.querySelectorAll(
            "[data-move]"
        );


    player.moves.forEach(
        (move, index) => {

            moveButtons[
                index
            ].textContent =
                move.name +
                " (" +
                move.power +
                ")";
        }
    );


    updateHp();
    updateInventory();


    if (
        data.equippedTheme ===
        "darkTheme"
    ) {

        document.body.classList.add(
            "dark-theme"
        );
    }
}


document
    .querySelectorAll(
        "[data-move]"
    )
    .forEach(
        button => {

            button.addEventListener(
                "click",
                () => {

                    playerTurn(
                        Number(
                            button.dataset.move
                        )
                    );
                }
            );
        }
    );


document
    .getElementById(
        "potionButton"
    )
    .addEventListener(
        "click",
        async () => {

            if (
                battleFinished ||
                turnRunning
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


            if (
                playerHp >=
                player.maxHp
            ) {

                alert(
                    "Your creature already has full HP."
                );

                return;
            }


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

                return;
            }


            potionCount =
                data.remaining;


            playerHp =
                Math.min(
                    player.maxHp,
                    playerHp + 30
                );


            updateHp();
            updateInventory();


            battleMessage.textContent =
                "Potion restored 30 HP!";
        }
    );


document
    .getElementById(
        "speedBoostButton"
    )
    .addEventListener(
        "click",
        async () => {

            if (
                battleFinished ||
                turnRunning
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

                return;
            }


            speedBoostCount =
                data.remaining;


            playerSpeedBoosted =
                true;


            updateInventory();


            battleMessage.textContent =
                "Speed increased for your next turn!";
        }
    );


document
    .getElementById(
        "forfeitButton"
    )
    .addEventListener(
        "click",
        async () => {

            if (battleFinished) {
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
                        "Leave this battle?"
                    );


                if (!leave) {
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
        }
    );


loadBattle();
