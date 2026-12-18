// product-detail.js — hiển thị chi tiết sản phẩm trên product.html?id=3
// HTML có sẵn khung, JS chỉ tìm phần tử theo id rồi điền dữ liệu vào.
import { addToCart } from "./cart.js";

// Hàm chính: đọc id trên URL, tìm sản phẩm có id đó rồi hiển thị
export async function renderProductDetail(jsonUrl) {
    // Bước 1: Gắn sự kiện cho thumbnail, nút +/- và tab
    setupInteractions();

    // Bước 2: Lấy id từ URL. Ví dụ: product.html?id=3 -> "3"
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    // Nếu URL không có id thì báo lỗi
    if (!id) {
        showError("No product selected", "The link is missing a product id.");
        return;
    }

    document.getElementById("product-title").textContent = "Loading...";

    try {
        // Bước 3: Tải file JSON
        const response = await fetch(jsonUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();
        const products = data.product_list;

        // Bước 4: Tìm sản phẩm có id trùng với id trên URL
        // id trên URL là chữ ("3"), id trong JSON là số (3) nên phải đổi sang số
        let product = null;
        for (let i = 0; i < products.length; i++) {
            if (products[i].id === Number(id)) {
                product = products[i];
                break; // tìm thấy rồi thì dừng vòng lặp
            }
        }

        // Bước 5: Không tìm thấy sản phẩm
        if (!product) {
            showError("Product not found", "The product you are looking for does not exist.");
            return;
        }

        // Bước 6: Hiển thị chi tiết, sản phẩm liên quan và gắn nút giỏ hàng
        fillProductInfo(product);
        renderRelatedProducts(products, product);
        setupCartButtons(product);
    } catch (error) {
        console.error("Lỗi khi hiển thị chi tiết sản phẩm:", error);
        showError("Unable to load product", "Please run the page through Live Server and check the JSON path.");
    }
}

// Hàm phụ: tính giá sau giảm (không giảm thì trả về giá gốc)
function getPrice(product) {
    if (product.sales && product.discount < 1) {
        return product.price * product.discount;
    }
    return product.price;
}

// Hàm phụ: điền thông tin sản phẩm vào các phần tử có sẵn trong product.html
function fillProductInfo(product) {
    const price = getPrice(product);

    // Tiêu đề tab trình duyệt và breadcrumb
    document.title = product.name + " - Mixinocy";
    document.getElementById("breadcrumb-category").textContent = product.tag[0];
    document.getElementById("breadcrumb-name").textContent = product.name;

    // Ảnh chính và thumbnail (JSON chỉ có 1 ảnh nên dùng chung)
    document.getElementById("current-image").src = product.image;
    const thumbImages = document.querySelectorAll(".thumb-item img");
    for (let i = 0; i < thumbImages.length; i++) {
        thumbImages[i].src = product.image;
    }

    // Nhãn Sale!: không sale thì ẩn
    if (!product.sales) {
        document.getElementById("product-badge").style.display = "none";
    }

    // Hãng, tên, sao, số review
    document.getElementById("product-brand").textContent = product.brand;
    document.getElementById("product-title").textContent = product.name;
    document.getElementById("product-stars").innerHTML = createStars(product.star_rating);
    document.getElementById("product-review-count").textContent = `(${product.reviews} customer reviews)`;
    document.getElementById("tab-reviews-btn").textContent = `Reviews (${product.reviews})`;

    // Giá: nếu có giảm giá thì hiện thêm giá cũ gạch ngang
    let priceHTML = `<span class="price-current">$${price.toFixed(2)}</span>`;
    if (price < product.price) {
        priceHTML += `<span class="price-old">$${product.price.toFixed(2)}</span>`;
    }
    document.getElementById("product-price").innerHTML = priceHTML;

    // Mô tả
    document.getElementById("product-desc").textContent = product.description;
    document.getElementById("tab-desc").innerHTML = `<p>${product.description}</p>`;

    // Còn hàng / hết hàng
    if (product.availability) {
        document.getElementById("product-stock").textContent = "In stock";
    } else {
        document.getElementById("product-stock").textContent = "Out of stock";
        document.getElementById("stock-status").classList.add("out-of-stock");
    }

    // SKU, danh mục, tag
    let tagLinks = "";
    for (let i = 0; i < product.tag.length; i++) {
        if (i > 0) tagLinks += ", ";
        tagLinks += `<a href="./shop.html">${product.tag[i]}</a>`;
    }
    document.getElementById("product-sku").textContent = product.id;
    document.getElementById("product-categories").innerHTML = tagLinks;
    document.getElementById("product-tags").innerHTML = tagLinks;
}

// Hàm phụ: tạo chuỗi sao (sao vàng theo điểm, còn lại là sao rỗng)
function createStars(rating) {
    return "★".repeat(rating) + `<span class="star-empty">${"★".repeat(5 - rating)}</span>`;
}

// Hàm phụ: hiện 4 sản phẩm liên quan (có chung tag, không tính sản phẩm đang xem)
function renderRelatedProducts(products, current) {
    let allCards = "";
    let count = 0;

    for (let i = 0; i < products.length; i++) {
        const p = products[i];
        if (p.id === current.id) continue; // bỏ qua sản phẩm đang xem

        // Có ít nhất 1 tag trùng thì là sản phẩm liên quan
        const sameTag = p.tag.some((t) => current.tag.includes(t));
        if (sameTag) {
            allCards += createRelatedCard(p);
            count++;
        }
        if (count === 4) break; // đủ 4 thì dừng
    }

    document.getElementById("related-grid").innerHTML = allCards;
}

// Hàm phụ: nhận vào một sản phẩm, trả về HTML thẻ sản phẩm liên quan
function createRelatedCard(product) {
    return `
        <div class="product-card">
            <div class="card-thumb">
                <a href="./product.html?id=${product.id}">
                    <img src="${product.image}" alt="${product.name}" />
                </a>
            </div>
            <span class="card-category">${product.tag[0]}</span>
            <a href="./product.html?id=${product.id}" class="card-title">${product.name}</a>
            <div class="card-price">$${getPrice(product).toFixed(2)}</div>
        </div>
    `;
}

// Hàm phụ: gắn sự kiện cho nút Add to cart và Buy Now
function setupCartButtons(product) {
    const addButton = document.querySelector(".btn-add-cart");
    const buyButton = document.querySelector(".btn-buy-now");

    // Hết hàng thì khoá 2 nút
    if (!product.availability) {
        addButton.disabled = true;
        buyButton.disabled = true;
        return;
    }

    // Add to cart: thêm vào giỏ
    addButton.addEventListener("click", () => {
        if (addProductToCart(product)) {
            alert("Added to cart!");
        }
    });

    // Buy Now: thêm vào giỏ rồi sang trang giỏ hàng
    buyButton.addEventListener("click", () => {
        if (addProductToCart(product)) {
            window.location.href = "./cart.html";
        }
    });
}

// Hàm phụ: thêm sản phẩm vào giỏ. Trả về true nếu thêm được, false nếu chưa đăng nhập
function addProductToCart(product) {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (!currentUser) {
        alert("Please login to add products to your cart.");

        // Lấy tên trang + id hiện tại, ví dụ "product.html?id=3"
        const currentPage = "product.html" + window.location.search;

        // encodeURIComponent: đổi ? = & thành mã %3F %3D... để không lẫn với URL của trang login
        window.location.href = "./logging.html?redirect=" + encodeURIComponent(currentPage);
        return false;
    }

    const quantity = Number(document.getElementById("product-qty").value);
    addToCart(currentUser.email, product.id, quantity);
    return true;
}

// Hàm phụ: hiện hộp báo lỗi, ẩn tab và sản phẩm liên quan (đang là dữ liệu mẫu)
function showError(title, message) {
    document.querySelector(".product-intro-grid").innerHTML = `
        <div class="status-box status-error">
            <div class="status-icon">⚠</div>
            <h3>${title}</h3>
            <p>${message}</p>
            <a class="status-retry" href="./shop.html">Back to shop</a>
        </div>
    `;
    document.querySelector(".product-tabs-section").style.display = "none";
    document.querySelector(".related-section").style.display = "none";
}

// Hàm phụ: gắn sự kiện cho thumbnail, nút +/- và tab
function setupInteractions() {
    // Bấm thumbnail thì đổi ảnh chính
    const thumbs = document.querySelectorAll(".thumb-item");
    for (let i = 0; i < thumbs.length; i++) {
        thumbs[i].addEventListener("click", () => {
            document.getElementById("current-image").src = thumbs[i].querySelector("img").src;
            for (let j = 0; j < thumbs.length; j++) {
                thumbs[j].classList.remove("active");
            }
            thumbs[i].classList.add("active");
        });
    }

    // Nút +/-: data-qty là 1 hoặc -1, số lượng nhỏ nhất là 1
    const qtyInput = document.getElementById("product-qty");
    const qtyButtons = document.querySelectorAll("[data-qty]");
    for (let i = 0; i < qtyButtons.length; i++) {
        qtyButtons[i].addEventListener("click", () => {
            const newQty = Number(qtyInput.value) + Number(qtyButtons[i].dataset.qty);
            if (newQty >= 1) {
                qtyInput.value = newQty;
            }
        });
    }

    // Bấm tab: bỏ active ở tất cả, rồi bật tab được bấm
    const tabButtons = document.querySelectorAll(".tab-btn");
    const tabPanes = document.querySelectorAll(".tab-pane");
    for (let i = 0; i < tabButtons.length; i++) {
        tabButtons[i].addEventListener("click", () => {
            for (let j = 0; j < tabButtons.length; j++) {
                tabButtons[j].classList.remove("active");
                tabPanes[j].classList.remove("active");
            }
            tabButtons[i].classList.add("active");
            document.getElementById(tabButtons[i].dataset.tab).classList.add("active");
        });
    }
}
