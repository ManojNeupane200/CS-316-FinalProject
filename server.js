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


        const saved =
            saveAccountData(
                req.session.accountId,
                data
            );


        if (!saved) {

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


        const saved =
            saveAccountData(
                req.session.accountId,
                data
            );


        if (!saved) {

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



// BATTLE START DATA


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


        res.json({

            starter:
                data.starter,

            inventory:
                data.inventory,

            equippedTheme:
                data.equippedTheme
        });
    }
);



// RECORD BATTLE RESULT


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

            data.currency +=
                reward;

        } else {

            data.losses += 1;
        }


        const saved =
            saveAccountData(
                req.session.accountId,
                data
            );


        if (!saved) {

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



// USE BATTLE ITEM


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


        const saved =
            saveAccountData(
                req.session.accountId,
                data
            );


        if (!saved) {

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


        const saved =
            saveAccountData(
                req.session.accountId,
                data
            );


        if (!saved) {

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
