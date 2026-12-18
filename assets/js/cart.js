// cart.js — quản lý giỏ hàng, lưu ở localStorage key "cartList"
// Cấu trúc cartList (mảng, mỗi phần tử là giỏ hàng của 1 người dùng):
// [
//   {
//     uid: "admin@admin.com",                 // ID người dùng (dùng email vì email không trùng)
//     cart: [ { id: 3, quantity: 2 } ],       // id sản phẩm + số lượng
//     lastMod: "14:05:09 11/12/2026"          // lần sửa cuối: giờ:phút:giây ngày/tháng/năm
//   }
// ]

// Hàm phụ: thêm số 0 phía trước cho đủ 2 chữ số (5 -> "05")
function pad(number) {
    return String(number).padStart(2, "0");
}

// Lấy thời gian hiện tại dạng "giờ:phút:giây ngày/tháng/năm"
function getNowString() {
    let now = new Date();
    return (
        pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds()) + " " +
        pad(now.getDate()) + "/" + pad(now.getMonth() + 1) + "/" + now.getFullYear()
    );
}

// Đọc toàn bộ cartList từ localStorage (chưa có thì trả về mảng rỗng)
function loadCartList() {
    return JSON.parse(localStorage.getItem("cartList")) || [];
}

// Ghi cartList xuống localStorage
function saveCartList(cartList) {
    localStorage.setItem("cartList", JSON.stringify(cartList));
    // Báo cho header (auth-nav.js) cập nhật số trên icon giỏ hàng
    window.dispatchEvent(new Event("cartchange"));
}

// Tìm giỏ hàng của 1 người dùng; chưa có thì tạo mới và thêm vào cartList
function findUserCart(cartList, uid) {
    let userCart = cartList.find((item) => item.uid === uid);
    if (!userCart) {
        userCart = { uid: uid, cart: [], lastMod: getNowString() };
        cartList.push(userCart);
    }
    return userCart;
}

// Lấy giỏ hàng (object { uid, cart, lastMod }) của 1 người dùng, chưa có thì trả về null
function getUserCart(uid) {
    return loadCartList().find((item) => item.uid === uid) || null;
}

// Thêm sản phẩm vào giỏ: đã có thì cộng dồn số lượng, chưa có thì thêm mới
function addToCart(uid, productId, quantity) {
    let cartList = loadCartList();
    let userCart = findUserCart(cartList, uid);

    let item = userCart.cart.find((p) => p.id === productId);
    if (item) {
        item.quantity += quantity;
    } else {
        userCart.cart.push({ id: productId, quantity: quantity });
    }

    userCart.lastMod = getNowString();
    saveCartList(cartList);
}

// Đổi số lượng 1 sản phẩm trong giỏ (số lượng < 1 thì xoá luôn sản phẩm)
function updateQuantity(uid, productId, quantity) {
    if (quantity < 1) {
        removeFromCart(uid, productId);
        return;
    }

    let cartList = loadCartList();
    let userCart = findUserCart(cartList, uid);
    let item = userCart.cart.find((p) => p.id === productId);
    if (item) {
        item.quantity = quantity;
        userCart.lastMod = getNowString();
        saveCartList(cartList);
    }
}

// Xoá 1 sản phẩm khỏi giỏ
function removeFromCart(uid, productId) {
    let cartList = loadCartList();
    let userCart = findUserCart(cartList, uid);
    userCart.cart = userCart.cart.filter((p) => p.id !== productId);
    userCart.lastMod = getNowString();
    saveCartList(cartList);
}

export { loadCartList, saveCartList, getUserCart, addToCart, updateQuantity, removeFromCart };
