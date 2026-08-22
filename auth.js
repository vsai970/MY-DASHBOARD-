// =====================================
// LOGIN (shared across every page)
// =====================================

const SITE_USERNAME = "sai";
const SITE_PASSWORD = "Vsai970";

const BIO_CRED_KEY = "bioCredId";   // stores the WebAuthn credential id
const BIO_ENABLED_KEY = "bioEnabled";

function checkLogin() {
    const isLoggedIn = sessionStorage.getItem("loggedIn");

    if (!isLoggedIn) {
        showLoginScreen();
    }
}

// =====================================
// WEBAUTHN HELPERS (fingerprint / Face ID)
// =====================================

async function biometricSupported() {
    if (!window.PublicKeyCredential) return false;

    try {
        return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    } catch (err) {
        return false;
    }
}

function bufferToBase64(buffer) {
    let binary = "";
    const bytes = new Uint8Array(buffer);

    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }

    return btoa(binary);
}

function base64ToBuffer(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }

    return bytes.buffer;
}

// Registers this device's fingerprint / Face ID as a login method.
async function registerBiometric() {
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const userId = crypto.getRandomValues(new Uint8Array(16));

    const credential = await navigator.credentials.create({
        publicKey: {
            challenge: challenge,
            rp: {
                name: "Sai's Dashboard"
            },
            user: {
                id: userId,
                name: SITE_USERNAME,
                displayName: SITE_USERNAME
            },
            pubKeyCredParams: [
                { type: "public-key", alg: -7 },   // ES256
                { type: "public-key", alg: -257 }  // RS256
            ],
            authenticatorSelection: {
                authenticatorAttachment: "platform",
                userVerification: "required",
                residentKey: "preferred"
            },
            timeout: 60000
        }
    });

    if (!credential) {
        throw new Error("No credential returned.");
    }

    localStorage.setItem(BIO_CRED_KEY, bufferToBase64(credential.rawId));
    localStorage.setItem(BIO_ENABLED_KEY, "true");
}

// Prompts the device's biometric sensor and unlocks on success.
async function loginWithBiometric() {
    const storedCredId = localStorage.getItem(BIO_CRED_KEY);

    if (!storedCredId) return false;

    const challenge = crypto.getRandomValues(new Uint8Array(32));

    const assertion = await navigator.credentials.get({
        publicKey: {
            challenge: challenge,
            allowCredentials: [
                {
                    id: base64ToBuffer(storedCredId),
                    type: "public-key",
                    transports: ["internal"]
                }
            ],
            userVerification: "required",
            timeout: 60000
        }
    });

    return !!assertion;
}

function biometricIsEnabled() {
    return localStorage.getItem(BIO_ENABLED_KEY) === "true" &&
        !!localStorage.getItem(BIO_CRED_KEY);
}

// =====================================
// LOGIN SCREEN
// =====================================

async function showLoginScreen() {
    // Prevent creating the login screen twice
    if (document.getElementById("login-overlay")) return;

    const overlay = document.createElement("div");

    overlay.id = "login-overlay";

    const bioReady = (await biometricSupported()) && biometricIsEnabled();

    overlay.innerHTML = `
        <div class="login-box">
            <h2>🔒 Login</h2>

            ${bioReady
                ? `<button id="bioBtn" class="bio-btn">🫆 Unlock with Biometrics</button>
                   <p class="login-divider">or use your password</p>`
                : ""
            }

            <input
                type="text"
                id="userInput"
                placeholder="Username"
                autocapitalize="off"
                autocomplete="off"
                spellcheck="false"
            />

            <input
                type="password"
                id="passInput"
                placeholder="Password"
                autocapitalize="off"
                autocomplete="off"
                spellcheck="false"
            />

            <button id="unlockBtn">Unlock</button>

            <p id="loginError"></p>
        </div>
    `;

    document.body.appendChild(overlay);

    document
        .getElementById("unlockBtn")
        .addEventListener("click", attemptLogin);

    document
        .getElementById("userInput")
        .addEventListener("keyup", function (e) {
            if (e.key === "Enter") {
                attemptLogin();
            }
        });

    document
        .getElementById("passInput")
        .addEventListener("keyup", function (e) {
            if (e.key === "Enter") {
                attemptLogin();
            }
        });

    const bioBtn = document.getElementById("bioBtn");

    if (bioBtn) {
        bioBtn.addEventListener("click", attemptBiometricLogin);

        // Offer it immediately so the person doesn't have to type at all
        attemptBiometricLogin();
    } else {
        document.getElementById("userInput").focus();
    }
}

