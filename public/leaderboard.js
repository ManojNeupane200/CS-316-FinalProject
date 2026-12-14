async function loadLeaderboard() {

    const response =
        await fetch(
            "/api/leaderboard"
        );

    if (!response.ok) {

        window.location.href =
            "index.html";

        return;
    }

    const data =
        await response.json();

    const body =
        document.getElementById(
            "leaderboardBody"
        );

    body.innerHTML = "";


    data.forEach(
        (account, index) => {

            const row =
                document.createElement(
                    "tr"
                );

            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${account.username}</td>
                <td>${account.wins}</td>
            `;

            body.appendChild(
                row
            );
        }
    );
}


loadLeaderboard();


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
