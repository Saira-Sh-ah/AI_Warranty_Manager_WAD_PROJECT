
document.addEventListener("DOMContentLoaded", function () {

    var loginForm = document.getElementById("loginForm");
    var message = document.getElementById("loginMessage");

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        message.textContent = "Checking your login details...";

        var formData = new FormData(loginForm);

        var loginData = {
            email: formData.get("email"),
            password: formData.get("password")
        };

        try {

            var response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(loginData)
            });

            var result = await response.json();

            if (response.ok) {

                message.textContent = result.message;

                // Login successful: open dashboard
                window.location.href = "/dashboard.html";

            } else {

                message.textContent = result.message;

            }

        } catch (error) {

            console.error("Login error:", error);

            message.textContent =
                "Unable to connect to the server. Please try again.";

        }

    });

});
