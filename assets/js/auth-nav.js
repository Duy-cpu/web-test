// auth-nav.js — dùng chung cho mọi trang
// Nếu đã đăng nhập: ẩn nút Login, hiện nút avatar + tên người dùng.
// Bấm nút avatar: mở/đóng menu con Profile / Settings / Logout.

// Remember me (tà đạo): không tick Remember me + vừa mở lại web (sessionStorage trống)
// -> xoá người dùng đang đăng nhập
if (!localStorage.getItem("rememberMe") && !sessionStorage.getItem("sessionAlive")) {
    localStorage.removeItem("currentUser");
}

// Lấy người dùng đang đăng nhập từ localStorage (login.js lưu ở key "currentUser")
let currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (currentUser) {
    // Tài khoản đăng ký có "name"; tài khoản mặc định chỉ có email -> lấy phần trước @
    let name = currentUser.name || currentUser.email.split("@")[0];

    document.getElementById("nav-login").style.display = "none";

    document.getElementById("nav-username").textContent = name;
    document.getElementById("nav-user").style.display = ""; // bỏ display:none, để CSS của menu tự áp dụng

    // Giỏ hàng chỉ hiện khi đã đăng nhập (trong HTML đang để ẩn sẵn)
    document.getElementById("nav-cart").style.display = "";
}

// Số trên icon giỏ hàng = tổng số lượng sản phẩm trong giỏ của người đang đăng nhập
function updateCartCount() {
    let badge = document.getElementById("nav-cart-count");
    if (!badge) return;

    let total = 0;
    if (currentUser) {
        let cartList = JSON.parse(localStorage.getItem("cartList")) || [];
        let userCart = cartList.find((item) => item.uid === currentUser.email);
        if (userCart) {
            for (let i = 0; i < userCart.cart.length; i++) {
                total += userCart.cart[i].quantity;
            }
        }
    }

    badge.textContent = total > 99 ? "99+" : total;
    badge.style.display = total > 0 ? "" : "none"; // giỏ trống thì ẩn số
}
updateCartCount();
// cart.js phát sự kiện "cartchange" mỗi khi giỏ hàng thay đổi
window.addEventListener("cartchange", updateCartCount);

// Bấm nút avatar: đang ẩn thì hiện menu con, đang hiện thì ẩn
document.getElementById("nav-user-btn").onclick = function () {
    let menu = document.getElementById("nav-user-menu");
    if (menu.style.display === "none") {
        menu.style.display = "";
        this.setAttribute("aria-expanded", "true");
    } else {
        menu.style.display = "none";
        this.setAttribute("aria-expanded", "false");
    }
};

// Bấm icon giỏ hàng: đang ẩn thì hiện submenu (mini cart), đang hiện thì ẩn
document.getElementById("nav-cart-btn").onclick = function () {
    let menu = document.getElementById("nav-cart-menu");
    if (menu.style.display === "none") {
        renderMiniCart();
        menu.style.display = "";
        this.setAttribute("aria-expanded", "true");
    } else {
        menu.style.display = "none";
        this.setAttribute("aria-expanded", "false");
    }
};

// Vẽ danh sách sản phẩm trong submenu giỏ hàng
async function renderMiniCart() {
    let box = document.getElementById("nav-cart-items");
    let cartList = JSON.parse(localStorage.getItem("cartList")) || [];
    let userCart = cartList.find((item) => item.uid === currentUser.email);

    // Giỏ trống
    if (!userCart || userCart.cart.length === 0) {
        box.innerHTML = '<p class="nav-cart-empty">Your cart is empty.</p>';
        return;
    }

    box.innerHTML = '<p class="nav-cart-empty">Loading...</p>';

    try {
        // Tải danh sách sản phẩm để lấy tên, ảnh, giá theo id (mọi trang đều nằm trong /pages)
        let response = await fetch("../assets/data/product.json");
        let data = await response.json();
        let products = data.product_list || [];

        let html = "";
        let total = 0;
        for (let i = 0; i < userCart.cart.length; i++) {
            let item = userCart.cart[i];
            let product = products.find((p) => p.id === item.id);
            if (!product) continue;

            let hasDiscount = product.sales && product.discount < 1;
            let price = hasDiscount ? product.price * product.discount : product.price;
            total += price * item.quantity;

            html += `
                <div class="nav-cart-item">
                    <img src="${product.image}" alt="" />
                    <div class="nav-cart-item-info">
                        <div class="nav-cart-item-name">${product.name}</div>
                        <div class="nav-cart-item-qty">${item.quantity} × $${price.toFixed(2)}</div>
                    </div>
                </div>
            `;
        }
        html += `<div class="nav-cart-total"><span>Total</span><strong>$${total.toFixed(2)}</strong></div>`;
        box.innerHTML = html;
    } catch (error) {
        console.error("Lỗi khi tải giỏ hàng:", error);
        box.innerHTML = '<p class="nav-cart-empty">Unable to load your cart.</p>';
    }
}

// Bấm ra ngoài nút và menu con: đóng menu con (avatar và giỏ hàng)
document.addEventListener("click", function (event) {
    if (!document.getElementById("nav-user").contains(event.target)) {
        document.getElementById("nav-user-menu").style.display = "none";
        document.getElementById("nav-user-btn").setAttribute("aria-expanded", "false");
    }
    if (!document.getElementById("nav-cart").contains(event.target)) {
        document.getElementById("nav-cart-menu").style.display = "none";
        document.getElementById("nav-cart-btn").setAttribute("aria-expanded", "false");
    }
});

// Bấm Logout: xoá người dùng đang đăng nhập rồi về trang chủ
document.getElementById("nav-logout").onclick = function () {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("rememberMe");

};
