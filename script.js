

// =========================
// 1. Create Theme Switcher
// =========================

const navLinks = document.querySelector(".nav-links");

const themeButton = document.createElement("button");

themeButton.type = "button";
themeButton.classList.add("theme-toggle");

const themeItem = document.createElement("li");
themeItem.appendChild(themeButton);

if (navLinks) {
    navLinks.appendChild(themeItem);
}


// =========================
// 2. Update Theme
// =========================

function setTheme(theme) {

    document.documentElement.setAttribute("data-theme", theme);

    try {
        localStorage.setItem("voicebank-theme", theme);
    } catch (error) {
        console.warn("Theme preference could not be saved.");
    }

    if (theme === "light") {

        themeButton.textContent = "☾ Dark Mode";
        themeButton.setAttribute("aria-label", "Switch to dark mode");

    } else {

        themeButton.textContent = "☀ Light Mode";
        themeButton.setAttribute("aria-label", "Switch to light mode");

    }

}


// =========================
// 3. Load Saved Theme
// =========================

let savedTheme = "dark";

try {
    if (localStorage.getItem("voicebank-theme") === "light") {
        savedTheme = "light";
    }
} catch (error) {
    console.warn("Theme preference could not be loaded.");
}

setTheme(savedTheme);


// =========================
// 4. Theme Button Event
// =========================

themeButton.addEventListener("click", function () {

    const currentTheme =
        document.documentElement.getAttribute("data-theme");

    if (currentTheme === "light") {
        setTheme("dark");
    } else {
        setTheme("light");
    }

});


// =========================
// 5. Hero Translation Tooltip
// =========================

const heroTitle = document.querySelector(".hero-title");
const translation = document.querySelector(".hero-translation");

if (heroTitle && translation) {

    let hideTimer;
    let pointerOnTitle = false;
    let pointerOnTooltip = false;
    let dismissed = false;


    // Show Translation

    function showTranslation() {

        clearTimeout(hideTimer);
        translation.hidden = false;

    }


    // Hide Translation

    function hideTranslation() {

        clearTimeout(hideTimer);
        translation.hidden = true;
        pointerOnTooltip = false;

    }


    // Keep Translation Inside Viewport

    function positionTranslation(x, y) {

        const edge = 12;

        const viewportWidth =
            document.documentElement.clientWidth;

        const viewportHeight =
            document.documentElement.clientHeight;

        const tooltipWidth = translation.offsetWidth;
        const tooltipHeight = translation.offsetHeight;

        const left = Math.max(
            edge,
            Math.min(x, viewportWidth - tooltipWidth - edge)
        );

        const top = Math.max(
            edge,
            Math.min(y, viewportHeight - tooltipHeight - edge)
        );

        translation.style.left = left + "px";
        translation.style.top = top + "px";

    }


    // Follow Mouse Cursor

    function followCursor(event) {

        if (event.pointerType === "touch" || dismissed) {
            return;
        }

        showTranslation();

        const offset = 16;

        let x = event.clientX + offset;
        let y = event.clientY + offset;

        const viewportWidth =
            document.documentElement.clientWidth;

        const viewportHeight =
            document.documentElement.clientHeight;


        // Move to the left if there is not enough space

        if (x + translation.offsetWidth > viewportWidth - 12) {

            x = event.clientX
                - translation.offsetWidth
                - offset;

        }


        // Move above the cursor if necessary

        if (y + translation.offsetHeight > viewportHeight - 12) {

            y = event.clientY
                - translation.offsetHeight
                - offset;

        }

        positionTranslation(x, y);

    }


    // Show Translation for Keyboard and Touch

    function showAtTitle() {

        if (dismissed) {
            return;
        }

        showTranslation();

        const titleRect = heroTitle.getBoundingClientRect();

        let x = titleRect.left;
        let y = titleRect.bottom + 12;

        if (
            y + translation.offsetHeight >
            document.documentElement.clientHeight - 12
        ) {

            y = titleRect.top
                - translation.offsetHeight
                - 12;

        }

        positionTranslation(x, y);

    }


    // Delayed Hide

    function scheduleHide() {

        clearTimeout(hideTimer);

        hideTimer = setTimeout(function () {

            if (
                !pointerOnTitle &&
                !pointerOnTooltip &&
                document.activeElement !== heroTitle
            ) {

                hideTranslation();

            }

        }, 250);

    }


    // Mouse Enters Title

    heroTitle.addEventListener("pointerenter", function (event) {

        if (event.pointerType === "touch") {
            return;
        }

        dismissed = false;
        pointerOnTitle = true;

        followCursor(event);

    });


    // Mouse Moves Across Title

    heroTitle.addEventListener("pointermove", function (event) {

        followCursor(event);

    });


    // Mouse Leaves Title

    heroTitle.addEventListener("pointerleave", function () {

        pointerOnTitle = false;
        scheduleHide();

    });


    // Allow Hovering Over Translation

    translation.addEventListener("pointerenter", function () {

        pointerOnTooltip = true;
        clearTimeout(hideTimer);

    });

    translation.addEventListener("pointerleave", function () {

        pointerOnTooltip = false;
        scheduleHide();

    });


    // Keyboard Focus

    heroTitle.addEventListener("focus", function () {

        dismissed = false;

        if (!pointerOnTitle) {
            showAtTitle();
        }

    });

    heroTitle.addEventListener("blur", function () {

        scheduleHide();

    });


    // Mobile Touch

    heroTitle.addEventListener("click", function () {

        if (!pointerOnTitle) {

            dismissed = false;
            showAtTitle();

        }

    });


    // Close When Clicking Outside

    document.addEventListener("pointerdown", function (event) {

        if (
            !heroTitle.contains(event.target) &&
            !translation.contains(event.target)
        ) {

            dismissed = true;
            hideTranslation();

        }

    });


    // Close with Escape Key

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape" && !translation.hidden) {

            dismissed = true;
            hideTranslation();

        }

    });


    // Adjust Position When Window Resizes

    window.addEventListener("resize", function () {

        if (!translation.hidden) {
            showAtTitle();
        }

    });

}
