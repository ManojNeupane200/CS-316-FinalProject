let inventoryData =
    null;


const creatureIcons = {

    Emberfox:
        "🔥",

    Aquafin:
        "💧",

    Mossling:
        "🌿"
};


async function loadInventory() {

    try {

        const response =
            await fetch(
                "/api/inventory"
            );


        if (!response.ok) {

            window.location.href =
                "index.html";

            return;
        }


        inventoryData =
            await response.json();


        renderInventory();


    } catch (error) {

        alert(
            "Inventory could not be loaded."
        );
    }
}


// ============================================================
// RENDER INVENTORY
// ============================================================

function renderInventory() {

    if (!inventoryData) {
        return;
    }


    renderTeamSelection();

    renderOwnedCreatures();

    renderItems();

    renderThemes();


    if (
        inventoryData.equippedTheme ===
        "darkTheme"
    ) {

        document.body.classList.add(
            "dark-theme"
        );

    } else {

        document.body.classList.remove(
            "dark-theme"
        );
    }
}


// ============================================================
// TEAM SELECTION
// ============================================================

function renderTeamSelection() {

    const container =
        document.getElementById(
            "teamSelection"
        );


    container.innerHTML =
        "";


    inventoryData.ownedCreatures.forEach(
        creature => {

            const label =
                document.createElement(
                    "label"
                );


            label.className =
                "team-select-option";


            const checkbox =
                document.createElement(
                    "input"
                );


            checkbox.type =
                "checkbox";

            checkbox.value =
                creature;

            checkbox.name =
                "battleTeam";


            if (
                inventoryData.team.includes(
                    creature
                )
            ) {

                checkbox.checked =
                    true;
            }


            /*
                Starter cannot be removed.
            */

            if (
                creature ===
                inventoryData.starter
            ) {

                checkbox.checked =
                    true;

                checkbox.disabled =
                    true;
            }


            const text =
                document.createElement(
                    "span"
                );


            text.textContent =
                (
                    creatureIcons[
                        creature
                    ] || "⭐"
                ) +
                " " +
                creature +
                (
                    creature ===
                    inventoryData.starter
                        ? " — Starter"
                        : ""
                );


            label.appendChild(
                checkbox
            );


            label.appendChild(
                text
            );


            container.appendChild(
                label
            );
        }
    );
}


// ============================================================
// OWNED CREATURES
// ============================================================

function renderOwnedCreatures() {

    const container =
        document.getElementById(
            "creatureList"
        );


    container.innerHTML =
        "";


    inventoryData.ownedCreatures.forEach(
        creature => {

            const item =
                document.createElement(
                    "div"
                );


            item.className =
                "inventory-creature";


            item.innerHTML = `

                <span class="inventory-creature-icon">
                    ${
                        creatureIcons[
                            creature
                        ] || "⭐"
                    }
                </span>

                <strong>
                    ${creature}
                </strong>

                ${
                    creature ===
                    inventoryData.starter

                        ? "<span>Starter</span>"

                        : "<span>Owned</span>"
                }
            `;


            container.appendChild(
                item
            );
        }
    );
}


// ============================================================
// ITEMS
// ============================================================

function renderItems() {

    document
        .getElementById(
            "potionCount"
        )
        .textContent =
            inventoryData
                .inventory
                .potion || 0;


    document
        .getElementById(
            "speedBoostCount"
        )
        .textContent =
            inventoryData
                .inventory
                .speedBoost || 0;
}


// ============================================================
// THEMES
// ============================================================

function renderThemes() {

    const container =
        document.getElementById(
            "themeList"
        );


    container.innerHTML =
        "";


    inventoryData.ownedThemes.forEach(
        theme => {

            const row =
                document.createElement(
                    "div"
                );


            row.className =
                "theme-row";


            const name =
                document.createElement(
                    "span"
                );


            name.textContent =
                theme === "default"
                    ? "Default Theme"
                    : "Dark Theme";


            const button =
                document.createElement(
                    "button"
                );


            button.className =
                "small-button";


            if (
                inventoryData
                    .equippedTheme ===
                theme
            ) {

                button.textContent =
                    "Equipped";

                button.disabled =
                    true;

            } else {

                button.textContent =
                    "Equip";


                button.addEventListener(
                    "click",
                    () => {

                        equipTheme(
                            theme
                        );
                    }
                );
            }


            row.appendChild(
                name
            );


            row.appendChild(
                button
            );


            container.appendChild(
                row
            );
        }
    );
}


// ============================================================
// SAVE TEAM
// ============================================================

document
    .getElementById(
        "saveTeamButton"
    )
    .addEventListener(
        "click",
        async () => {

            const checked =
                document
                    .querySelectorAll(
                        'input[name="battleTeam"]:checked'
                    );


            const team =
                Array.from(
                    checked
                ).map(
                    checkbox =>
                        checkbox.value
                );


            /*
                Disabled starter checkbox
                is still included because
                checked inputs are selected.
            */


            if (
                team.length > 3
            ) {

                alert(
                    "You can only have 3 monsters on your team."
                );

                return;
            }


            if (
                !team.includes(
                    inventoryData.starter
                )
            ) {

                alert(
                    "Your starter must stay on your team."
                );

                return;
            }


            try {

                const response =
                    await fetch(
                        "/api/team",
                        {

                            method:
                                "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify({
                                    team:
                                        team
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


                inventoryData.team =
                    data.team;


                document
                    .getElementById(
                        "teamMessage"
                    )
                    .textContent =
                        "Battle team saved!";


                renderTeamSelection();


            } catch (error) {

                alert(
                    "Your battle team could not be saved."
                );
            }
        }
    );


// ============================================================
// EQUIP THEME
// ============================================================

async function equipTheme(theme) {

    try {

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


        const data =
            await response.json();


        if (!response.ok) {

            alert(
                data.message
            );

            return;
        }


        inventoryData.equippedTheme =
            theme;


        renderInventory();


    } catch (error) {

        alert(
            "Theme could not be equipped."
        );
    }
}


// ============================================================
// MENU
// ============================================================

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


// ============================================================
// LOGOUT
// ============================================================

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
                    "Account could not be saved. Logout cancelled."
                );
            }
        }
    );


loadInventory();
