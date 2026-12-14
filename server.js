const express = require("express");
const session = require("express-session");
const fs = require("fs");
const path = require("path");

const app = express();

const PORT = process.env.PORT || 3000;

const accountsFile =
    path.join(__dirname, "accounts.json");

const accountDataFolder =
    path.join(__dirname, "account-data");

const pvpDataFolder =
    path.join(__dirname, "pvp-data");

const publicFolder =
    path.join(__dirname, "public");



// Middleware


app.use(express.json());

app.use(
    express.urlencoded({
        extended: true
    })
);

app.use(
    session({
        secret:
            "elemental-arena-session-secret",

        resave: false,

        saveUninitialized: false
    })
);



// Make sure storage exists


if (!fs.existsSync(accountsFile)) {

    fs.writeFileSync(
        accountsFile,
        JSON.stringify([], null, 2)
    );
}

if (!fs.existsSync(accountDataFolder)) {

    fs.mkdirSync(
        accountDataFolder
    );
}

if (!fs.existsSync(pvpDataFolder)) {

    fs.mkdirSync(
        pvpDataFolder
    );
}



// Helper functions


function readAccounts() {

    try {

        const data =
            fs.readFileSync(
                accountsFile,
                "utf8"
            );

        return JSON.parse(data);

    } catch (error) {

        console.error(
            "Unable to read accounts:",
            error
        );

        return [];
    }
}


function saveAccounts(accounts) {

    fs.writeFileSync(
        accountsFile,
        JSON.stringify(
            accounts,
            null,
            2
        )
    );
}


function getAccountById(accountId) {

    const accounts =
        readAccounts();

    return accounts.find(
        account =>
            account.accountId ===
            accountId
    );
}


function getAccountData(accountId) {

    const account =
        getAccountById(accountId);

    if (!account) {
        return null;
    }


    const filePath =
        path.join(
            __dirname,
            account.accountFile
        );


    if (!fs.existsSync(filePath)) {
        return null;
    }


    try {

        return JSON.parse(
            fs.readFileSync(
                filePath,
                "utf8"
            )
        );

    } catch (error) {

        console.error(
            "Unable to read account data:",
            error
        );

        return null;
    }
}


function saveAccountData(
    accountId,
    data
) {

    const account =
        getAccountById(accountId);

    if (!account) {
        return false;
    }


    const filePath =
        path.join(
            __dirname,
            account.accountFile
        );


    try {

        fs.writeFileSync(
            filePath,
            JSON.stringify(
                data,
                null,
                2
            )
        );

        return true;

    } catch (error) {

        console.error(
            "Unable to save account data:",
            error
        );

        return false;
    }
}


function requireLogin(
    req,
    res,
    next
) {

    if (!req.session.accountId) {

        return res
            .status(401)
            .json({
                success: false,
                message:
                    "You must log in first."
            });
    }

    next();
}



// CREATE ACCOUNT


app.post(
    "/api/create-account",
    (req, res) => {

        const username =
            req.body.username?.trim();

        const password =
            req.body.password;

        const starter =
            req.body.starter;


        if (
            !username ||
            !password ||
            !starter
        ) {

            return res
                .status(400)
                .json({
                    success: false,
                    message:
                        "Username, password, and starter are required."
                });
        }


        const validStarters = [
            "Emberfox",
            "Aquafin",
            "Mossling"
        ];


        if (
            !validStarters.includes(
                starter
            )
        ) {

            return res
                .status(400)
                .json({
                    success: false,
                    message:
                        "Invalid starter selection."
                });
        }


        const accounts =
            readAccounts();


        const duplicate =
            accounts.find(
                account =>
                    account.username ===
                    username
            );


        if (duplicate) {

            return res
                .status(400)
                .json({
                    success: false,
                    message:
                        "That username already exists."
                });
        }


        let newId = 1;


        if (accounts.length > 0) {

            const ids =
                accounts.map(
                    account =>
                        account.accountId
                );

            newId =
                Math.max(...ids) + 1;
        }


        const accountFile =
            `account-data/${newId}.json`;


        const newAccount = {

            accountId: newId,

            username: username,

            password: password,

            accountFile:
                accountFile
        };


        accounts.push(
            newAccount
        );

        saveAccounts(
            accounts
        );


        const starterType = {

            Emberfox: "Fire",

            Aquafin: "Water",

            Mossling: "Grass"
        };


        const accountData = {

            accountId: newId,

            username: username,

            starter: starter,

            wins: 0,

            losses: 0,

            currency: 0,

            team: [
                starter
            ],

            ownedCreatures: [
                starter
            ],

            inventory: {
                potion: 2,
                speedBoost: 1
            },

            ownedThemes: [
                "default"
            ],

            equippedTheme:
                "default",

            starterType:
                starterType[starter]
        };


        fs.writeFileSync(
            path.join(
                __dirname,
                accountFile
            ),

            JSON.stringify(
                accountData,
                null,
                2
            )
        );


        req.session.accountId =
            newId;

        req.session.username =
            username;


        res.json({

            success: true,

            message:
                "Account created successfully.",

            accountId:
                newId
        });
    }
);