async function attemptBiometricLogin() {
    const loginError = document.getElementById("loginError");

    try {
        const success = await loginWithBiometric();

        if (success) {
            sessionStorage.setItem("loggedIn", "true");
            playUnlockBurst();
        } else if (loginError) {
            loginError.textContent = "Biometric login failed — try your password.";
        }
    } catch (err) {
        // User cancelled, sensor unavailable, or not on HTTPS — just fall
        // back to the password fields quietly.
        if (loginError) {
            loginError.textContent = "";
        }
    }
}

function attemptLogin() {
    const userInput = document.getElementById("userInput");
    const passInput = document.getElementById("passInput");
    const loginError = document.getElementById("loginError");

    if (!userInput || !passInput) return;

    const enteredUser = userInput.value.trim();
    const enteredPass = passInput.value.trim();

    if (enteredUser === SITE_USERNAME && enteredPass === SITE_PASSWORD) {
        sessionStorage.setItem("loggedIn", "true");
        playUnlockBurst();
    } else {
        if (loginError) {
            loginError.textContent = "Wrong username or password ❌";
        }

        passInput.value = "";
        passInput.focus();
    }
}

function playUnlockBurst() {

    const overlay = document.getElementById("login-overlay");

    if (!overlay) return;

    const box = overlay.querySelector(".login-box");

    // Fling particles outward from the center of the screen
    const particleCount = 14;

    for (let i = 0; i < particleCount; i++) {

        const angle = (i / particleCount) * 2 * Math.PI;
        const distance = 140 + Math.random() * 100;

        const dx = Math.cos(angle) * distance;
        const dy = Math.sin(angle) * distance;

        const particle = document.createElement("div");
        particle.className = "burst-particle";
        particle.style.setProperty("--dx", dx + "px");
        particle.style.setProperty("--dy", dy + "px");

        document.body.appendChild(particle);

        setTimeout(function () {
            particle.remove();
        }, 800);
    }

    if (box) {
        box.classList.add("bursting");
    }

    overlay.classList.add("bursting");

    setTimeout(function () {
        overlay.remove();
        maybeOfferBiometricSetup();
    }, 650);
}

// After a successful password login, offer to set up biometrics for
// next time (only asked once per device — declining hides it forever
// unless localStorage is cleared).
async function maybeOfferBiometricSetup() {

    if (biometricIsEnabled()) return;
    if (localStorage.getItem("bioSetupDismissed") === "true") return;
    if (!(await biometricSupported())) return;

    const banner = document.createElement("div");
    banner.id = "bio-setup-banner";

    banner.innerHTML = `
        <p>🫆 Unlock with your fingerprint or Face ID next time?</p>
        <button id="bioSetupYes">Enable</button>
        <button id="bioSetupNo">Not now</button>
    `;

    document.body.appendChild(banner);

    document.getElementById("bioSetupYes").addEventListener("click", async function () {
        try {
            await registerBiometric();
            banner.innerHTML = "<p>✅ Biometric login enabled.</p>";
            setTimeout(function () { banner.remove(); }, 1500);
        } catch (err) {
            banner.innerHTML = "<p>Couldn't set that up on this device.</p>";
            setTimeout(function () { banner.remove(); }, 1800);
        }
    });

    document.getElementById("bioSetupNo").addEventListener("click", function () {
        localStorage.setItem("bioSetupDismissed", "true");
        banner.remove();
    });
}

checkLogin();
