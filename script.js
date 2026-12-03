"use strict";

document.addEventListener("DOMContentLoaded", () => {
    // =====================================
    // 1. MOBILE NAVIGATION
    // =====================================

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    const navItems = document.querySelectorAll(".nav-link");

    function closeMenu() {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation menu");
        menuToggle.textContent = "☰";
    }

    menuToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");

        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

        menuToggle.textContent = isOpen ? "✕" : "☰";
    });

    // Close the mobile menu when a link is selected.
    navItems.forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    // Close the menu when the visitor clicks outside it.
    document.addEventListener("click", (event) => {
        if (
            navLinks.classList.contains("open") &&
            !navLinks.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            closeMenu();
        }
    });

    // Close the menu when the window becomes wider.
    window.addEventListener("resize", () => {
        if (window.innerWidth > 760) {
            closeMenu();
        }
    });


    // =====================================
    // 2. AUTOMATIC COPYRIGHT YEAR
    // =====================================

    const yearElement = document.getElementById("year");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }


    // =====================================
    // 3. ACTIVE NAVIGATION LINK
    // =====================================

    const sections = document.querySelectorAll("main section[id]");

    if ("IntersectionObserver" in window) {
        const sectionObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) {
                        return;
                    }

                    const currentId = entry.target.id;

                    navItems.forEach((link) => {
                        const isActive =
                            link.getAttribute("href") === `#${currentId}`;

                        link.classList.toggle("active", isActive);
                    });
                });
            },
            {
                rootMargin: "-25% 0px -60% 0px",
                threshold: 0
            }
        );

        sections.forEach((section) => {
            sectionObserver.observe(section);
        });
    }


    // =====================================
    // 4. PREVENT EMPTY EMAIL LINKS
    // =====================================

    // Replace YOUR_EMAIL@example.com in index.html
    // with your actual email address before publishing.


    // =====================================
    // 5. PROFILE PICTURE (UPLOAD / REMOVE)
    // =====================================

    const profilePhoto = document.getElementById("profilePhoto");
    const profileImage = document.getElementById("profileImage");
    const profileUpload = document.getElementById("profileUpload");
    const profileRemove = document.getElementById("profileRemove");
    const profileHint = document.getElementById("profileHint");
    const profileUploadLabel = document.getElementById("profileUploadLabel");

    const PROFILE_KEY = "terdoo.profilePhoto";
    const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8 MB before resizing
    const MAX_DIMENSION = 640;

    const defaultPhoto = profileImage ? profileImage.getAttribute("src") : "";

    function setHint(message, isError) {
        if (!profileHint) {
            return;
        }

        profileHint.textContent = message || "";
        profileHint.classList.toggle("is-error", Boolean(isError));
    }

    function renderPhoto(src) {
        if (!profilePhoto || !profileImage) {
            return;
        }

        const hasPhoto = Boolean(src);

        profilePhoto.classList.toggle("is-empty", !hasPhoto);

        if (hasPhoto) {
            profileImage.src = src;
        } else {
            profileImage.removeAttribute("src");
        }

        if (profileUploadLabel) {
            profileUploadLabel.textContent = hasPhoto ? "Change photo" : "Add photo";
        }

        if (profileRemove) {
            profileRemove.hidden = !hasPhoto;
        }
    }

    function readStoredPhoto() {
        try {
            return window.localStorage.getItem(PROFILE_KEY);
        } catch (error) {
            return null;
        }
    }

    // Shrink the chosen image so it stays small and loads fast.
    function resizeImage(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onerror = () => reject(new Error("read-failed"));

            reader.onload = () => {
                const image = new Image();

                image.onerror = () => reject(new Error("decode-failed"));

                image.onload = () => {
                    const scale = Math.min(
                        1,
                        MAX_DIMENSION / Math.max(image.width, image.height)
                    );

                    const width = Math.round(image.width * scale);
                    const height = Math.round(image.height * scale);

                    const canvas = document.createElement("canvas");
                    canvas.width = width;
                    canvas.height = height;

                    const context = canvas.getContext("2d");
                    context.imageSmoothingQuality = "high";
                    context.drawImage(image, 0, 0, width, height);

                    const webp = canvas.toDataURL("image/webp", 0.88);

                    resolve(
                        webp.startsWith("data:image/webp")
                            ? webp
                            : canvas.toDataURL("image/jpeg", 0.88)
                    );
                };

                image.src = String(reader.result);
            };

            reader.readAsDataURL(file);
        });
    }

    if (profilePhoto && profileImage && profileUpload) {
        const storedPhoto = readStoredPhoto();

        renderPhoto(storedPhoto || defaultPhoto);

        profileUpload.addEventListener("change", async () => {
            const file = profileUpload.files && profileUpload.files[0];

            if (!file) {
                return;
            }

            if (!file.type.startsWith("image/")) {
                setHint("Please choose an image file.", true);
                profileUpload.value = "";
                return;
            }

            if (file.size > MAX_FILE_SIZE) {
                setHint("That image is too large. Try one under 8 MB.", true);
                profileUpload.value = "";
                return;
            }

            setHint("Updating photo…");

            try {
                const dataUrl = await resizeImage(file);

                try {
                    window.localStorage.setItem(PROFILE_KEY, dataUrl);
                } catch (storageError) {
                    setHint(
                        "Photo updated, but this browser could not save it for next time.",
                        true
                    );
                }

                renderPhoto(dataUrl);
                profileImage.alt = "Profile picture of Terdoo Jedidiah";
                setHint("Photo updated.");
            } catch (error) {
                setHint("Sorry, that image could not be used. Try another one.", true);
            } finally {
                profileUpload.value = "";
            }
        });

        if (profileRemove) {
            profileRemove.addEventListener("click", () => {
                try {
                    window.localStorage.removeItem(PROFILE_KEY);
                } catch (error) {
                    // Ignore storage errors; the photo is still cleared below.
                }

                renderPhoto("");
                setHint("Photo removed. You can add a new one any time.");
            });
        }
    }


    // =====================================
    // 6. CONSOLE MESSAGE
    // =====================================

    console.log(
        "%c TERDOO.DEV ",
        "background: #0e7490; color: white; padding: 8px; font-weight: bold;"
    );

    console.log(
        "Welcome to my portfolio. Built with HTML, CSS, and JavaScript."
    );
});