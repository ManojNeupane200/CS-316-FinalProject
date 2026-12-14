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


    return JSON.parse(
        fs.readFileSync(
            filePath,
            "utf8"
        )
    );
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


    fs.writeFileSync(
        filePath,
        JSON.stringify(
            data,
            null,
            2
        )
    );


    return true;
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


        // Automatically log in
        // after account creation.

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


// LOGOUT

app.post(
    "/api/logout",
    requireLogin,
    (req, res) => {

        /*
            Verify that account data can
            still be read before destroying
            the session.
        */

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
