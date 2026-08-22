// =====================================
// WORKS / HOMEWORK SYSTEM
// =====================================

let works =
    JSON.parse(localStorage.getItem("works")) || [];


function saveWorks() {
    localStorage.setItem(
        "works",
        JSON.stringify(works)
    );
}


function addWork() {
    const subjectElement =
        document.getElementById("subject");

    const workInputElement =
        document.getElementById("workInput");

    const dueDateElement =
        document.getElementById("dueDate");

    if (
        !subjectElement ||
        !workInputElement ||
        !dueDateElement
    ) {
        return;
    }

    const subject =
        subjectElement.value;

    const workInput =
        workInputElement.value.trim();

    const dueDate =
        dueDateElement.value;


    if (
        subject === "" ||
        workInput === ""
    ) {
        alert(
            "Please select a subject and enter your work."
        );

        return;
    }


    const newWork = {
        id: Date.now(),
        subject: subject,
        task: workInput,
        dueDate: dueDate,
        completed: false
    };


    works.push(newWork);

    saveWorks();


    subjectElement.value = "";
    workInputElement.value = "";
    dueDateElement.value = "";


    displayWorks();
}


function toggleWork(id) {
    const work =
        works.find(
            work => work.id === id
        );

    if (!work) return;


    work.completed =
        !work.completed;


    saveWorks();

    displayWorks();
}


function deleteWork(id) {
    const confirmed =
        confirm(
            "Are you sure you want to delete this work?"
        );

    if (!confirmed) return;


    works =
        works.filter(
            work => work.id !== id
        );


    saveWorks();

    displayWorks();
}


function displayWorks() {
    const pendingList =
        document.getElementById("pendingList");

    const completedList =
        document.getElementById("completedList");


    if (
        !pendingList ||
        !completedList
    ) {
        return;
    }


    const filterElement =
        document.getElementById("filterSubject");


    const selectedSubject =
        filterElement
            ? filterElement.value
            : "All";


    pendingList.innerHTML = "";
    completedList.innerHTML = "";


    let filteredWorks = works;


    if (selectedSubject !== "All") {
        filteredWorks =
            works.filter(
                work =>
                    work.subject === selectedSubject
            );
    }


    const pendingWorks =
        filteredWorks.filter(
            work => !work.completed
        );


    const completedWorks =
        filteredWorks.filter(
            work => work.completed
        );


    if (pendingWorks.length === 0) {
        pendingList.innerHTML =
            "<p>No pending works 🎉</p>";
    }


    pendingWorks.forEach(function (work) {
        pendingList.innerHTML += `
            <div class="work-card">

                <h3>
                    ${escapeHTML(work.subject)}
                </h3>

                <p>
                    ${escapeHTML(work.task)}
                </p>

                <p>
                    📅 Due:
                    ${escapeHTML(
                        work.dueDate ||
                        "No due date"
                    )}
                </p>

                <button
                    onclick="toggleWork(${work.id})"
                >
                    ✅ Complete
                </button>

                <button
                    onclick="deleteWork(${work.id})"
                >
                    🗑 Delete
                </button>

            </div>
        `;
    });


    if (completedWorks.length === 0) {
        completedList.innerHTML =
            "<p>No completed works yet.</p>";
    }


    completedWorks.forEach(function (work) {
        completedList.innerHTML += `
            <div class="work-card completed">

                <h3>
                    ${escapeHTML(work.subject)}
                </h3>

                <p>
                    ${escapeHTML(work.task)}
                </p>

                <p>
                    📅 Due:
                    ${escapeHTML(
                        work.dueDate ||
                        "No due date"
                    )}
                </p>

                <button
                    onclick="toggleWork(${work.id})"
                >
                    ↩ Mark Pending
                </button>

                <button
                    onclick="deleteWork(${work.id})"
                >
                    🗑 Delete
                </button>

            </div>
        `;
    });
}


displayWorks();


// =====================================
// COLLEGE DATA
// =====================================

let collegeProfile =
    JSON.parse(
        localStorage.getItem("collegeProfile")
    ) || {};


let facultyData =
    JSON.parse(
        localStorage.getItem("facultyData")
    ) || [];


let contactData =
    JSON.parse(
        localStorage.getItem("contactData")
    ) || [];


let examData =
    JSON.parse(
        localStorage.getItem("examData")
    ) || [];


