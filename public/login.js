const loginForm =
    document.getElementById("loginForm");

const usernameInput =
    document.getElementById("username");

const passwordInput =
    document.getElementById("password");

const rememberUsername =
    document.getElementById("rememberUsername");

const createAccountButton =
    document.getElementById("createAccountButton");


// Load remembered username
window.addEventListener(
    "load",
    () => {

        const remember =
            localStorage.getItem(
                "rememberUsername"
            );

        const savedUsername =
            localStorage.getItem(
                "savedUsername"
            );


        if (remember === "true") {

            rememberUsername.checked =
                true;

            if (savedUsername) {

                usernameInput.value =
                    savedUsername;
            }
        }
    }
);


// Login
loginForm.addEventListener(
    "submit",
    async (event) => {

        event.preventDefault();


        const username =
            usernameInput.value.trim();

        const password =
            passwordInput.value;


        try {

            const response =
                await fetch(
                    "/api/login",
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
                                    password
                            })
                    }
                );


            const data =
                await response.json();


            // Remember Username
            if (
                rememberUsername.checked
            ) {

                localStorage.setItem(
                    "rememberUsername",
                    "true"
                );

                localStorage.setItem(
                    "savedUsername",
                    username
                );

            } else {

                localStorage.setItem(
                    "rememberUsername",
                    "false"
                );

                localStorage.removeItem(
                    "savedUsername"
                );
            }


            if (!response.ok) {

                alert(data.message);

                return;
            }


            passwordInput.value = "";


            window.location.href =
                "menu.html";


        } catch (error) {

            alert(
                "Unable to connect to the server."
            );
        }
    }
);


// Stop remembering if unchecked
rememberUsername.addEventListener(
    "change",
    () => {

        if (
            !rememberUsername.checked
        ) {

            localStorage.setItem(
                "rememberUsername",
                "false"
            );

            localStorage.removeItem(
                "savedUsername"
            );
        }
    }
);


// Go to account creation
createAccountButton.addEventListener(
    "click",
    () => {

        window.location.href =
            "create.html";
    }
);
