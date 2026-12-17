document.addEventListener("DOMContentLoaded", async function(){
    let toast = document.getElementById("successToast");
    if(localStorage.getItem("showSuccessToast") === "true"){
        toast.classList.add("show");
        setTimeout(function(){
            toast.classList.remove("show");
        }, 3000);
        localStorage.removeItem("showSuccessToast");
    }
    let session = JSON.parse(localStorage.getItem("smarteduUser"));
    if(!session){
        window.location.href = "login.html";
        return;
    }
    let user = session.user ? session.user : session;

if (user.id) {
    try {
        const response = await fetch(
            `http://localhost:3000/api/students/${user.id}`
        );

        if (response.ok) {
            const dbUser = await response.json();

            localStorage.setItem("smarteduUser", JSON.stringify({
                ...dbUser,
                loginTime: session.loginTime
            }));

            user = dbUser;
        } else {
            alert("Unable to load student profile.");
        }

    } catch (error) {
        console.error("Profile loading error:", error);
    }
}

    if(session.loginTime){
        let oneHour = 60 * 60 * 1000;
        if(Date.now() - session.loginTime > oneHour){
            localStorage.removeItem("smarteduUser");
            alert("Session expired. Please login again.");
            window.location.href = "login.html";
            return;
        }
    }
    document.getElementById("userWelcome").innerText = "Hello, " + user.name;
    let badge = document.getElementById("roleBadge");
    badge.classList.add("role-" + user.role.toLowerCase());
    badge.innerText = user.role;
    let studentCard = document.getElementById("studentCard");
    let tutorCard   = document.getElementById("tutorCard");
    let role = (user.role || "").toLowerCase();
    if(role === "tutor"){
        studentCard.style.display="none";
    }
    if(role === "parent"){
        studentCard.style.display="none";
        tutorCard.style.display="none";
    }
    
let enrollments = [];

try {
    const response = await fetch(
        `http://localhost:3000/api/enrollments/${user.id}`
    );

    if (!response.ok) {
        throw new Error("Unable to fetch enrollments");
    }

    enrollments = await response.json();

    enrollments = enrollments.map(function(e) {
        return {
            ...e,
            subjects: typeof e.subjects === "string"
                ? JSON.parse(e.subjects)
                : e.subjects
        };
    });

} catch (error) {
    console.error("Enrollment loading error:", error);
}

let countEl = document.getElementById("activeCount");

if (countEl) {
    countEl.innerText = enrollments.length;
}

let container = document.getElementById("enrollmentContainer");
let emptyState = document.getElementById("emptyState");

if (container) {
    let oldCards = container.querySelectorAll(".enroll-card");
    oldCards.forEach(c => c.remove());

    if (enrollments.length === 0) {
        container.style.display = "block";
        emptyState.style.display = "block";
    } else {
        container.style.display = "grid";
        emptyState.style.display = "none";

        enrollments.forEach(function(e) {
            let card = document.createElement("div");
            card.className = "enroll-card";

            card.innerHTML = `
                <div class="enroll-top">
                    <span class="type-badge">${e.type}</span>
                    <span class="fee">₹${Number(e.fee).toLocaleString("en-IN")}</span>
                </div>

                <h3>${e.class}th Standard</h3>
                <p><b>Board:</b> ${e.board}</p>
                <p><b>Subjects:</b> ${e.subjects.join(", ")}</p>

                <span class="status active">active</span>
            `;

            container.appendChild(card);
        });
    }
}

        let enrollBtn = document.querySelector(".enroll-btn");
        if(enrollBtn){
            enrollBtn.onclick = function(){

                localStorage.removeItem("selectedClass");
                localStorage.removeItem("selectedBoard");
                localStorage.removeItem("selectedSubjects");
                localStorage.removeItem("selectedType");
                localStorage.removeItem("totalFee");
                window.location.href = "enroll.html";
            };
        }
        let getStartBtn = document.querySelector(".get-started-btn");
        if(getStartBtn){
            getStartBtn.onclick = function(){

                localStorage.removeItem("selectedClass");
                localStorage.removeItem("selectedBoard");
                localStorage.removeItem("selectedSubjects");
                localStorage.removeItem("selectedType");
                localStorage.removeItem("totalFee");

                window.location.href = "enroll.html";
            };
        }
        let logoutBtn = document.getElementById("logoutBtn");
        if(logoutBtn){
            logoutBtn.onclick = function(){
                // remove current session only
                localStorage.clear();
                // go back to login page
                window.location.href = "login.html";
            };
        }
            /* ================= AI TUTOR ================= */
        let aiCard = document.getElementById("aiCard");
    let aiModal = document.getElementById("aiModal");
    let closeAi = document.getElementById("closeAi");
    let sendBtn = document.getElementById("aiSend");
    let input = document.getElementById("aiInput");
    let chatArea = document.getElementById("chatArea");

    if(aiCard){
        aiCard.onclick = function(){
            aiModal.style.display = "flex";
        };
    }

    if(closeAi){
        closeAi.onclick = function(){
            aiModal.style.display = "none";
        };
    }

    if(sendBtn){
        sendBtn.onclick = sendMessage;
    }

    function sendMessage(){

        let question = input.value.trim();
        if(!question) return;

        addMessage(question,"user");
        input.value = "";

        let reply = generateReply(question);

        setTimeout(function(){
            addMessage(reply,"ai");
        },500);
    }

    function addMessage(text,type){

        let empty = document.querySelector(".ai-empty");
        if(empty) empty.remove();

        let div = document.createElement("div");
        div.className = type === "user" ? "user-msg" : "ai-msg";
        div.innerText = text;

        chatArea.appendChild(div);
        chatArea.scrollTop = chatArea.scrollHeight;
    }

    function generateReply(question){

        question = question.toLowerCase();

        if(question.includes("math"))
            return "Mathematics involves numbers and problem solving. Which chapter do you need help with?";

        if(question.includes("science"))
            return "Science explains how the world works. Tell me the topic and I will simplify it for you.";

        if(question.includes("algebra"))
            return "Algebra uses variables and equations. Would you like a solved example?";

        if(question.includes("photosynthesis"))
            return "Photosynthesis is the process by which plants make food using sunlight.";

        return "That's a great question! Let me explain it in a simple way.";
    }
    window.addEventListener("keydown", function(e){
    if(e.key === "Escape"){
        aiModal.style.display = "none";
    }
    });
});
