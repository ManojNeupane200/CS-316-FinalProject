const createAccountForm =
    document.getElementById(
        "createAccountForm"
    );

const usernameInput =
    document.getElementById(
        "newUsername"
    );

const passwordInput =
    document.getElementById(
        "newPassword"
    );

const backButton =
    document.getElementById(
        "backButton"
    );


createAccountForm.addEventListener(
    "submit",
    async (event) => {

        event.preventDefault();


        const username =
            usernameInput.value.trim();

        const password =
            passwordInput.value;


        const starterInput =
            document.querySelector(
                'input[name="starter"]:checked'
            );


        if (
            username === "" ||
            password === "" ||
            !starterInput
        ) {

            alert(
                "Please enter a username, password, and choose a starter."
            );

            return;
        }


        try {

            const response =
                await fetch(
                    "/api/create-account",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify({

                                username:
                                    username,

                                password:
                                    password,

                                starter:
                                    starterInput.value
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
                "Account created! Welcome to Elemental Arena."
            );


            window.location.href =
                "menu.html";


        } catch (error) {

            alert(
                "Unable to create account."
            );
        }
    }
);


backButton.addEventListener(
    "click",
    () => {

        window.location.href =
            "index.html";
    }
);
