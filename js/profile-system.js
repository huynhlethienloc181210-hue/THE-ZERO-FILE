
/* =====================================================
   THE ZERO FILE — INVESTIGATOR PROFILE
   Profile / Display Name / Avatar / Co-op Identity
===================================================== */

(() => {
    "use strict";

    const PROFILE_KEY = "zeroFile.investigator.profile";
    const LEGACY_NAME_KEY = "zeroFile.investigator";

    const $ = (selector, root = document) =>
        root.querySelector(selector);

    const $$ = (selector, root = document) =>
        [...root.querySelectorAll(selector)];

    const defaultProfile = {
        name: "Investigator",
        avatar: "none",
        avatarData: "",
        rank: "Rookie",
        playerId: "LOCAL-001"
    };

    let profile = loadProfile();


    function loadProfile() {
        try {
            const saved = JSON.parse(
                localStorage.getItem(PROFILE_KEY) || "null"
            );

            if (saved && typeof saved === "object") {
                return { ...defaultProfile, ...saved };
            }
        } catch (error) {
            console.warn("Profile data could not be read:", error);
        }

        const oldName = localStorage.getItem(LEGACY_NAME_KEY);

        return {
            ...defaultProfile,
            name: oldName || defaultProfile.name
        };
    }


    function saveProfile() {
        try {
            localStorage.setItem(
                PROFILE_KEY,
                JSON.stringify(profile)
            );

            // Giữ tương thích với app.js cũ:
            // phần tạo phòng đang đọc zeroFile.investigator.
            localStorage.setItem(
                LEGACY_NAME_KEY,
                profile.name
            );
            if (window.ZeroFileStorage) {
    window.ZeroFileStorage.set(
        "zeroFile.investigator.profile",
        profile
    ).catch(console.error);
}
            return true;

        } catch (error) {
            console.error("Could not save investigator profile:", error);
            notify("Không thể lưu hồ sơ. Ảnh có thể quá lớn.", true);
            return false;
        }
    }


    function getAvatarSource() {
        if (profile.avatarData) {
            return profile.avatarData;
        }

        if (!profile.avatar || profile.avatar === "none") return "assets/avatars/default.png";
        return `assets/avatars/${profile.avatar}.png`;
    }


    function updateProfileUI() {
        const name = profile.name || "Investigator";
        const avatarSource = getAvatarSource();
        const initial = name.trim().charAt(0).toUpperCase() || "I";

        const headerName = $("#header-investigator-name");
        const headerImage = $("#header-avatar-image");
        const headerLetter = $("#header-avatar-letter");

        const previewName = $("#profile-preview-name");
        const previewImage = $("#profile-avatar-image");
        const previewLetter = $("#profile-avatar-letter");

        const input = $("#profile-name-input");
        const rank = $("#profile-rank");
        const playerId = $("#profile-player-id");

        if (headerName) headerName.textContent = name;

        if (headerImage) {
            if (avatarSource) {
                headerImage.onerror = () => {
                    headerImage.onerror = null;
                    if (headerImage.src !== new URL("assets/avatars/default.png", document.baseURI).href) {
                        headerImage.src = "assets/avatars/default.png";
                    } else {
                        headerImage.style.display = "none";
                        if (headerLetter) {
                            headerLetter.textContent = initial;
                            headerLetter.style.display = "grid";
                        }
                    }
                };
                headerImage.src = avatarSource;
                headerImage.style.display = "block";
            } else {
                headerImage.removeAttribute("src");
                headerImage.style.display = "none";
            }
        }

        if (headerLetter) {
            headerLetter.textContent = "";
            headerLetter.style.display = "none";
        }

        if (previewName) previewName.textContent = name;

        if (previewImage) {
            if (avatarSource) {
                previewImage.onerror = () => {
                    previewImage.onerror = null;
                    if (previewImage.src !== new URL("assets/avatars/default.png", document.baseURI).href) {
                        previewImage.src = "assets/avatars/default.png";
                    } else {
                        previewImage.style.display = "none";
                        if (previewLetter) {
                            previewLetter.textContent = initial;
                            previewLetter.style.display = "grid";
                        }
                    }
                };
                previewImage.src = avatarSource;
                previewImage.style.display = "block";
            } else {
                previewImage.removeAttribute("src");
                previewImage.style.display = "none";
            }
        }

        if (previewLetter) {
            previewLetter.textContent = "";
            previewLetter.style.display = "none";
        }
        if (input && document.activeElement !== input) {
            input.value = name;
        }

        if (rank) rank.textContent = profile.rank;
        if (playerId) {
            playerId.textContent = `PLAYER ID: ${profile.playerId}`;
        }

        $$(".avatar-option").forEach(button => {
            button.classList.toggle(
                "selected",
                button.dataset.avatar === profile.avatar
                    && !profile.avatarData
            );
        });
    }


    function openProfile() {
        const dialog = $("#profile-dialog");
        if (!dialog) return;

        dialog.hidden = false;
        dialog.setAttribute("aria-hidden", "false");

        updateProfileUI();

        $("#profile-name-input")?.focus();
    }


    function closeProfile() {
        const dialog = $("#profile-dialog");
        if (!dialog) return;

        dialog.hidden = true;
        dialog.setAttribute("aria-hidden", "true");
    }


    function notify(message, isError = false) {
        let toast = $("#profile-toast");

        if (!toast) {
            toast = document.createElement("div");
            toast.id = "profile-toast";
            toast.className = "profile-toast";
            document.body.appendChild(toast);
        }

        toast.textContent = message;
        toast.dataset.type = isError ? "error" : "success";
        toast.classList.add("show");

        clearTimeout(toast._timer);

        toast._timer = setTimeout(() => {
            toast.classList.remove("show");
        }, 2600);
    }


    function selectAvatar(button) {
        const avatar = button.dataset.avatar;
        if (avatar === undefined) return;

        profile.avatar = avatar;
        profile.avatarData = "";

        updateProfileUI();
    }


    function resizeUploadedImage(file) {
        return new Promise((resolve, reject) => {
            if (!file || !file.type.startsWith("image/")) {
                reject(new Error("Tệp được chọn không phải hình ảnh."));
                return;
            }

            const reader = new FileReader();

            reader.onload = () => {
                const image = new Image();

                image.onload = () => {
                    const maxSize = 320;

                    const scale = Math.min(
                        1,
                        maxSize / Math.max(image.width, image.height)
                    );

                    const canvas = document.createElement("canvas");

                    canvas.width = Math.max(
                        1,
                        Math.round(image.width * scale)
                    );

                    canvas.height = Math.max(
                        1,
                        Math.round(image.height * scale)
                    );

                    const context = canvas.getContext("2d");

                    context.drawImage(
                        image,
                        0,
                        0,
                        canvas.width,
                        canvas.height
                    );

                    resolve(
                        canvas.toDataURL("image/jpeg", 0.82)
                    );
                };

                image.onerror = () => {
                    reject(new Error("Không thể đọc hình ảnh."));
                };

                image.src = reader.result;
            };

            reader.onerror = () => {
                reject(new Error("Không thể tải tệp ảnh."));
            };

            reader.readAsDataURL(file);
        });
    }


    async function handleAvatarUpload(event) {
        const file = event.target.files?.[0];
        if (!file) return;

        try {
            profile.avatarData = await resizeUploadedImage(file);
            profile.avatar = "custom";

            updateProfileUI();

            notify("Đã chọn ảnh đại diện.");

        } catch (error) {
            console.error(error);
            notify(error.message, true);

        } finally {
            event.target.value = "";
        }
    }


    function saveProfileChanges() {
        const input = $("#profile-name-input");

        const name = input?.value.trim();

        if (!name) {
            notify("Tên điều tra viên không được để trống.", true);
            input?.focus();
            return;
        }

        if (name.length > 20) {
            notify("Tên chỉ được tối đa 20 ký tự.", true);
            return;
        }

        profile.name = name;

        if (!saveProfile()) return;
        if (window.ZeroFileAPI) {
    window.ZeroFileAPI.saveProfile(profile)
        .catch(error => {
            console.warn("Server profile sync failed:", error);
        });
}
        updateProfileUI();
        closeProfile();

        notify("Đã lưu hồ sơ điều tra viên.");
    }


    function initProfileSystem() {
        const openButton = $("#open-profile");
        const closeButton = $("#close-profile");
        const backdrop = $("#profile-backdrop");
        const saveButton = $("#save-profile");
        const uploadInput = $("#avatar-upload");

       openButton?.addEventListener("click", event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    openProfile();
}, true);
        closeButton?.addEventListener("click", closeProfile);
        backdrop?.addEventListener("click", closeProfile);
        saveButton?.addEventListener("click", saveProfileChanges);

        uploadInput?.addEventListener(
            "change",
            handleAvatarUpload
        );

        $("#avatar-gallery")?.addEventListener("click", event => {
            const button = event.target.closest(".avatar-option");

            if (!button) return;

            selectAvatar(button);
        });

        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                closeProfile();
            }
        });

        updateProfileUI();
    }


    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initProfileSystem
        );
    } else {
        initProfileSystem();
    }

})();
