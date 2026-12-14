const welcomeText =
    document.getElementById(
        "welcomeText"
    );


async function checkLogin() {

    try {

        const response =
            await fetch(
                "/api/session"
            );


        const data =
            await response.json();


        if (!data.loggedIn) {

            window.location.href =
                "index.html";

            return;
        }


        welcomeText.textContent =
            "Welcome, " +
            data.username +
            "!";


    } catch (error) {

        window.location.href =
            "index.html";
    }
}


checkLogin();


// --------------------------------
// COMPUTER BATTLE
// --------------------------------

document
    .getElementById(
        "computerBattleButton"
    )
    .addEventListener(
        "click",
        () => {

            window.location.href =
                "battle.html";
        }
    );


// --------------------------------
// PVP BATTLE
// --------------------------------

document
    .getElementById(
        "pvpButton"
    )
    .addEventListener(
        "click",
        () => {

            window.location.href =
                "pvp.html";
        }
    );


// --------------------------------
// LEADERBOARD
// --------------------------------

document
    .getElementById(
        "leaderboardButton"
    )
    .addEventListener(
        "click",
        () => {

            window.location.href =
                "leaderboard.html";
        }
    );


// --------------------------------
// ACCOUNT DETAILS
// --------------------------------

document
    .getElementById(
        "accountButton"
    )
    .addEventListener(
        "click",
        () => {

            window.location.href =
                "account.html";
        }
    );


// --------------------------------
// INVENTORY
// --------------------------------

document
    .getElementById(
        "inventoryButton"
    )
    .addEventListener(
        "click",
        () => {

            window.location.href =
                "inventory.html";
        }
    );


// --------------------------------
// STORE
// --------------------------------

document
    .getElementById(
        "storeButton"
    )
    .addEventListener(
        "click",
        () => {

            window.location.href =
                "store.html";
        }
    );


// --------------------------------
// MAIN MENU
// --------------------------------

document
    .getElementById(
        "menuButton"
    )
    .addEventListener(
        "click",
        () => {

            window.location.href =
                "menu.html";
        }
    );


// --------------------------------
// LOGOUT
// --------------------------------

document
    .getElementById(
        "logoutButton"
    )
    .addEventListener(
        "click",
        async () => {

            try {

                const response =
                    await fetch(
                        "/api/logout",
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

                    return;
                }


                window.location.href =
                    "index.html";


            } catch (error) {

                alert(
                    "Could not save your account. Logout cancelled."
                );
            }
        }
    );
