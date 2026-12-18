# Mixinocy

Website bán đồ điện tử viết bằng HTML, CSS và JavaScript thuần, không dùng framework hay thư viện. Người dùng có thể xem sản phẩm, đăng ký, đăng nhập và quản lý giỏ hàng. Dữ liệu người dùng được lưu ngay trong trình duyệt bằng `localStorage`.

![Trang chủ](docs/screenshots/home.png)

| Cửa hàng | Chi tiết sản phẩm | Đăng nhập |
|---|---|---|
| ![Trang cửa hàng](docs/screenshots/shop.png) | ![Trang chi tiết sản phẩm](docs/screenshots/product.png) | ![Trang đăng nhập](docs/screenshots/login.png) |

## Tính năng

- **Sản phẩm:** danh sách lấy từ `product.json`, trang chi tiết mở theo `?id=`, tự tính giá sau giảm và gợi ý sản phẩm cùng tag.
- **Tài khoản:** đăng ký, đăng nhập, ghi nhớ đăng nhập, đổi tên và đổi mật khẩu.
- **Giỏ hàng:** mỗi tài khoản có giỏ riêng. Có thể thêm, đổi số lượng, xóa và xem tổng tiền.
- **Quay lại đúng trang sau khi đăng nhập:** nếu phải đăng nhập để thêm hàng, người dùng được đưa về đúng sản phẩm đang xem.
- **Giao diện:** hiển thị được trên máy tính, máy tính bảng và điện thoại.

## Chạy thử

Trang tải dữ liệu bằng `fetch` nên phải chạy qua server, không mở trực tiếp file HTML được.

```bash
git clone https://github.com/Duy-cpu/web-test.git
cd web-test
python -m http.server 5500
```

Sau đó mở <http://localhost:5500/pages/index.html>.

Nếu dùng VS Code, có thể cài extension **Live Server** rồi bấm chuột phải vào `pages/index.html` và chọn **Open with Live Server**.

Tài khoản dùng thử:

| Email | Mật khẩu |
|---|---|
| `admin@admin.com` | `admin123` |

## Cấu trúc thư mục

```
├── pages/              Các trang HTML
├── assets/
│   ├── css/            CSS của từng trang, responsive.css dùng chung
│   ├── data/           product.json: danh sách sản phẩm
│   ├── images/
│   └── js/
└── docs/screenshots/   Ảnh dùng trong README
```

### Các trang

| File | Nội dung |
|---|---|
| `index.html` | Trang chủ |
| `shop.html` | Danh sách sản phẩm |
| `product.html?id=1` | Chi tiết một sản phẩm |
| `cart.html` | Giỏ hàng (cần đăng nhập) |
| `profile.html` | Hồ sơ cá nhân (cần đăng nhập) |
| `logging.html`, `register.html` | Đăng nhập, đăng ký |
| `news.html`, `blog.html` | Tin tức, bài viết |
| `about.html`, `contact.html` | Giới thiệu, liên hệ |
| `404.html` | Trang báo lỗi |

### Các file JavaScript

| File | Nhiệm vụ |
|---|---|
| `product.js` | Hiện danh sách sản phẩm ở trang Shop |
| `product-detail.js` | Hiện chi tiết sản phẩm, nút thêm giỏ hàng |
| `cart.js` | Đọc và ghi giỏ hàng |
| `cart-page.js` | Hiện trang giỏ hàng |
| `user.js` | Đọc và cập nhật tài khoản |
| `login.js`, `register.js` | Kiểm tra form đăng nhập, đăng ký |
| `profile.js` | Trang hồ sơ, đổi mật khẩu |
| `auth-nav.js` | Menu trên cùng: nút Login, avatar, giỏ hàng thu nhỏ |

## Dữ liệu lưu trong trình duyệt

| Key trong `localStorage` | Nội dung |
|---|---|
| `userList` | Danh sách tài khoản đã đăng ký |
| `currentUser` | Tài khoản đang đăng nhập |
| `rememberMe` | Có giữ đăng nhập khi mở lại trình duyệt hay không |
| `cartList` | Giỏ hàng của từng tài khoản |

Muốn đưa trang về trạng thái ban đầu, mở Console của trình duyệt và chạy `localStorage.clear()`.

## Thêm sản phẩm

Thêm một mục vào `product_list` trong `assets/data/product.json`, với `id` không trùng sản phẩm khác:

```json
{
    "id": 13,
    "name": "Tên sản phẩm",
    "brand": "Hãng",
    "price": 199.99,
    "sales": true,
    "discount": 0.8,
    "availability": true,
    "star_rating": 5,
    "reviews": 10,
    "tag": ["Accessories"],
    "image": "https://example.com/anh.jpg",
    "description": "Mô tả ngắn"
}
```

`discount` là phần giá còn lại: `0.8` nghĩa là bán bằng 80% giá gốc (giảm 20%). Giá giảm chỉ áp dụng khi `sales` là `true`.

## Giới hạn hiện tại

- Đây là project học tập, chưa có backend. Mật khẩu lưu dạng chữ thường trong trình duyệt, nên **đừng dùng mật khẩu thật** khi đăng ký.
- Ô tìm kiếm và bộ lọc ở trang Shop mới có giao diện, chưa hoạt động.
- Chưa có bước thanh toán. Nút **Buy Now** chỉ thêm hàng vào giỏ rồi mở trang giỏ hàng.
- Ảnh sản phẩm lấy từ link ngoài nên cần có mạng.

## Giấy phép

Phát hành theo giấy phép [MIT](LICENSE.txt).
