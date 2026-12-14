async function loadAccount() {

    const response =
        await fetch(
            "/api/account-details"
        );

    if (!response.ok) {

        window.location.href =
            "index.html";

        return;
    }

    const data =
        await response.json();

    document.getElementById(
        "username"
    ).textContent =
        data.username;

    document.getElementById(
        "starter"
    ).textContent =
        data.starter;

    document.getElementById(
        "wins"
    ).textContent =
        data.wins;

    document.getElementById(
        "losses"
    ).textContent =
        data.losses;

    document.getElementById(
        "rank"
    ).textContent =
        "#" + data.rank;

    document.getElementById(
        "currency"
    ).textContent =
        data.currency + " coins";
}


loadAccount();


document
    .getElementById("menuButton")
    .addEventListener(
        "click",
        () => {
            window.location.href =
                "menu.html";
        }
    );


document
    .getElementById("logoutButton")
    .addEventListener(
        "click",
        async () => {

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
