// Hàm chính: tải dữ liệu sản phẩm từ file JSON rồi hiển thị lên trang
export async function renderProductPage(jsonUrl, containerId) {
    // Bước 1: Tìm khung chứa trên trang bằng id
    const container = document.getElementById(containerId);
    if (!container) {
        console.error(`Không tìm thấy element có id="${containerId}"`);
        return;
    }

    // Bước 2: Hiện dòng chữ "đang tải" trong lúc chờ dữ liệu
    container.innerHTML = '<p class="status-message">Đang tải danh sách...</p>';

    try {
        // Bước 3: Tải file JSON
        const response = await fetch(jsonUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        // Bước 4: Đổi JSON thành object JavaScript
        const data = await response.json();
        const products = data.product_list || [];

        // Bước 5: Không có sản phẩm thì báo
        if (products.length === 0) {
            container.innerHTML = '<p class="status-message">Chưa có sản phẩm nào để hiển thị.</p>';
            return;
        }

        // Bước 6: Tạo thẻ HTML cho từng sản phẩm rồi ghép lại
        let allCards = "";
        for (let i = 0; i < products.length; i++) {
            allCards += createProductCard(products[i]);
        }

        // Bước 7: Đưa toàn bộ thẻ vào trang
        container.innerHTML = allCards;
    } catch (error) {
        console.error("Lỗi khi hiển thị sản phẩm:", error);
        container.innerHTML = `
            <div class="status-box status-error">
                <div class="status-icon">⚠</div>
                <h3>Unable to load products</h3>
                <p>Something went wrong while loading the product list. Please try again in a moment.</p>
                <button class="status-retry" type="button">Try again</button>
            </div>
        `;

        // Bấm "Try again" thì tải lại danh sách
        container.querySelector(".status-retry").addEventListener("click", () => {
            renderProductPage(jsonUrl, containerId);
        });
    }
}

// Hàm phụ: nhận vào một sản phẩm, trả về HTML của thẻ sản phẩm (product card)
function createProductCard(product) {
    // Sao: số sao vàng theo star_rating, còn lại là sao rỗng
    const stars =
        "★".repeat(product.star_rating) +
        `<span class="star-empty">${"★".repeat(5 - product.star_rating)}</span>`;

    // Có giảm giá thật khi sales = true và discount < 1
    const detailUrl = `./product.html?id=${product.id}`;
    const hasDiscount = product.sales && product.discount < 1;
    const salePrice = (product.price * product.discount).toFixed(2);

    // Giá: nếu giảm giá thì hiện giá mới + giá cũ gạch ngang
    let priceHTML = "";
    if (hasDiscount) {
        priceHTML = `
            <span class="current-price sale">$${salePrice}</span>
            <span class="old-price">$${product.price.toFixed(2)}</span>
        `;
    } else {
        priceHTML = `<span class="current-price">$${product.price.toFixed(2)}</span>`;
    }

    return `
        <div class="tsi-item">
            <a href="${detailUrl}" class="product-link">
                ${product.sales ? '<span class="badge-sale">Sale!</span>' : ""}
                <div class="tsi-img">
                    <a href="./product.html?id=${product.id}">
                        <img src="${product.image}" alt="${product.name}" />
                    </a>
                </div>
                <div class="tsi-info">
                    <span class="tsi-cate">${product.tag.join(", ").toUpperCase()}</span>
                    <a href="./product.html?id=${product.id}" class="tsi-name">${product.name}</a>
                    <div class="tsi-rating">
                        <span class="stars">${stars}</span>
                        <span class="review-count">${product.reviews} Reviews</span>
                    </div>
                    <div class="tsi-price">
                        ${priceHTML}
                    </div>
                </div>
            </a>
        </div>
    `;
}