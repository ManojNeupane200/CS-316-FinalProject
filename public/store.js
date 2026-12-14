async function loadStore() {

    const response =
        await fetch(
            "/api/store"
        );

    if (!response.ok) {

        window.location.href =
            "index.html";

        return;
    }

    const data =
        await response.json();


    document.getElementById(
        "currency"
    ).textContent =
        data.currency;
}


loadStore();


document
    .querySelectorAll(
        "[data-item]"
    )
    .forEach(
        button => {

            button.addEventListener(
                "click",
                async () => {

                    const item =
                        button.dataset.item;


                    const response =
                        await fetch(
                            "/api/buy",
                            {
                                method:
                                    "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body:
                                    JSON.stringify({
                                        item:
                                            item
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


                    alert(
                        "Purchase successful!"
                    );


                    loadStore();
                }
            );
        }
    );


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
