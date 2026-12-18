// cart-page.js — trang Cart: bảng giỏ hàng đầy đủ (sửa số lượng, xoá, tổng tiền)
import { getUserCart, updateQuantity, removeFromCart } from "./cart.js";

// Hàm chính: kiểm tra đăng nhập, tải danh sách sản phẩm rồi vẽ giỏ hàng
export async function renderCartPage(jsonUrl) {
    // Bước 1: Chưa đăng nhập thì chuyển sang trang Login
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) {
        // Gửi kèm trang hiện tại để login xong quay lại đây
        window.location.href = "./logging.html?redirect=cart.html";
        return;
    }

    // Bước 2: Tải danh sách sản phẩm để lấy tên, ảnh, giá theo id
    const container = document.getElementById("cart-content");
    try {
        const response = await fetch(jsonUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        const products = data.product_list || [];

        // Bước 3: Vẽ giỏ hàng
        renderCart(currentUser.email, products);
    } catch (error) {
        console.error("Lỗi khi tải giỏ hàng:", error);
        container.innerHTML = '<p class="status-message">Unable to load your cart. Please try again later.</p>';
    }
}

// Hàm phụ: giá sau giảm của 1 sản phẩm
function getPrice(product) {
    const hasDiscount = product.sales && product.discount < 1;
    return hasDiscount ? product.price * product.discount : product.price;
}

// Hàm phụ: vẽ bảng giỏ hàng (gọi lại mỗi khi đổi số lượng / xoá)
function renderCart(uid, products) {
    const container = document.getElementById("cart-content");
    const userCart = getUserCart(uid);

    document.getElementById("cart-lastmod").textContent = userCart ? userCart.lastMod : "—";

    // Giỏ trống
    if (!userCart || userCart.cart.length === 0) {
        container.innerHTML = `
            <div class="cart-empty">
                <p>Your cart is empty.</p>
                <a href="./shop.html" class="btn-shop">Go shopping</a>
            </div>
        `;
        return;
    }

    let rows = "";
    let total = 0;
    for (const item of userCart.cart) {
        const product = products.find((p) => p.id === item.id);
        if (!product) continue; // sản phẩm đã bị xoá khỏi JSON thì bỏ qua

        const price = getPrice(product);
        const subtotal = price * item.quantity;
        total += subtotal;

        rows += `
            <tr>
                <td class="cart-product">
                    <a href="./product.html?id=${product.id}">
                        <img src="${product.image}" alt="${product.name}" />
                    </a>
                    <a href="./product.html?id=${product.id}">${product.name}</a>
                </td>
                <td>$${price.toFixed(2)}</td>
                <td>
                    <div class="cart-qty">
                        <button type="button" data-id="${product.id}" data-change="-1" aria-label="Decrease">-</button>
                        <span>${item.quantity}</span>
                        <button type="button" data-id="${product.id}" data-change="1" aria-label="Increase">+</button>
                    </div>
                </td>
                <td>$${subtotal.toFixed(2)}</td>
                <td><button type="button" class="cart-remove" data-remove="${product.id}" aria-label="Remove">✕</button></td>
            </tr>
        `;
    }

    container.innerHTML = `
        <div class="cart-table-wrap">
            <table class="cart-table">
                <thead>
                    <tr><th>Product</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th></th></tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
        <div class="cart-footer">
            <a href="./shop.html" class="btn-continue">← Continue shopping</a>
            <div class="cart-total">Total: <strong>$${total.toFixed(2)}</strong></div>
        </div>
    `;

    // Nút +/-: đổi số lượng (về 0 thì cart.js tự xoá sản phẩm)
    container.querySelectorAll("[data-change]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const id = Number(btn.dataset.id);
            const item = userCart.cart.find((p) => p.id === id);
            updateQuantity(uid, id, item.quantity + Number(btn.dataset.change));
            renderCart(uid, products);
        });
    });

    // Nút ✕: xoá sản phẩm khỏi giỏ
    container.querySelectorAll("[data-remove]").forEach((btn) => {
        btn.addEventListener("click", () => {
            removeFromCart(uid, Number(btn.dataset.remove));
            renderCart(uid, products);
        });
    });
}
