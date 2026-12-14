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


==
// MIDDLEWARE
==

app.use(express.json());

app.use(
    express.urlencoded({
        extended: true
    })
);

app.use(
    session({
        secret: "elemental-arena-session-secret",
        resave: false,
        saveUninitialized: false
    })
);


==
// CREATE STORAGE IF NEEDED
==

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


==
// ACCOUNT HELPERS
==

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


==
// CREATE ACCOUNT
==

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


        accounts.push({

            accountId:
                newId,

            username:
                username,

            password:
                password,

            accountFile:
                accountFile
        });


        saveAccounts(
            accounts
        );


        const starterType = {

            Emberfox:
                "Fire",

            Aquafin:
                "Water",

            Mossling:
                "Grass"
        };


        const accountData = {

            accountId:
                newId,

            username:
                username,

            starter:
                starter,

            wins:
                0,

            losses:
                0,

            currency:
                0,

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


==
// LOGIN
==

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


==
// SESSION
==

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


==
// CURRENT ACCOUNT
==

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


==
// ACCOUNT DETAILS
==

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


        const ranking =
            readAccounts()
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


==
// LEADERBOARD
==

app.get(
    "/api/leaderboard",
    requireLogin,
    (req, res) => {

        const leaderboard =
            readAccounts()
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


==
// INVENTORY
==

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

            team:
                data.team || [
                    data.starter
                ],

            starter:
                data.starter,

            ownedThemes:
                data.ownedThemes,

            equippedTheme:
                data.equippedTheme
        });
    }
);


==
// SAVE BATTLE TEAM
==

app.post(
    "/api/team",
    requireLogin,
    (req, res) => {

        const requestedTeam =
            req.body.team;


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
            !Array.isArray(
                requestedTeam
            )
        ) {

            return res
                .status(400)
                .json({
                    success: false,
                    message:
                        "Invalid team."
                });
        }


        if (
            requestedTeam.length < 1 ||
            requestedTeam.length > 3
        ) {

            return res
                .status(400)
                .json({
                    success: false,
                    message:
                        "Your team must contain 1 to 3 monsters."
                });
        }


        const uniqueTeam =
            [
                ...new Set(
                    requestedTeam
                )
            ];


        if (
            uniqueTeam.length !==
            requestedTeam.length
        ) {

            return res
                .status(400)
                .json({
                    success: false,
                    message:
                        "You cannot place the same monster on the team twice."
                });
        }


        if (
            !requestedTeam.includes(
                data.starter
            )
        ) {

            return res
                .status(400)
                .json({
                    success: false,
                    message:
                        "Your starter must always be on your battle team."
                });
        }


        for (
            const creature of
            requestedTeam
        ) {

            if (
                !data.ownedCreatures.includes(
                    creature
                )
            ) {

                return res
                    .status(400)
                    .json({
                        success: false,
                        message:
                            "You do not own one of the selected monsters."
                    });
            }
        }


        data.team =
            requestedTeam;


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
                        "Your team could not be saved."
                });
        }


        res.json({

            success: true,

            team:
                data.team,

            message:
                "Battle team saved."
        });
    }
);


==
// EQUIP THEME
==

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


==
// STORE
==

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


==
// BUY STORE ITEM
==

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


==
// COMPUTER BATTLE START
==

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
                        ) &&
                        data.ownedCreatures.includes(
                            creature
                        )
                )
                : [];


        if (
            !team.includes(
                data.starter
            )
        ) {

            team.unshift(
                data.starter
            );
        }


        team =
            team.slice(
                0,
                3
            );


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


