import { loadUserData, getUserData } from "./user.js";
if (getUserData()) {
    // Đã đăng nhập mà vẫn vào trang login
    window.location.href = getPageAfterLogin();
}
let localUserData = loadUserData();
let userNameError = document.querySelector(".username-error");
let passwordError = document.querySelector(".password-error")

const loginForm = document.getElementById("login-form");

function validateLogin(userName, password) {
    let valid = true;

    userNameError.textContent = "";
    passwordError.textContent = "";
    if (userName === "") {
        userNameError.textContent = "Please fill the input with your account your email.";
        valid = false;
    }

    if (!password) {
        passwordError.textContent = "Please fill the input with your account password.";
        valid = false;
    } else if (password.length < 8) {
        passwordError.textContent = "The password must have at least 8 character.";
        valid = false;
    }

    return valid;
}

function handleLogin(event) {
    event.preventDefault();

    let userName = loginForm.userName.value;
    let password = loginForm.password.value;



    if (validateLogin(userName, password) == true) {
        for (let i = 0; i < localUserData.length; i++) {
            if (userName === localUserData[i].email) {
                if (password === localUserData[i].password) {
                    localStorage.setItem("currentUser", JSON.stringify(localUserData[i]));

                    // Remember me (tà đạo):
                    // - Có tick: lưu cờ rememberMe -> mở lại web vẫn còn đăng nhập
                    // - Không tick: xoá cờ -> auth-nav.js sẽ xoá currentUser khi mở lại web
                    if (document.getElementById("remember").checked) {
                        localStorage.setItem("rememberMe", "true");
                    } else {
                        localStorage.removeItem("rememberMe");
                    }
                    // sessionStorage tự mất khi đóng tab/trình duyệt -> dùng để biết "đang trong phiên"
                    sessionStorage.setItem("sessionAlive", "true");

                    // Login thành công
                    window.location.href = getPageAfterLogin();
                } else {
                    passwordError.textContent = "Wrong password.";
                }
                return;
            }
        }
        // Duyệt hết danh sách mà không thấy email
        userNameError.textContent = "Unable to Login, please check your email if it's correct or not!";
    } else {
        console.log("Unable to Login, please check your email and password if it's correct or not!");
    }
}

// Hàm phụ: login xong thì đi đâu
// Có ?redirect=... trên URL thì quay về trang đó, không có thì về trang chủ
function getPageAfterLogin() {
    const params = new URLSearchParams(window.location.search);
    const redirect = params.get("redirect"); // tự giải mã: "product.html?id=3"

    // Chỉ cho quay về trang trong web mình (chặn link lạ như "https://web-xau.com")
    if (redirect && !redirect.includes("//") && !redirect.startsWith("http")) {
        return "../pages/" + redirect;
    }
    return "../pages/index.html";
}

loginForm.addEventListener("submit", handleLogin);