let mockUserData = [
    {
        "email": "admin@admin.com",
        "password": "admin123",
    }
];

function loadUserData() {
    //Get UserData từ LocalStorage
    let UserData = JSON.parse(localStorage.getItem("userList")) // parse là chuyển đổi từ chuỗi JSON sang đối tượng JavaScript
    //Nếu UserData không tồn tại thì tạo mới UserData và lưu vào LocalStorage
    if (!UserData) {
        // Gắn UserData bằng mockUserData (tk mặc định)
        UserData = mockUserData;
        // Lưu UserData vào LocMowalStorage
        localStorage.setItem("userList", JSON.stringify(mockUserData));
    }

    //Trường hợp danh sách người dùng (UserData)
    //Trường hợp 1: Trả về danh sách mặc định (mockUserData)
    //Trường hợp 2: Trả về danh sách dưới dạng LocalStorage 
    return UserData;
}

function getUserData() {
    let currentUser = JSON.parse(localStorage.getItem("currentUser"));
    return currentUser;
}
// Cập nhật thông tin người dùng đang đăng nhập (vd: { name, avatar })
// Sửa cả trong danh sách userList lẫn currentUser. Không cho sửa email (email là ID).
function updateCurrentUser(changes) {
    let currentUser = getUserData();
    if (!currentUser) return null;

    // Sửa currentUser trước, rồi chép sang tài khoản trùng email trong userList
    Object.assign(currentUser, changes);

    let userList = loadUserData();
    for (let i = 0; i < userList.length; i++) {
        if (userList[i].email === currentUser.email) {
            Object.assign(userList[i], changes);
            break;
        }
    }

    localStorage.setItem("userList", JSON.stringify(userList));
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
    return currentUser;
}

export { loadUserData, getUserData, updateCurrentUser }