==
// COMPUTER BATTLE RESULT
==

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


        if (
            result === "win"
        ) {

            data.wins += 1;

            reward = 50;

            data.currency +=
                reward;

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


==
// COMPUTER BATTLE USE ITEM
==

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


==
// PVP CREATURE DATA
==

const pvpCreatureTemplates = {

    Emberfox: {

        type:
            "Fire",

        icon:
            "🔥",

        maxHp:
            100,

        speed:
            80,

        moves: [

            {
                name:
                    "Flame Burst",

                type:
                    "Fire",

                power:
                    25,

                maxPP:
                    5
            },

            {
                name:
                    "Fire Claw",

                type:
                    "Fire",

                power:
                    20,

                maxPP:
                    8
            },

            {
                name:
                    "Quick Strike",

                type:
                    "Normal",

                power:
                    15,

                maxPP:
                    10
            },

            {
                name:
                    "Heat Wave",

                type:
                    "Fire",

                power:
                    30,

                maxPP:
                    4
            }
        ]
    },


    Aquafin: {

        type:
            "Water",

        icon:
            "💧",

        maxHp:
            110,

        speed:
            65,

        moves: [

            {
                name:
                    "Water Blast",

                type:
                    "Water",

                power:
                    25,

                maxPP:
                    5
            },

            {
                name:
                    "Aqua Tail",

                type:
                    "Water",

                power:
                    20,

                maxPP:
                    8
            },

            {
                name:
                    "Quick Strike",

                type:
                    "Normal",

                power:
                    15,

                maxPP:
                    10
            },

            {
                name:
                    "Tidal Wave",

                type:
                    "Water",

                power:
                    30,

                maxPP:
                    4
            }
        ]
    },


    Mossling: {

        type:
            "Grass",

        icon:
            "🌿",

        maxHp:
            120,

        speed:
            55,

        moves: [

            {
                name:
                    "Leaf Slash",

                type:
                    "Grass",

                power:
                    25,

                maxPP:
                    5
            },

            {
                name:
                    "Vine Whip",

                type:
                    "Grass",

                power:
                    20,

                maxPP:
                    8
            },

            {
                name:
                    "Quick Strike",

                type:
                    "Normal",

                power:
                    15,

                maxPP:
                    10
            },

            {
                name:
                    "Nature Burst",

                type:
                    "Grass",

                power:
                    30,

                maxPP:
                    4
            }
        ]
    }
};


==
// PVP HELPERS
==

function createPvpMonster(name) {

    const template =
        pvpCreatureTemplates[
            name
        ];


    if (!template) {
        return null;
    }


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


function buildPvpTeam(data) {

    const validCreatures = [
        "Emberfox",
        "Aquafin",
        "Mossling"
    ];


    let names =
        Array.isArray(data.team)
            ? data.team.filter(
                name =>
                    validCreatures.includes(
                        name
                    ) &&
                    data.ownedCreatures.includes(
                        name
                    )
            )
            : [];


    if (
        !names.includes(
            data.starter
        )
    ) {

        names.unshift(
            data.starter
        );
    }


    names =
        names.slice(
            0,
            3
        );


    while (
        names.length < 3
    ) {

        names.push(
            data.starter
        );
    }


    return names.map(
        name =>
            createPvpMonster(
                name
            )
    );
}


function createPvpPlayer(accountId) {

    const data =
        getAccountData(
            accountId
        );


    if (!data) {
        return null;
    }


    return {

        accountId:
            accountId,

        username:
            data.username,

        team:
            buildPvpTeam(
                data
            ),

        activeIndex:
            0,

        action:
            null,

        needsSwitch:
            false,

        speedBoosted:
            false,

        inventory: {

            potion:
                data.inventory?.potion ||
                0,

            speedBoost:
                data.inventory?.speedBoost ||
                0
        },

        lastSeen:
            Date.now()
    };
}


function getPvpMatchPath(matchId) {

    return path.join(
        pvpDataFolder,
        `${matchId}.json`
    );
}


function loadPvpMatch(matchId) {

    const filePath =
        getPvpMatchPath(
            matchId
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
            "Could not load PvP match:",
            error
        );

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

        console.error(
            "Could not save PvP match:",
            error
        );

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


function getPvpActiveMonster(player) {

    return player.team[
        player.activeIndex
    ];
}


function pvpTeamHasLivingMonster(player) {

    return player.team.some(
        monster =>
            monster.hp > 0
    );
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


    if (
        result === "win"
    ) {

        data.wins += 1;

        data.currency += 50;

    } else if (
        result === "loss"
    ) {

        data.losses += 1;
    }


    return saveAccountData(
        accountId,
        data
    );
}


function consumePvpItem(
    player,
    item
) {

    const data =
        getAccountData(
            player.accountId
        );


    if (!data) {
        return false;
    }


    if (
        !data.inventory[item] ||
        data.inventory[item] <= 0
    ) {

        return false;
    }


    data.inventory[item] -= 1;


    player.inventory[item] =
        data.inventory[item];


    return saveAccountData(
        player.accountId,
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

    const disconnectLimit =
        10000;


    const player1Disconnected =
        now -
        match.player1.lastSeen >
        disconnectLimit;


    const player2Disconnected =
        now -
        match.player2.lastSeen >
        disconnectLimit;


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


function checkPvpFaint(
    match,
    player
) {

    const monster =
        getPvpActiveMonster(
            player
        );


    if (
        monster.hp > 0
    ) {

        return false;
    }


    monster.hp =
        0;

    monster.fainted =
        true;


    if (
        !pvpTeamHasLivingMonster(
            player
        )
    ) {

        const opponent =
            player ===
                match.player1
                ? match.player2
                : match.player1;


        finishPvpMatch(
            match,
            opponent.accountId,
            player.accountId
        );


        return true;
    }


    player.needsSwitch =
        true;

    player.action =
        null;


    return true;
}


function performPvpMove(
    match,
    attacker,
    defender,
    moveIndex
) {

    const attackerMonster =
        getPvpActiveMonster(
            attacker
        );


    const defenderMonster =
        getPvpActiveMonster(
            defender
        );


    if (
        !attackerMonster ||
        attackerMonster.hp <= 0
    ) {

        return null;
    }


    const move =
        attackerMonster.moves[
            moveIndex
        ];


    if (
        !move ||
        move.pp <= 0
    ) {

        return null;
    }


    move.pp -= 1;


    const multiplier =
        pvpTypeMultiplier(
            move.type,
            defenderMonster.type
        );


    const damage =
        Math.round(
            move.power *
            multiplier
        );


    defenderMonster.hp =
        Math.max(
            0,
            defenderMonster.hp -
            damage
        );


    const event = {

        type:
            "move",

        attacker:
            attacker.username,

        defender:
            defender.username,

        creature:
            attackerMonster.name,

        move:
            move.name,

        damage:
            damage,

        multiplier:
            multiplier
    };


    checkPvpFaint(
        match,
        defender
    );


    return event;
}


function performPvpSwitch(
    player,
    newIndex
) {

    const oldMonster =
        getPvpActiveMonster(
            player
        );


    const newMonster =
        player.team[
            newIndex
        ];


    if (
        !newMonster ||
        newMonster.hp <= 0 ||
        newIndex ===
            player.activeIndex
    ) {

        return null;
    }


    player.activeIndex =
        newIndex;

    player.needsSwitch =
        false;


    return {

        type:
            "switch",

        player:
            player.username,

        from:
            oldMonster.name,

        to:
            newMonster.name
    };
}


function performPvpItem(
    player,
    item
) {

    const monster =
        getPvpActiveMonster(
            player
        );


    if (
        !consumePvpItem(
            player,
            item
        )
    ) {

        return null;
    }


    if (
        item === "potion"
    ) {

        monster.hp =
            Math.min(
                monster.maxHp,
                monster.hp + 30
            );


        return {

            type:
                "item",

            player:
                player.username,

            item:
                "Potion",

            message:
                `${monster.name} recovered 30 HP.`
        };
    }


    if (
        item === "speedBoost"
    ) {

        player.speedBoosted =
            true;


        return {

            type:
                "item",

            player:
                player.username,

            item:
                "Speed Boost",

            message:
                `${monster.name}'s speed increased.`
        };
    }


    return null;
}


function effectivePvpSpeed(player) {

    const monster =
        getPvpActiveMonster(
            player
        );


    return monster.speed +
        (
            player.speedBoosted
                ? 30
                : 0
        );
}


function resolvePvpTurn(match) {

    if (
        match.status !==
        "active"
    ) {
        return;
    }


    if (
        !match.player1.action ||
        !match.player2.action
    ) {
        return;
    }


    const p1 =
        match.player1;

    const p2 =
        match.player2;


    const action1 =
        p1.action;

    const action2 =
        p2.action;


    const events =
        [];


    // SWITCHES

    if (
        action1.type ===
        "switch"
    ) {

        const event =
            performPvpSwitch(
                p1,
                action1.teamIndex
            );


        if (event) {

            events.push(
                event
            );
        }
    }


    if (
        action2.type ===
        "switch"
    ) {

        const event =
            performPvpSwitch(
                p2,
                action2.teamIndex
            );


        if (event) {

            events.push(
                event
            );
        }
    }


    // ITEMS

    if (
        action1.type ===
        "item"
    ) {

        const event =
            performPvpItem(
                p1,
                action1.item
            );


        if (event) {

            events.push(
                event
            );
        }
    }


    if (
        action2.type ===
        "item"
    ) {

        const event =
            performPvpItem(
                p2,
                action2.item
            );


        if (event) {

            events.push(
                event
            );
        }
    }


    const p1Attacks =
        action1.type ===
        "move";

    const p2Attacks =
        action2.type ===
        "move";


    if (
        p1Attacks &&
        p2Attacks
    ) {

        let first;
        let second;

        let firstAction;
        let secondAction;


        if (
            effectivePvpSpeed(p1) >=
            effectivePvpSpeed(p2)
        ) {

            first =
                p1;

            second =
                p2;

            firstAction =
                action1;

            secondAction =
                action2;

        } else {

            first =
                p2;

            second =
                p1;

            firstAction =
                action2;

            secondAction =
                action1;
        }


        const firstEvent =
            performPvpMove(
                match,
                first,
                second,
                firstAction.moveIndex
            );


        first.speedBoosted =
            false;


        if (firstEvent) {

            events.push(
                firstEvent
            );
        }


        if (
            match.status ===
                "active" &&
            !second.needsSwitch &&
            getPvpActiveMonster(
                second
            ).hp > 0
        ) {

            const secondEvent =
                performPvpMove(
                    match,
                    second,
                    first,
                    secondAction.moveIndex
                );


            second.speedBoosted =
                false;


            if (secondEvent) {

                events.push(
                    secondEvent
                );
            }
        }


    } else if (
        p1Attacks
    ) {

        const event =
            performPvpMove(
                match,
                p1,
                p2,
                action1.moveIndex
            );


        p1.speedBoosted =
            false;


        if (event) {

            events.push(
                event
            );
        }


    } else if (
        p2Attacks
    ) {

        const event =
            performPvpMove(
                match,
                p2,
                p1,
                action2.moveIndex
            );


        p2.speedBoosted =
            false;


        if (event) {

            events.push(
                event
            );
        }
    }


    match.lastResolution = {

        turn:
            match.turn,

        events:
            events,

        timestamp:
            Date.now()
    };


    p1.action =
        null;

    p2.action =
        null;


    if (
        match.status ===
        "active"
    ) {

        match.turn += 1;


        if (
            p1.needsSwitch ||
            p2.needsSwitch
        ) {

            match.message =
                "A monster fainted. A replacement must be selected.";

        } else {

            match.message =
                "Choose your next action.";
        }
    }


    savePvpMatch(
        match
    );
}


==
// PVP JOIN
==

app.post(
    "/api/pvp/join",
    requireLogin,
    (req, res) => {

        const accountId =
            req.session.accountId;


        const matches =
            getAllPvpMatches();


        const existingMatch =
            matches.find(
                match =>
                    (
                        match.status ===
                            "waiting" ||
                        match.status ===
                            "active"
                    ) &&
                    (
                        match.player1?.accountId ===
                            accountId ||
                        match.player2?.accountId ===
                            accountId
                    )
            );


        if (existingMatch) {

            req.session.pvpMatchId =
                existingMatch.matchId;


            return res.json({

                success: true,

                matchId:
                    existingMatch.matchId,

                status:
                    existingMatch.status
            });
        }


        const waitingMatch =
            matches.find(
                match =>
                    match.status ===
                        "waiting" &&
                    match.player1.accountId !==
                        accountId
            );


        if (waitingMatch) {

            const player2 =
                createPvpPlayer(
                    accountId
                );


            if (!player2) {

                return res
                    .status(500)
                    .json({
                        success: false,
                        message:
                            "Could not load your account."
                    });
            }


            waitingMatch.player2 =
                player2;

            waitingMatch.status =
                "active";

            waitingMatch.startedAt =
                Date.now();

            waitingMatch.message =
                "Battle started! Choose your action.";

            waitingMatch.player1.lastSeen =
                Date.now();


            savePvpMatch(
                waitingMatch
            );


            req.session.pvpMatchId =
                waitingMatch.matchId;


            return res.json({

                success: true,

                matchId:
                    waitingMatch.matchId,

                status:
                    "active"
            });
        }


        const player1 =
            createPvpPlayer(
                accountId
            );


        if (!player1) {

            return res
                .status(500)
                .json({
                    success: false,
                    message:
                        "Could not load your account."
                });
        }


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


==
// PVP HEARTBEAT
==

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
                    success: false,
                    message:
                        "Match not found."
                });
        }


        const accountId =
            req.session.accountId;


        let player =
            null;


        if (
            match.player1?.accountId ===
            accountId
        ) {

            player =
                match.player1;
        }


        if (
            match.player2?.accountId ===
            accountId
        ) {

            player =
                match.player2;
        }


        if (!player) {

            return res
                .status(403)
                .json({
                    success: false,
                    message:
                        "You are not part of this match."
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


==
// GET PVP MATCH
==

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


        checkPvpDisconnect(
            match
        );


        const accountId =
            req.session.accountId;


        let me;

        let opponent;


        if (
            match.player1?.accountId ===
            accountId
        ) {

            me =
                match.player1;

            opponent =
                match.player2;

        } else if (
            match.player2?.accountId ===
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
                    success: false,
                    message:
                        "You are not part of this match."
                });
        }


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
                me,

            opponent:
                opponent,

            lastResolution:
                match.lastResolution
        });
    }
);


==
// SUBMIT PVP ACTION
==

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


        const accountId =
            req.session.accountId;


        let player =
            null;


        if (
            match.player1.accountId ===
            accountId
        ) {

            player =
                match.player1;

        } else if (
            match.player2?.accountId ===
            accountId
        ) {

            player =
                match.player2;
        }


        if (!player) {

            return res
                .status(403)
                .json({
                    success: false,
                    message:
                        "You are not part of this match."
                });
        }


        const type =
            req.body.type;


        // --------------------------------
        // FORCED SWITCH
        // --------------------------------

        if (
            player.needsSwitch
        ) {

            if (
                type !== "switch"
            ) {

                return res
                    .status(400)
                    .json({
                        success: false,
                        message:
                            "You must select another living monster."
                    });
            }


            const teamIndex =
                Number(
                    req.body.teamIndex
                );


            const monster =
                player.team[
                    teamIndex
                ];


            if (
                !Number.isInteger(
                    teamIndex
                ) ||
                !monster ||
                monster.hp <= 0 ||
                teamIndex ===
                    player.activeIndex
            ) {

                return res
                    .status(400)
                    .json({
                        success: false,
                        message:
                            "Invalid replacement monster."
                    });
            }


            const event =
                performPvpSwitch(
                    player,
                    teamIndex
                );


            match.lastResolution = {

                turn:
                    match.turn,

                events: [
                    event
                ],

                timestamp:
                    Date.now()
            };


            if (
                !match.player1.needsSwitch &&
                !match.player2.needsSwitch
            ) {

                match.message =
                    "Choose your next action.";
            }


            savePvpMatch(
                match
            );


            return res.json({

                success: true,

                forcedSwitch:
                    true
            });
        }


        if (
            player.action
        ) {

            return res
                .status(400)
                .json({
                    success: false,
                    message:
                        "You already selected an action this turn."
                });
        }


        // --------------------------------
        // MOVE
        // --------------------------------

        if (
            type === "move"
        ) {

            const moveIndex =
                Number(
                    req.body.moveIndex
                );


            const monster =
                getPvpActiveMonster(
                    player
                );


            const move =
                monster.moves[
                    moveIndex
                ];


            if (
                !Number.isInteger(
                    moveIndex
                ) ||
                !move ||
                move.pp <= 0
            ) {

                return res
                    .status(400)
                    .json({
                        success: false,
                        message:
                            "That move cannot be used."
                    });
            }


            player.action = {

                type:
                    "move",

                moveIndex:
                    moveIndex
            };


        // --------------------------------
        // SWITCH
        // --------------------------------

        } else if (
            type === "switch"
        ) {

            const teamIndex =
                Number(
                    req.body.teamIndex
                );


            const monster =
                player.team[
                    teamIndex
                ];


            if (
                !Number.isInteger(
                    teamIndex
                ) ||
                !monster ||
                monster.hp <= 0 ||
                teamIndex ===
                    player.activeIndex
            ) {

                return res
                    .status(400)
                    .json({
                        success: false,
                        message:
                            "That monster cannot be selected."
                    });
            }


            player.action = {

                type:
                    "switch",

                teamIndex:
                    teamIndex
            };


        // --------------------------------
        // ITEM
        // --------------------------------

        } else if (
            type === "item"
        ) {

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
                            "Invalid battle item."
                    });
            }


            if (
                !player.inventory[item] ||
                player.inventory[item] <= 0
            ) {

                return res
                    .status(400)
                    .json({
                        success: false,
                        message:
                            "You do not have that item."
                    });
            }


            if (
                item ===
                "potion"
            ) {

                const monster =
                    getPvpActiveMonster(
                        player
                    );


                if (
                    monster.hp >=
                    monster.maxHp
                ) {

                    return res
                        .status(400)
                        .json({
                            success: false,
                            message:
                                "Your monster already has full HP."
                        });
                }
            }


            player.action = {

                type:
                    "item",

                item:
                    item
            };


        } else {

            return res
                .status(400)
                .json({
                    success: false,
                    message:
                        "Invalid action."
                });
        }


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


