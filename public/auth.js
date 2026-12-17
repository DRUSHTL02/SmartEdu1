document.addEventListener("DOMContentLoaded", function(){

    let params = new URLSearchParams(window.location.search);
    let mode = params.get("mode");

    let loginForm = document.getElementById("loginForm");
    let registerForm = document.getElementById("registerForm");

    if(mode === "register"){
        loginForm.style.display = "none";
        registerForm.style.display = "block";
    }else{
        loginForm.style.display = "block";
        registerForm.style.display = "none";
    }

    let registerBtn = registerForm.querySelector(".login-btn-new");
    registerBtn.addEventListener("click", async function(e){

        e.preventDefault();

        let name = registerForm.querySelector("input[type='text']").value;
        let email = registerForm.querySelector("input[type='email']").value;
        let password = registerForm.querySelector("input[type='password']").value;
        let role = document.getElementById("userRole").value;
        if(name.trim() === "" || email.trim() === "" || password.trim() === ""){
        alert("All fields are required.");
        return;
    }

    let emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if(!emailPattern.test(email)){
        alert("Enter a valid email address.");
        return;
    }

    if(password.length < 8){
        alert("Password must be at least 8 characters.");
        return;
    }
    let userData = {
    name: name,
    email: email,
    password: password,
    role: role
};
    
try {
    const response = await fetch("http://localhost:3000/api/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(userData)
    });

    const result = await response.json();

    if (!response.ok) {
        alert(result.message);
        return;
    }

   localStorage.setItem("smarteduUser", JSON.stringify({
    id: result.studentId,
    name: name,
    email: email,
    role: role,
    loginTime: Date.now()
}));

    alert("Registration successful!");

    window.location.href = "dashboard.html";

} catch (error) {
    alert("Unable to connect to server. Please try again.");
    console.error(error);
}

    });

    
let loginBtn = loginForm.querySelector(".login-btn-new");

loginBtn.addEventListener("click", async function(e) {

    e.preventDefault();

    let emailInput = loginForm.querySelector("input[type='email']").value;
    let passwordInput = loginForm.querySelector("input[type='password']").value;

    if (emailInput.trim() === "" || passwordInput === "") {
        alert("All fields are required.");
        return;
    }

    try {

        const response = await fetch("http://localhost:3000/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: emailInput,
                password: passwordInput
            })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message);
            return;
        }

        localStorage.setItem("smarteduUser", JSON.stringify({
    ...result.user,
    loginTime: Date.now()
}));

        alert("Login successful!");

        window.location.href = "dashboard.html";

    } catch (error) {
        alert("Unable to connect to server. Please try again.");
        console.error(error);
    }

});


});