// LOGIN


app.post(
    "/api/login",
    (req, res) => {

        const username =
            req.body.username;

        const password =
            req.body.password;


        const accounts =
            readAccounts();


        const account =
            accounts.find(
                item =>
                    item.username ===
                        username &&
                    item.password ===
                        password
            );


        if (!account) {

            return res
                .status(401)
                .json({
                    success: false,
                    message:
                        "Incorrect username or password."
                });
        }


        req.session.accountId =
            account.accountId;

        req.session.username =
            account.username;


        res.json({

            success: true,

            accountId:
                account.accountId
        });
    }
);



// SESSION CHECK


app.get(
    "/api/session",
    (req, res) => {

        if (!req.session.accountId) {

            return res.json({
                loggedIn: false
            });
        }


        res.json({

            loggedIn: true,

            accountId:
                req.session.accountId,

            username:
                req.session.username
        });
    }
);



// CURRENT ACCOUNT DATA


app.get(
    "/api/me",
    requireLogin,
    (req, res) => {

        const data =
            getAccountData(
                req.session.accountId
            );


        if (!data) {

            return res
                .status(404)
                .json({
                    success: false,
                    message:
                        "Account data could not be loaded."
                });
        }


        res.json(data);
    }
);



// ACCOUNT DETAILS


app.get(
    "/api/account-details",
    requireLogin,
    (req, res) => {

        const data =
            getAccountData(
                req.session.accountId
            );


        if (!data) {

            return res
                .status(404)
                .json({
                    success: false,
                    message:
                        "Account data could not be loaded."
                });
        }


        const accounts =
            readAccounts();


        const ranking =
            accounts
                .map(account => {

                    const accountData =
                        getAccountData(
                            account.accountId
                        );

                    return {

                        accountId:
                            account.accountId,

                        username:
                            account.username,

                        wins:
                            accountData
                                ? accountData.wins
                                : 0
                    };
                })
                .sort(
                    (a, b) =>
                        b.wins - a.wins
                );


        const rankIndex =
            ranking.findIndex(
                account =>
                    account.accountId ===
                    req.session.accountId
            );


        res.json({

            username:
                data.username,

            starter:
                data.starter,

            wins:
                data.wins,

            losses:
                data.losses,

            currency:
                data.currency,

            rank:
                rankIndex + 1
        });
    }
);



// LEADERBOARD


app.get(
    "/api/leaderboard",
    requireLogin,
    (req, res) => {

        const accounts =
            readAccounts();


        const leaderboard =
            accounts
                .map(account => {

                    const data =
                        getAccountData(
                            account.accountId
                        );

                    return {

                        username:
                            account.username,

                        wins:
                            data
                                ? data.wins
                                : 0
                    };
                })
                .sort(
                    (a, b) =>
                        b.wins - a.wins
                );


        res.json(
            leaderboard
        );
    }
);



// INVENTORY


app.get(
    "/api/inventory",
    requireLogin,
    (req, res) => {

        const data =
            getAccountData(
                req.session.accountId
            );


        if (!data) {

            return res
                .status(404)
                .json({
                    success: false,
                    message:
                        "Inventory could not be loaded."
                });
        }


        res.json({

            inventory:
                data.inventory,

            ownedCreatures:
                data.ownedCreatures,

            ownedThemes:
                data.ownedThemes,

            equippedTheme:
                data.equippedTheme
        });
    }
);



