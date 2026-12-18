// profile.js — trang Profile: thông tin người dùng, sửa hồ sơ, xem trước giỏ hàng
import { getUserData, updateCurrentUser } from "./user.js";
import { getUserCart } from "./cart.js";

const PREVIEW_LIMIT = 3; // số món hiện trong phần xem trước giỏ hàng

// Hàm chính
export async function renderProfilePage(jsonUrl) {
    // Bước 1: Chưa đăng nhập thì chuyển sang trang Login
    const currentUser = getUserData();
    if (!currentUser) {
        // Gửi kèm trang hiện tại để login xong quay lại đây
        window.location.href = "./logging.html?redirect=profile.html";
        return;
    }

    // Bước 2: Hiện thông tin + gắn sự kiện cho form sửa hồ sơ
    showUserInfo(currentUser);
    setupEditForm(currentUser);

    // Nút Logout trong thẻ profile: giống nút Logout trên header
    document.getElementById("profile-logout").onclick = function () {
        localStorage.removeItem("currentUser");
        localStorage.removeItem("rememberMe");
    };

    // Bước 3: Xem trước vài món trong giỏ hàng
    await renderCartPreview(currentUser.email, jsonUrl);
}

// Tên hiển thị: tài khoản mặc định không có name -> lấy phần trước @
function getDisplayName(user) {
    return user.name || user.email.split("@")[0];
}

// Hiện tên + email ở thẻ bên trái và tên trên header
function showUserInfo(user) {
    document.getElementById("profile-name").textContent = getDisplayName(user);
    document.getElementById("profile-email").textContent = user.email;

    // Header (auth-nav.js đã vẽ lúc tải trang, cập nhật lại sau khi lưu)
    document.getElementById("nav-username").textContent = getDisplayName(user);
}

// Form sửa hồ sơ: sửa Full name + đổi mật khẩu.
// ID không hiện, username (email đăng nhập) chỉ đọc, avatar không đổi được.
function setupEditForm(user) {
    const form = document.getElementById("profile-form");
    const nameInput = document.getElementById("name-input");
    const currentPwInput = document.getElementById("current-password-input");
    const newPwInput = document.getElementById("new-password-input");
    const confirmPwInput = document.getElementById("confirm-password-input");

    const nameError = document.getElementById("name-error");
    const currentPwError = document.getElementById("current-password-error");
    const newPwError = document.getElementById("new-password-error");
    const confirmPwError = document.getElementById("confirm-password-error");
    const success = document.getElementById("form-success");

    nameInput.value = user.name || "";
    document.getElementById("email-input").value = user.email;

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        nameError.textContent = "";
        currentPwError.textContent = "";
        newPwError.textContent = "";
        confirmPwError.textContent = "";
        success.textContent = "";

        const name = nameInput.value.trim();
        const currentPw = currentPwInput.value;
        const newPw = newPwInput.value;
        const confirmPw = confirmPwInput.value;
        let valid = true;

        if (name === "") {
            nameError.textContent = "Please fill the input with your full name.";
            valid = false;
        }

        // Chỉ kiểm tra mật khẩu khi người dùng có nhập vào 1 trong 3 ô
        const changePassword = currentPw !== "" || newPw !== "" || confirmPw !== "";
        if (changePassword) {
            const latestUser = getUserData(); // lấy mật khẩu mới nhất (có thể vừa đổi)
            if (currentPw === "") {
                currentPwError.textContent = "Please enter your current password.";
                valid = false;
            } else if (currentPw !== latestUser.password) {
                currentPwError.textContent = "Wrong password.";
                valid = false;
            }

            if (newPw === "") {
                newPwError.textContent = "Please enter a new password.";
                valid = false;
            } else if (newPw.length < 8) {
                newPwError.textContent = "The password must have at least 8 character.";
                valid = false;
            }

            if (confirmPw === "") {
                confirmPwError.textContent = "Please re-enter your new password.";
                valid = false;
            } else if (newPw !== confirmPw) {
                confirmPwError.textContent = "The confirm password does not match your new password.";
                valid = false;
            }
        }

        if (!valid) return;

        const changes = { name: name };
        if (changePassword) {
            changes.password = newPw;
        }

        const updated = updateCurrentUser(changes);
        showUserInfo(updated);

        currentPwInput.value = "";
        newPwInput.value = "";
        confirmPwInput.value = "";
        success.textContent = changePassword ? "Saved! Your password has been changed." : "Saved!";
    });
}

// Xem trước tối đa PREVIEW_LIMIT món trong giỏ
async function renderCartPreview(uid, jsonUrl) {
    const box = document.getElementById("cart-preview");
    const userCart = getUserCart(uid);

    if (!userCart || userCart.cart.length === 0) {
        box.innerHTML = `
            <p class="cart-preview-empty">Your cart is empty. <a href="./shop.html">Go shopping</a></p>
        `;
        return;
    }

    try {
        const response = await fetch(jsonUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        const products = data.product_list || [];

        let html = "";
        let totalQty = 0;
        for (const item of userCart.cart) {
            totalQty += item.quantity;
        }

        for (const item of userCart.cart.slice(0, PREVIEW_LIMIT)) {
            const product = products.find((p) => p.id === item.id);
            if (!product) continue;

            const hasDiscount = product.sales && product.discount < 1;
            const price = hasDiscount ? product.price * product.discount : product.price;

            html += `
                <a href="./product.html?id=${product.id}" class="cart-preview-item">
                    <img src="${product.image}" alt="" />
                    <span class="cart-preview-name">${product.name}</span>
                    <span class="cart-preview-qty">${item.quantity} × $${price.toFixed(2)}</span>
                </a>
            `;
        }

        const more = userCart.cart.length - PREVIEW_LIMIT;
        html += `
            <p class="cart-preview-summary">
                ${more > 0 ? `+${more} more product${more > 1 ? "s" : ""} · ` : ""}${totalQty} item${totalQty > 1 ? "s" : ""} in cart · Last modified: ${userCart.lastMod}
            </p>
        `;
        box.innerHTML = html;
    } catch (error) {
        console.error("Lỗi khi tải giỏ hàng:", error);
        box.innerHTML = '<p class="cart-preview-empty">Unable to load your cart.</p>';
    }
}