let feeData =
    JSON.parse(
        localStorage.getItem("feeData")
    ) || [];


let noticeData =
    JSON.parse(
        localStorage.getItem("noticeData")
    ) || [];


// =====================================
// COLLEGE PROFILE
// =====================================

function saveCollegeProfile() {
    const collegeName =
        document.getElementById(
            "collegeNameInput"
        );

    const course =
        document.getElementById(
            "courseInput"
        );

    const branch =
        document.getElementById(
            "branchInput"
        );

    const semester =
        document.getElementById(
            "semesterInput"
        );

    const hallTicket =
        document.getElementById(
            "hallTicketInput"
        );


    if (
        !collegeName ||
        !course ||
        !branch ||
        !semester ||
        !hallTicket
    ) {
        return;
    }


    collegeProfile = {
        collegeName:
            collegeName.value.trim(),

        course:
            course.value.trim(),

        branch:
            branch.value.trim(),

        semester:
            semester.value.trim(),

        hallTicket:
            hallTicket.value.trim()
    };


    localStorage.setItem(
        "collegeProfile",
        JSON.stringify(collegeProfile)
    );


    displayCollegeProfile();
}


function displayCollegeProfile() {
    const display =
        document.getElementById(
            "profileDisplay"
        );

    if (!display) return;


    if (!collegeProfile.collegeName) {
        display.innerHTML =
            "<p>No profile added yet.</p>";

        return;
    }


    display.innerHTML = `
        <hr>

        <p>
            <b>College:</b>
            ${escapeHTML(
                collegeProfile.collegeName
            )}
        </p>

        <p>
            <b>Course:</b>
            ${escapeHTML(
                collegeProfile.course
            )}
        </p>

        <p>
            <b>Branch:</b>
            ${escapeHTML(
                collegeProfile.branch
            )}
        </p>

        <p>
            <b>Semester:</b>
            ${escapeHTML(
                collegeProfile.semester
            )}
        </p>

        <p>
            <b>Hall Ticket:</b>
            ${escapeHTML(
                collegeProfile.hallTicket
            )}
        </p>
    `;
}


// =====================================
// FACULTY
// =====================================

function addFaculty() {
    const subject =
        document.getElementById(
            "facultySubject"
        );

    const name =
        document.getElementById(
            "facultyName"
        );


    if (!subject || !name) return;


    if (
        subject.value.trim() === "" ||
        name.value.trim() === ""
    ) {
        alert(
            "Please enter subject and teacher name."
        );

        return;
    }


    facultyData.push({
        id: Date.now(),
        subject:
            subject.value.trim(),
        name:
            name.value.trim()
    });


    localStorage.setItem(
        "facultyData",
        JSON.stringify(facultyData)
    );


    subject.value = "";
    name.value = "";


    displayFaculty();
}


function deleteFaculty(id) {
    facultyData =
        facultyData.filter(
            item => item.id !== id
        );


    localStorage.setItem(
        "facultyData",
        JSON.stringify(facultyData)
    );


    displayFaculty();
}


function displayFaculty() {
    const list =
        document.getElementById(
            "facultyList"
        );

    if (!list) return;


    list.innerHTML = "";


    if (facultyData.length === 0) {
        list.innerHTML =
            "<p>No faculty added yet.</p>";

        return;
    }


    facultyData.forEach(function (item) {
        list.innerHTML += `
            <div class="data-card">

                <b>
                    ${escapeHTML(item.subject)}
                </b>

                <p>
                    👩‍🏫
                    ${escapeHTML(item.name)}
                </p>

                <button
                    onclick="deleteFaculty(${item.id})"
                >
                    🗑 Delete
                </button>

            </div>
        `;
    });
}


// =====================================
// CONTACTS
// =====================================

function addContact() {
    const name =
        document.getElementById(
            "contactName"
        );

    const number =
        document.getElementById(
            "contactNumber"
        );


    if (!name || !number) return;


    if (
        name.value.trim() === "" ||
        number.value.trim() === ""
    ) {
        alert(
            "Please enter name and phone number."
        );

        return;
    }


    contactData.push({
        id: Date.now(),
        name:
            name.value.trim(),
        number:
            number.value.trim()
    });


    localStorage.setItem(
        "contactData",
        JSON.stringify(contactData)
    );


    name.value = "";
    number.value = "";


    displayContacts();
}