// EQUIP THEME


app.post(
    "/api/equip-theme",
    requireLogin,
    (req, res) => {

        const theme =
            req.body.theme;


        const data =
            getAccountData(
                req.session.accountId
            );


        if (!data) {

            return res
                .status(404)
                .json({
                    success: false,
                    message:
                        "Account data could not be loaded."
                });
        }


        if (
            !data.ownedThemes.includes(
                theme
            )
        ) {

            return res
                .status(400)
                .json({
                    success: false,
                    message:
                        "You do not own that theme."
                });
        }


        data.equippedTheme =
            theme;


        if (
            !saveAccountData(
                req.session.accountId,
                data
            )
        ) {

            return res
                .status(500)
                .json({
                    success: false,
                    message:
                        "Theme could not be saved."
                });
        }


        res.json({

            success: true,

            equippedTheme:
                theme
        });
    }
);



// STORE DATA


app.get(
    "/api/store",
    requireLogin,
    (req, res) => {

        const data =
            getAccountData(
                req.session.accountId
            );


        if (!data) {

            return res
                .status(404)
                .json({
                    success: false,
                    message:
                        "Store data could not be loaded."
                });
        }


        res.json({

            currency:
                data.currency,

            ownedCreatures:
                data.ownedCreatures,

            ownedThemes:
                data.ownedThemes,

            inventory:
                data.inventory
        });
    }
);



// BUY ITEM


app.post(
    "/api/buy",
    requireLogin,
    (req, res) => {

        const item =
            req.body.item;


        const data =
            getAccountData(
                req.session.accountId
            );


        if (!data) {

            return res
                .status(404)
                .json({
                    success: false,
                    message:
                        "Account data could not be loaded."
                });
        }


        const storeItems = {

            potion: {
                price: 50,
                type: "consumable"
            },

            speedBoost: {
                price: 75,
                type: "consumable"
            },

            Aquafin: {
                price: 150,
                type: "creature"
            },

            Emberfox: {
                price: 150,
                type: "creature"
            },

            Mossling: {
                price: 150,
                type: "creature"
            },

            darkTheme: {
                price: 100,
                type: "theme"
            }
        };


        const selectedItem =
            storeItems[item];


        if (!selectedItem) {

            return res
                .status(400)
                .json({
                    success: false,
                    message:
                        "Invalid store item."
                });
        }


        if (
            data.currency <
            selectedItem.price
        ) {

            return res
                .status(400)
                .json({
                    success: false,
                    message:
                        "Not enough currency."
                });
        }


        if (
            selectedItem.type ===
            "creature"
        ) {

            if (
                data.ownedCreatures.includes(
                    item
                )
            ) {

                return res
                    .status(400)
                    .json({
                        success: false,
                        message:
                            "You already own this creature."
                    });
            }


            data.ownedCreatures.push(
                item
            );
        }


        if (
            selectedItem.type ===
            "theme"
        ) {

            if (
                data.ownedThemes.includes(
                    item
                )
            ) {

                return res
                    .status(400)
                    .json({
                        success: false,
                        message:
                            "You already own this theme."
                    });
            }


            data.ownedThemes.push(
                item
            );
        }


        if (
            selectedItem.type ===
            "consumable"
        ) {

            if (
                data.inventory[item] ===
                undefined
            ) {

                data.inventory[item] = 0;
            }


            data.inventory[item] += 1;
        }


        data.currency -=
            selectedItem.price;


        if (
            !saveAccountData(
                req.session.accountId,
                data
            )
        ) {

            return res
                .status(500)
                .json({
                    success: false,
                    message:
                        "Purchase could not be saved."
                });
        }


        res.json({

            success: true,

            currency:
                data.currency
        });
    }
);



// COMPUTER BATTLE START DATA


