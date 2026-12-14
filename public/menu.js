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


document
    .getElementById(
        "computerBattleButton"
    )
    .addEventListener(
        "click",
        () => {

            window.location.href =
                "battle.html?mode=computer";
        }
    );


document
    .getElementById(
        "pvpButton"
    )
    .addEventListener(
        "click",
        () => {

            window.location.href =
                "battle.html?mode=pvp";
        }
    );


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


// Main menu button simply stays here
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


// Logout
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
