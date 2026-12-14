async function loadInventory() {

    const response =
        await fetch(
            "/api/inventory"
        );

    if (!response.ok) {

        window.location.href =
            "index.html";

        return;
    }

    const data =
        await response.json();


    const creatureList =
        document.getElementById(
            "creatureList"
        );

    creatureList.innerHTML = "";


    data.ownedCreatures.forEach(
        creature => {

            const item =
                document.createElement(
                    "p"
                );

            item.textContent =
                creature;

            creatureList.appendChild(
                item
            );
        }
    );


    document.getElementById(
        "potionCount"
    ).textContent =
        data.inventory.potion || 0;


    document.getElementById(
        "speedBoostCount"
    ).textContent =
        data.inventory.speedBoost || 0;


    const themeList =
        document.getElementById(
            "themeList"
        );


    themeList.innerHTML = "";


    data.ownedThemes.forEach(
        theme => {

            const button =
                document.createElement(
                    "button"
                );


            button.textContent =
                theme ===
                data.equippedTheme
                    ? theme +
                      " (Equipped)"
                    : "Equip " +
                      theme;


            button.addEventListener(
                "click",
                async () => {

                    const response =
                        await fetch(
                            "/api/equip-theme",
                            {
                                method:
                                    "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body:
                                    JSON.stringify({
                                        theme:
                                            theme
                                    })
                            }
                        );


                    const result =
                        await response.json();


                    if (
                        !response.ok
                    ) {

                        alert(
                            result.message
                        );

                        return;
                    }


                    loadInventory();
                }
            );


            themeList.appendChild(
                button
            );
        }
    );
}


loadInventory();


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