app.get(
    "/api/battle/start",
    requireLogin,
    (req, res) => {

        const data =
            getAccountData(
                req.session.accountId
            );


        if (!data) {

            return res
                .status(404)
                .json({
                    success: false,
                    message:
                        "Account data could not be loaded."
                });
        }


        const validCreatures = [
            "Emberfox",
            "Aquafin",
            "Mossling"
        ];


        let team =
            Array.isArray(data.team)
                ? data.team.filter(
                    creature =>
                        validCreatures.includes(
                            creature
                        )
                )
                : [];


        /*
            Starter must always be on team.
        */

        if (
            !team.includes(
                data.starter
            )
        ) {

            team.unshift(
                data.starter
            );
        }


        /*
            Maximum 3 monsters.
        */

        team =
            team.slice(
                0,
                3
            );


        /*
            Existing accounts may only have
            one monster right now.

            Fill remaining team slots using
            copies of their starter.*/

        while (
            team.length < 3
        ) {

            team.push(
                data.starter
            );
        }


        res.json({

            team:
                team,

            starter:
                data.starter,

            inventory:
                data.inventory,

            equippedTheme:
                data.equippedTheme
        });
    }
);



// COMPUTER BATTLE RESULT


app.post(
    "/api/battle/result",
    requireLogin,
    (req, res) => {

        const result =
            req.body.result;


        if (
            result !== "win" &&
            result !== "loss"
        ) {

            return res
                .status(400)
                .json({
                    success: false,
                    message:
                        "Invalid battle result."
                });
        }


        const data =
            getAccountData(
                req.session.accountId
            );


        if (!data) {

            return res
                .status(404)
                .json({
                    success: false,
                    message:
                        "Account could not be loaded."
                });
        }


        let reward = 0;


        if (result === "win") {

            data.wins += 1;

            reward = 50;

            data.currency += reward;

        } else {

            data.losses += 1;
        }


        if (
            !saveAccountData(
                req.session.accountId,
                data
            )
        ) {

            return res
                .status(500)
                .json({
                    success: false,
                    message:
                        "Battle result could not be saved."
                });
        }


        res.json({

            success: true,

            wins:
                data.wins,

            losses:
                data.losses,

            currency:
                data.currency,

            reward:
                reward
        });
    }
);



// COMPUTER BATTLE ITEM


app.post(
    "/api/battle/use-item",
    requireLogin,
    (req, res) => {

        const item =
            req.body.item;


        if (
            item !== "potion" &&
            item !== "speedBoost"
        ) {

            return res
                .status(400)
                .json({
                    success: false,
                    message:
                        "Invalid item."
                });
        }


        const data =
            getAccountData(
                req.session.accountId
            );


        if (!data) {

            return res
                .status(404)
                .json({
                    success: false,
                    message:
                        "Account could not be loaded."
                });
        }


        if (
            !data.inventory[item] ||
            data.inventory[item] <= 0
        ) {

            return res
                .status(400)
                .json({
                    success: false,
                    message:
                        "You do not have any of that item."
                });
        }


        data.inventory[item] -= 1;


        if (
            !saveAccountData(
                req.session.accountId,
                data
            )
        ) {

            return res
                .status(500)
                .json({
                    success: false,
                    message:
                        "Item use could not be saved."
                });
        }


        res.json({

            success: true,

            remaining:
                data.inventory[item]
        });
    }
);


// ============================================================
// PVP BATTLE SYSTEM
// ============================================================