function deleteContact(id) {
    contactData =
        contactData.filter(
            item => item.id !== id
        );


    localStorage.setItem(
        "contactData",
        JSON.stringify(contactData)
    );


    displayContacts();
}


function displayContacts() {
    const list =
        document.getElementById(
            "contactList"
        );

    if (!list) return;


    list.innerHTML = "";


    if (contactData.length === 0) {
        list.innerHTML =
            "<p>No contacts added yet.</p>";

        return;
    }


    contactData.forEach(function (item) {
        list.innerHTML += `
            <div class="data-card">

                <b>
                    ${escapeHTML(item.name)}
                </b>

                <p>
                    📞
                    ${escapeHTML(item.number)}
                </p>

                <button
                    onclick="deleteContact(${item.id})"
                >
                    🗑 Delete
                </button>

            </div>
        `;
    });
}


// =====================================
// EXAMS
// =====================================

function addExam() {
    const subject =
        document.getElementById(
            "examSubject"
        );

    const date =
        document.getElementById(
            "examDate"
        );


    if (!subject || !date) return;


    if (
        subject.value.trim() === "" ||
        date.value === ""
    ) {
        alert(
            "Please enter exam subject and date."
        );

        return;
    }


    examData.push({
        id: Date.now(),
        subject:
            subject.value.trim(),
        date:
            date.value
    });


    localStorage.setItem(
        "examData",
        JSON.stringify(examData)
    );


    subject.value = "";
    date.value = "";


    displayExams();
}


function deleteExam(id) {
    examData =
        examData.filter(
            item => item.id !== id
        );


    localStorage.setItem(
        "examData",
        JSON.stringify(examData)
    );


    displayExams();
}


function displayExams() {
    const list =
        document.getElementById(
            "examList"
        );

    if (!list) return;


    list.innerHTML = "";


    if (examData.length === 0) {
        list.innerHTML =
            "<p>No exams added yet.</p>";

        return;
    }


    examData.forEach(function (item) {
        list.innerHTML += `
            <div class="data-card">

                <b>
                    ${escapeHTML(item.subject)}
                </b>

                <p>
                    📅
                    ${escapeHTML(item.date)}
                </p>

                <button
                    onclick="deleteExam(${item.id})"
                >
                    🗑 Delete
                </button>

            </div>
        `;
    });
}


// =====================================
// FEES
// =====================================

function addFee() {
    const name =
        document.getElementById(
            "feeName"
        );

    const amount =
        document.getElementById(
            "feeAmount"
        );

    const status =
        document.getElementById(
            "feeStatus"
        );


    if (
        !name ||
        !amount ||
        !status
    ) {
        return;
    }


    if (
        name.value.trim() === "" ||
        amount.value === ""
    ) {
        alert(
            "Please enter fee details."
        );

        return;
    }


    feeData.push({
        id: Date.now(),
        name:
            name.value.trim(),
        amount:
            amount.value,
        status:
            status.value
    });


    localStorage.setItem(
        "feeData",
        JSON.stringify(feeData)
    );


    name.value = "";
    amount.value = "";


    displayFees();
}


function deleteFee(id) {
    feeData =
        feeData.filter(
            item => item.id !== id
        );


    localStorage.setItem(
        "feeData",
        JSON.stringify(feeData)
    );


    displayFees();
}


function displayFees() {
    const list =
        document.getElementById(
            "feeList"
        );

    if (!list) return;


    list.innerHTML = "";


    if (feeData.length === 0) {
        list.innerHTML =
            "<p>No fee records added yet.</p>";

        return;
    }


    feeData.forEach(function (item) {
        list.innerHTML += `
            <div class="data-card">

                <b>
                    ${escapeHTML(item.name)}
                </b>

                <p>
                    💰 ₹${escapeHTML(item.amount)}
                </p>

                <p>
                    Status:
                    ${escapeHTML(item.status)}
                </p>

                <button
                    onclick="deleteFee(${item.id})"
                >
                    🗑 Delete
                </button>

            </div>
        `;
    });
}


// =====================================
// NOTICES
// =====================================

