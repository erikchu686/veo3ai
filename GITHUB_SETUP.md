# Hướng dẫn Setup và Build trên GitHub

## 🚀 Quick Start

### Bước 1: Kiểm tra Git Repository

Repository đã sẵn sàng! Chỉ cần push lên GitHub.

### Bước 2: Tạo Repository trên GitHub

1. Đăng nhập vào **github.com**
2. Click nút **"+"** (góc phải trên) → **"New repository"**
3. Điền thông tin:
   - **Repository name**: `Veo3Ai` (hoặc tên bạn muốn)
   - **Description**: "Desktop app for video automation"
   - **Visibility**: Public hoặc Private (tùy bạn)
   - ⚠️ **KHÔNG** check "Initialize with README" (vì đã có code)
4. Click **"Create repository"**

### Bước 3: Push Code lên GitHub

Copy và chạy lệnh này (thay `YOUR_USERNAME` bằng username GitHub của bạn):

```bash
cd /Users/erikchu/Desktop/Project_2025/Veo3Ai

# Thêm tất cả files mới (bao gồm GitHub Actions workflow)
git add .

# Commit nếu có thay đổi
git commit -m "Add Windows build configuration and GitHub Actions workflow"

# Thêm remote (thay YOUR_USERNAME và REPO_NAME)
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# Push lên GitHub
git push -u origin main
```

**Hoặc nếu đã có remote:**

```bash
git add .
git commit -m "Add Windows build configuration"
git push origin main
```

### Bước 4: Chạy GitHub Actions Workflow

1. Vào repository trên GitHub (github.com/YOUR_USERNAME/Veo3Ai)
2. Click tab **"Actions"** (menu trên cùng)
3. Nếu thấy workflow **"Build Windows Installer"**, click vào
4. Click nút **"Run workflow"** (góc phải trên)
5. Chọn branch **"main"**
6. Click **"Run workflow"** (màu xanh)

### Bước 5: Đợi Build và Download

1. Đợi khoảng **5-10 phút** để build xong
   - Có thể xem progress real-time trong Actions tab
   - Icon vàng = đang chạy
   - Icon xanh = thành công ✅
   - Icon đỏ = thất bại ❌

2. Khi build xong:
   - Click vào workflow run vừa chạy
   - Scroll xuống phần **"Artifacts"**
   - Click vào **"windows-installer"**
   - Download file zip
   - Giải nén → Bạn sẽ có file **`.exe`** 🎉

## 📋 Checklist

- [ ] Đã tạo repository trên GitHub
- [ ] Đã push code lên GitHub
- [ ] Đã chạy GitHub Actions workflow
- [ ] Đã download file .exe từ Artifacts

## 🔍 Kiểm tra Workflow

Workflow file đã được tạo tại: `.github/workflows/build-windows.yml`

Workflow này sẽ:
- ✅ Setup Node.js 18
- ✅ Cài đặt dependencies
- ✅ Build production files
- ✅ Build Windows installer (.exe)
- ✅ Tạo artifact để download

## ❓ Troubleshooting

### Lỗi: "Repository not found"
- Kiểm tra URL remote: `git remote -v`
- Đảm bảo đã tạo repository trên GitHub
- Kiểm tra username/repo name đúng chưa

### Lỗi: "Permission denied"
- Kiểm tra đã đăng nhập GitHub chưa
- Có thể cần Personal Access Token
- Hoặc dùng SSH key

### Workflow không chạy
- Kiểm tra file `.github/workflows/build-windows.yml` có trong repo chưa
- Đảm bảo đã push lên GitHub
- Kiểm tra Actions tab có enabled chưa (Settings → Actions)

### Build fails
- Xem logs trong Actions để biết lỗi chi tiết
- Thường là lỗi dependencies hoặc build config
- Check Node.js version compatibility

## 🎯 Sau khi có file .exe

File installer sẽ ở dạng:
- `UPZVideoAi Setup 1.0.0.exe` (~150-250 MB)

Có thể:
- ✅ Phân phối cho người dùng Windows
- ✅ Test trên máy Windows
- ✅ Upload lên website/download page

## 💡 Tips

- Mỗi lần push code mới, có thể chạy lại workflow để build version mới
- GitHub Actions có free tier: 2,000 phút/tháng cho private repo
- Public repo: Unlimited phút
- Artifacts được lưu 30 ngày (có thể tăng trong workflow)

---

**Nếu gặp vấn đề, kiểm tra Actions logs để xem chi tiết lỗi!** 🚀

