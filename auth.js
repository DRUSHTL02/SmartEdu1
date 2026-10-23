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
    async function hashPassword(password) {
        let encoder = new TextEncoder();
        let data = encoder.encode(password);
        let hashBuffer = await crypto.subtle.digest("SHA-256", data);
        let hashArray = Array.from(new Uint8Array(hashBuffer));
        let hashHex = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
        return hashHex;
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
    let hashedPassword = await hashPassword(password);
    let userData = {
        name: name,
        email: email,
        password: hashedPassword,
        role: role
    };
    let accounts = JSON.parse(localStorage.getItem("smarteduAccounts")) || [];
    let exists = accounts.find(acc => acc.email === email);
    if(exists){
        alert("Account already exists. Please login.");
        return;
    }

        accounts.push(userData);

        localStorage.setItem("smarteduAccounts", JSON.stringify(accounts));
        localStorage.setItem("smarteduUser", JSON.stringify(userData));

        window.location.href="dashboard.html";
    });

    let loginBtn = loginForm.querySelector(".login-btn-new");

    loginBtn.addEventListener("click", async function(e){

        e.preventDefault();

        let emailInput = loginForm.querySelector("input[type='email']").value;
        let passwordInput = loginForm.querySelector("input[type='password']").value;

        let accounts = JSON.parse(localStorage.getItem("smarteduAccounts")) || [];

        let hashedInput = await hashPassword(passwordInput);
        let savedUser = accounts.find(acc =>
            acc.email === emailInput && acc.password === hashedInput
        );

        if(savedUser){

            localStorage.setItem("smarteduUser", JSON.stringify(savedUser));
            window.location.href="dashboard.html";

        }else{
            alert("Invalid Email or Password");
        }
    });

});