==
// PVP FORFEIT
==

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
                    success: false,
                    message:
                        "Match not found."
                });
        }


        const accountId =
            req.session.accountId;


        if (
            match.status ===
            "waiting"
        ) {

            if (
                match.player1.accountId !==
                accountId
            ) {

                return res
                    .status(403)
                    .json({
                        success: false
                    });
            }


            match.status =
                "cancelled";

            match.message =
                "Match cancelled.";


            savePvpMatch(
                match
            );


            return res.json({

                success: true,

                result:
                    "cancelled"
            });
        }


        if (
            match.status !==
            "active"
        ) {

            return res.json({

                success: true,

                status:
                    match.status
            });
        }


        let winnerId;


        if (
            match.player1.accountId ===
            accountId
        ) {

            winnerId =
                match.player2.accountId;

        } else if (
            match.player2.accountId ===
            accountId
        ) {

            winnerId =
                match.player1.accountId;

        } else {

            return res
                .status(403)
                .json({
                    success: false
                });
        }


        finishPvpMatch(
            match,
            winnerId,
            accountId
        );


        match.message =
            "A player forfeited the battle.";


        savePvpMatch(
            match
        );


        res.json({

            success: true,

            result:
                "forfeit"
        });
    }
);


==
// LOGOUT
==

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


==
// PUBLIC WEBSITE
==

app.use(
    express.static(
        publicFolder
    )
);


==
// START SERVER
==

app.listen(
    PORT,
    () => {

        console.log(
            `Elemental Arena running on port ${PORT}`
        );
    }
);