const pvpCreatures = {

    Emberfox: {

        type: "Fire",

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


function getPvpMatchPath(matchId) {

    return path.join(
        pvpDataFolder,
        `${matchId}.json`
    );
}


function loadPvpMatch(matchId) {

    const filePath =
        getPvpMatchPath(matchId);


    if (!fs.existsSync(filePath)) {
        return null;
    }


    try {

        return JSON.parse(
            fs.readFileSync(
                filePath,
                "utf8"
            )
        );

    } catch (error) {

        return null;
    }
}


function savePvpMatch(match) {

    try {

        fs.writeFileSync(
            getPvpMatchPath(
                match.matchId
            ),

            JSON.stringify(
                match,
                null,
                2
            )
        );

        return true;

    } catch (error) {

        return false;
    }
}


function getAllPvpMatches() {

    try {

        return fs
            .readdirSync(
                pvpDataFolder
            )
            .filter(
                file =>
                    file.endsWith(
                        ".json"
                    )
            )
            .map(
                file => {

                    try {

                        return JSON.parse(
                            fs.readFileSync(
                                path.join(
                                    pvpDataFolder,
                                    file
                                ),
                                "utf8"
                            )
                        );

                    } catch (error) {

                        return null;
                    }
                }
            )
            .filter(Boolean);

    } catch (error) {

        return [];
    }
}


function pvpTypeMultiplier(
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


function createPvpPlayer(
    accountId
) {

    const data =
        getAccountData(
            accountId
        );


    if (!data) {
        return null;
    }


    const creature =
        pvpCreatures[
            data.starter
        ];


    return {

        accountId:
            accountId,

        username:
            data.username,

        creature:
            data.starter,

        hp:
            creature.maxHp,

        maxHp:
            creature.maxHp,

        action:
            null,

        lastSeen:
            Date.now()
    };
}


function updatePvpAccountResult(
    accountId,
    result
) {

    const data =
        getAccountData(
            accountId
        );


    if (!data) {
        return false;
    }


    if (result === "win") {

        data.wins += 1;

        data.currency += 50;

    } else {

        data.losses += 1;
    }


    return saveAccountData(
        accountId,
        data
    );
}


function finishPvpMatch(
    match,
    winnerId,
    loserId
) {

    if (
        match.status ===
        "finished"
    ) {
        return;
    }


    match.status =
        "finished";

    match.winnerId =
        winnerId;

    match.loserId =
        loserId;

    match.finishedAt =
        Date.now();

    match.message =
        "Battle finished.";


    updatePvpAccountResult(
        winnerId,
        "win"
    );


    updatePvpAccountResult(
        loserId,
        "loss"
    );


    savePvpMatch(
        match
    );
}


function checkPvpDisconnect(match) {

    if (
        match.status !==
        "active"
    ) {
        return;
    }


    const now =
        Date.now();

    const limit =
        10000;


    const player1Disconnected =
        now -
        match.player1.lastSeen >
        limit;


    const player2Disconnected =
        now -
        match.player2.lastSeen >
        limit;


    if (
        player1Disconnected ||
        player2Disconnected
    ) {

        match.status =
            "disrupted";

        match.message =
            "Battle disrupted because a player disconnected. No win or loss was recorded.";

        match.disruptedAt =
            Date.now();


        savePvpMatch(
            match
        );
    }
}


function resolvePvpAttack(
    attacker,
    defender,
    move
) {

    const defenderCreature =
        pvpCreatures[
            defender.creature
        ];


    const multiplier =
        pvpTypeMultiplier(
            move.type,
            defenderCreature.type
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


    return {

        attacker:
            attacker.username,

        defender:
            defender.username,

        move:
            move.name,

        damage:
            damage,

        multiplier:
            multiplier
    };
}


function resolvePvpTurn(match) {

    if (
        !match.player1.action ||
        !match.player2.action
    ) {
        return;
    }


    const creature1 =
        pvpCreatures[
            match.player1.creature
        ];


    const creature2 =
        pvpCreatures[
            match.player2.creature
        ];


    const move1 =
        creature1.moves[
            match.player1.action.moveIndex
        ];


    const move2 =
        creature2.moves[
            match.player2.action.moveIndex
        ];


    let first;
    let second;
    let firstMove;
    let secondMove;


    if (
        creature1.speed >=
        creature2.speed
    ) {

        first =
            match.player1;

        second =
            match.player2;

        firstMove =
            move1;

        secondMove =
            move2;

    } else {

        first =
            match.player2;

        second =
            match.player1;

        firstMove =
            move2;

        secondMove =
            move1;
    }


    const events = [];


    events.push(
        resolvePvpAttack(
            first,
            second,
            firstMove
        )
    );


    if (
        second.hp <= 0
    ) {

        match.lastResolution = {

            turn:
                match.turn,

            events:
                events
        };


        match.player1.action =
            null;

        match.player2.action =
            null;


        finishPvpMatch(
            match,
            first.accountId,
            second.accountId
        );


        return;
    }


    events.push(
        resolvePvpAttack(
            second,
            first,
            secondMove
        )
    );


    match.lastResolution = {

        turn:
            match.turn,

        events:
            events
    };


    match.player1.action =
        null;

    match.player2.action =
        null;


    if (
        first.hp <= 0
    ) {

        finishPvpMatch(
            match,
            second.accountId,
            first.accountId
        );

        return;
    }


    match.turn += 1;

    match.message =
        "Choose your next move.";


    savePvpMatch(
        match
    );
}



// JOIN OR CREATE PVP


app.post(
    "/api/pvp/join",
    requireLogin,
    (req, res) => {

        const accountId =
            req.session.accountId;


        const existing =
            getAllPvpMatches()
                .find(
                    match =>
                        (
                            match.status ===
                                "waiting" ||
                            match.status ===
                                "active"
                        ) &&
                        (
                            (
                                match.player1 &&
                                match.player1.accountId ===
                                    accountId
                            ) ||
                            (
                                match.player2 &&
                                match.player2.accountId ===
                                    accountId
                            )
                        )
                );


        if (existing) {

            return res.json({

                success: true,

                matchId:
                    existing.matchId,

                status:
                    existing.status
            });
        }


        const waiting =
            getAllPvpMatches()
                .find(
                    match =>
                        match.status ===
                            "waiting" &&
                        match.player1.accountId !==
                            accountId
                );


        if (waiting) {

            const player2 =
                createPvpPlayer(
                    accountId
                );


            waiting.player2 =
                player2;

            waiting.status =
                "active";

            waiting.startedAt =
                Date.now();

            waiting.message =
                "Battle started! Choose your move.";

            waiting.player1.lastSeen =
                Date.now();


            savePvpMatch(
                waiting
            );


            req.session.pvpMatchId =
                waiting.matchId;


            return res.json({

                success: true,

                matchId:
                    waiting.matchId,

                status:
                    "active"
            });
        }


        const player1 =
            createPvpPlayer(
                accountId
            );


        const matchId =
            Date.now().toString() +
            "-" +
            Math.floor(
                Math.random() *
                100000
            );


        const match = {

            matchId:
                matchId,

            status:
                "waiting",

            createdAt:
                Date.now(),

            startedAt:
                null,

            finishedAt:
                null,

            disruptedAt:
                null,

            turn:
                1,

            player1:
                player1,

            player2:
                null,

            winnerId:
                null,

            loserId:
                null,

            message:
                "Waiting for another player...",

            lastResolution:
                null
        };


        savePvpMatch(
            match
        );


        req.session.pvpMatchId =
            matchId;


        res.json({

            success: true,

            matchId:
                matchId,

            status:
                "waiting"
        });
    }
);



// PVP HEARTBEAT


app.post(
    "/api/pvp/heartbeat/:matchId",
    requireLogin,
    (req, res) => {

        const match =
            loadPvpMatch(
                req.params.matchId
            );


        if (!match) {

            return res
                .status(404)
                .json({
                    success: false
                });
        }


        const accountId =
            req.session.accountId;


        let player = null;


        if (
            match.player1 &&
            match.player1.accountId ===
                accountId
        ) {

            player =
                match.player1;
        }


        if (
            match.player2 &&
            match.player2.accountId ===
                accountId
        ) {

            player =
                match.player2;
        }


        if (!player) {

            return res
                .status(403)
                .json({
                    success: false
                });
        }


        player.lastSeen =
            Date.now();


        checkPvpDisconnect(
            match
        );


        savePvpMatch(
            match
        );


        res.json({

            success: true,

            status:
                match.status
        });
    }
);



// GET PVP MATCH


app.get(
    "/api/pvp/match/:matchId",
    requireLogin,
    (req, res) => {

        const match =
            loadPvpMatch(
                req.params.matchId
            );


        if (!match) {

            return res
                .status(404)
                .json({
                    success: false,
                    message:
                        "Match not found."
                });
        }


        const accountId =
            req.session.accountId;


        let me;
        let opponent;


        if (
            match.player1 &&
            match.player1.accountId ===
                accountId
        ) {

            me =
                match.player1;

            opponent =
                match.player2;

        } else if (
            match.player2 &&
            match.player2.accountId ===
                accountId
        ) {

            me =
                match.player2;

            opponent =
                match.player1;

        } else {

            return res
                .status(403)
                .json({
                    success: false
                });
        }


        checkPvpDisconnect(
            match
        );


        res.json({

            success: true,

            matchId:
                match.matchId,

            status:
                match.status,

            turn:
                match.turn,

            message:
                match.message,

            winnerId:
                match.winnerId,

            loserId:
                match.loserId,

            myAccountId:
                accountId,

            player:
                me
                    ? {
                        username:
                            me.username,

                        creature:
                            me.creature,

                        hp:
                            me.hp,

                        maxHp:
                            me.maxHp,

                        actionSubmitted:
                            Boolean(
                                me.action
                            )
                    }
                    : null,

            opponent:
                opponent
                    ? {
                        username:
                            opponent.username,

                        creature:
                            opponent.creature,

                        hp:
                            opponent.hp,

                        maxHp:
                            opponent.maxHp,

                        actionSubmitted:
                            Boolean(
                                opponent.action
                            )
                    }
                    : null,

            lastResolution:
                match.lastResolution
        });
    }
);



// PVP ACTION


app.post(
    "/api/pvp/action/:matchId",
    requireLogin,
    (req, res) => {

        const match =
            loadPvpMatch(
                req.params.matchId
            );


        if (!match) {

            return res
                .status(404)
                .json({
                    success: false,
                    message:
                        "Match not found."
                });
        }


        checkPvpDisconnect(
            match
        );


        if (
            match.status !==
            "active"
        ) {

            return res
                .status(400)
                .json({
                    success: false,
                    message:
                        "This battle is not active."
                });
        }


        const moveIndex =
            Number(
                req.body.moveIndex
            );


        if (
            !Number.isInteger(
                moveIndex
            ) ||
            moveIndex < 0 ||
            moveIndex > 3
        ) {

            return res
                .status(400)
                .json({
                    success: false,
                    message:
                        "Invalid move."
                });
        }


        const accountId =
            req.session.accountId;


        let player;


        if (
            match.player1.accountId ===
            accountId
        ) {

            player =
                match.player1;

        } else if (
            match.player2 &&
            match.player2.accountId ===
                accountId
        ) {

            player =
                match.player2;
        }


        if (!player) {

            return res
                .status(403)
                .json({
                    success: false
                });
        }


        if (player.action) {

            return res
                .status(400)
                .json({
                    success: false,
                    message:
                        "You already selected a move."
                });
        }


        player.action = {

            type:
                "move",

            moveIndex:
                moveIndex
        };


        player.lastSeen =
            Date.now();


        savePvpMatch(
            match
        );


        if (
            match.player1.action &&
            match.player2.action
        ) {

            resolvePvpTurn(
                match
            );
        }


        res.json({
            success: true
        });
    }
);



// PVP FORFEIT


app.post(
    "/api/pvp/forfeit/:matchId",
    requireLogin,
    (req, res) => {

        const match =
            loadPvpMatch(
                req.params.matchId
            );


        if (!match) {

            return res
                .status(404)
                .json({
                    success: false
                });
        }


        const accountId =
            req.session.accountId;


        if (
            match.status ===
            "waiting"
        ) {

            match.status =
                "cancelled";

            match.message =
                "Match cancelled.";


            savePvpMatch(
                match
            );


            return res.json({
                success: true
            });
        }


        if (
            match.status !==
            "active"
        ) {

            return res.json({
                success: true
            });
        }


        let winnerId;


        if (
            match.player1.accountId ===
            accountId
        ) {

            winnerId =
                match.player2.accountId;

        } else {

            winnerId =
                match.player1.accountId;
        }


        finishPvpMatch(
            match,
            winnerId,
            accountId
        );


        match.message =
            "A player forfeited.";


        savePvpMatch(
            match
        );


        res.json({
            success: true
        });
    }
);



// LOGOUT


app.post(
    "/api/logout",
    requireLogin,
    (req, res) => {

        const data =
            getAccountData(
                req.session.accountId
            );


        if (!data) {

            return res
                .status(500)
                .json({
                    success: false,
                    message:
                        "Account data could not be saved. Logout cancelled."
                });
        }


        if (
            !saveAccountData(
                req.session.accountId,
                data
            )
        ) {

            return res
                .status(500)
                .json({
                    success: false,
                    message:
                        "Account data could not be saved. Logout cancelled."
                });
        }


        req.session.destroy(
            error => {

                if (error) {

                    return res
                        .status(500)
                        .json({
                            success: false,
                            message:
                                "Logout failed."
                        });
                }


                res.json({
                    success: true
                });
            }
        );
    }
);



// Public website


app.use(
    express.static(
        publicFolder
    )
);



// Start server


app.listen(
    PORT,
    () => {

        console.log(
            `Elemental Arena running on port ${PORT}`
        );
    }
);