function addNotice() {
    const notice =
        document.getElementById(
            "noticeInput"
        );

    if (!notice) return;


    if (
        notice.value.trim() === ""
    ) {
        alert(
            "Please enter a notice."
        );

        return;
    }


    noticeData.push({
        id: Date.now(),
        text:
            notice.value.trim()
    });


    localStorage.setItem(
        "noticeData",
        JSON.stringify(noticeData)
    );


    notice.value = "";


    displayNotices();
}


function deleteNotice(id) {
    noticeData =
        noticeData.filter(
            item => item.id !== id
        );


    localStorage.setItem(
        "noticeData",
        JSON.stringify(noticeData)
    );


    displayNotices();
}


function displayNotices() {
    const list =
        document.getElementById(
            "noticeList"
        );

    if (!list) return;


    list.innerHTML = "";


    if (noticeData.length === 0) {
        list.innerHTML =
            "<p>No notices added yet.</p>";

        return;
    }


    noticeData.forEach(function (item) {
        list.innerHTML += `
            <div class="data-card">

                <p>
                    📢
                    ${escapeHTML(item.text)}
                </p>

                <button
                    onclick="deleteNotice(${item.id})"
                >
                    🗑 Delete
                </button>

            </div>
        `;
    });
}


// =====================================
// LOAD COLLEGE DATA
// =====================================

displayCollegeProfile();
displayFaculty();
displayContacts();
displayExams();
displayFees();
displayNotices();


// =====================================
// GOALS
// =====================================

let goals =
    JSON.parse(
        localStorage.getItem("goals")
    ) || [];


function saveGoals() {
    localStorage.setItem(
        "goals",
        JSON.stringify(goals)
    );
}


function addGoal() {
    const goalInput =
        document.getElementById(
            "goalInput"
        );

    const goalDate =
        document.getElementById(
            "goalDate"
        );

    const goalPriority =
        document.getElementById(
            "goalPriority"
        );


    if (
        !goalInput ||
        !goalDate ||
        !goalPriority
    ) {
        return;
    }


    const goalText =
        goalInput.value.trim();


    if (goalText === "") {
        alert(
            "Please enter a goal."
        );

        return;
    }


    goals.push({
        id: Date.now(),
        text: goalText,
        date: goalDate.value,
        priority: goalPriority.value,
        completed: false
    });

    saveGoals();

    goalInput.value = "";
    goalDate.value = "";
    goalPriority.value = "High";

    displayGoals();
}


function toggleGoal(id) {

    const goal = goals.find(goal => goal.id === id);

    if (goal) {
        goal.completed = !goal.completed;
        saveGoals();
        displayGoals();
    }
}


function deleteGoal(id) {

    goals = goals.filter(goal => goal.id !== id);

    saveGoals();
    displayGoals();
}


function displayGoals() {

    const activeGoals =
        document.getElementById("activeGoals");

    const completedGoals =
        document.getElementById("completedGoals");

    // Stop if we are not on Goals page
    if (!activeGoals || !completedGoals) return;

    activeGoals.innerHTML = "";
    completedGoals.innerHTML = "";

    const active = goals.filter(
        goal => !goal.completed
    );

    const completed = goals.filter(
        goal => goal.completed
    );

    if (active.length === 0) {
        activeGoals.innerHTML =
            "<p>No active goals yet. Add your first goal! 🎯</p>";
    }

    active.forEach(goal => {

        activeGoals.innerHTML += `
            <div class="goal-card">

                <h3>🎯 ${goal.text}</h3>

                <p>📅 Target: ${
                    goal.date || "No target date"
                }</p>

                <p>Priority: ${goal.priority}</p>

                <button onclick="toggleGoal(${goal.id})">
                    ✅ Complete
                </button>

                <button onclick="deleteGoal(${goal.id})">
                    🗑 Delete
                </button>

            </div>
        `;
    });


    if (completed.length === 0) {
        completedGoals.innerHTML =
            "<p>No completed goals yet.</p>";
    }

    completed.forEach(goal => {

        completedGoals.innerHTML += `
            <div class="goal-card completed-goal">

                <h3>🏆 ${goal.text}</h3>

                <p>Completed Goal</p>

                <button onclick="toggleGoal(${goal.id})">
                    ↩ Mark Active
                </button>

                <button onclick="deleteGoal(${goal.id})">
                    🗑 Delete
                </button>

            </div>
        `;
    });
}


// Load goals
displayGoals();