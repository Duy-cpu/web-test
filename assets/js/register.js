import { loadUserData, getUserData } from "./user.js";
if (getUserData()) {
    window.location.href = "../pages/index.html";
}
let localUserData = loadUserData();
let fullNameError = document.querySelector(".fullname-error");
let emailError = document.querySelector(".email-error");
let passwordError = document.querySelector(".password-error");
let confirmPasswordError = document.querySelector(".confirm-password-error");
let termsError = document.querySelector(".terms-error");

const loginForm = document.getElementById("login-form");

function validateRegister(name, email, password, confirmPassword, terms) {
    let vaild = true;

    fullNameError.textContent = "";
    emailError.textContent = "";
    passwordError.textContent = "";
    confirmPasswordError.textContent = "";
    termsError.textContent = "";

    if (name === "") {
        fullNameError.textContent = "Please fill the input with your full name.";
        vaild = false;
    }

    if (email === "") {
        emailError.textContent = "Please fill the input with your email address.";
        vaild = false;
    }

    if (!password) {
        passwordError.textContent = "Please fill the input with your password.";
        vaild = false;
    } else if (password.length < 8) {
        passwordError.textContent = "The password must have at least 8 character.";
        vaild = false;
    }

    if (!confirmPassword) {
        confirmPasswordError.textContent = "Please re-enter your password.";
        vaild = false;
    } else if (password !== confirmPassword) {
        confirmPasswordError.textContent = "The confirm password does not match your password.";
        vaild = false;
    } else if (confirmPassword.length < 8) {
        confirmPasswordError.textContent = "The confirm password must have at least 8 character.";
        vaild = false;
    }

    if (!terms) {
        termsError.textContent = "You must agree to the Terms & Conditions.";
        vaild = false;
    }

    return vaild;
}

function handleRegister(event) {
    event.preventDefault();

    let name = document.getElementById("name-input").value;
    let email = document.getElementById("email-input").value;
    let password = document.getElementById("password-input").value;
    let confirmPassword = document.getElementById("confirm-password-input").value;
    let terms = document.getElementById("terms").checked;

    if (validateRegister(name, email, password, confirmPassword, terms) == true) {
        // Duyệt qua từng tài khoản hiện có
        for (let i = 0; i < localUserData.length; i++) {
            // Kiểm tra có trùng với email người dùng đã đăng ký hay không
            if (email === localUserData[i].email) {
                // Nếu trùng -> Báo lỗi -> return để kết thúc hàm
                emailError.textContent = "This email is already registered.";
                return;
            }
        }

        // Khi đã pass vòng lặp kiểm tra
        // Bước 1: Tạo tài khoản mới
        let newUser = {
            name: name,
            email: email,
            password: password,
        };

        // Bước 2: Thêm tài khoản vào danh sách localUserData
        localUserData.push(newUser);

        // Bước 3: Cập nhật danh sách người dùng xuống localStorage
        localStorage.setItem("userList", JSON.stringify(localUserData));

        alert("Registration successful!");
        window.location.href = "../pages/logging.html";
    } else {
        console.log("Unable to Register, please check your information if it's correct or not!");
    }
}

loginForm.addEventListener("submit", handleRegister);