# Cách tạo file .exe cài đặt Windows

## ⚠️ Vấn đề hiện tại

Bạn đang ở trên **macOS** (không phải Windows), nên **KHÔNG THỂ** build file .exe trực tiếp từ đây.

Lý do: Native dependencies (sqlite3, keytar) cần được compile cho Windows, và điều này chỉ có thể làm trên máy Windows.

---

## ✅ Giải pháp 1: Dùng GitHub Actions (KHÔYẾN NGHỊ - Dễ nhất)

### Bước 1: Đảm bảo bạn có GitHub repository

```bash
# Kiểm tra xem đã có git repo chưa
git status

# Nếu chưa có, tạo repo mới:
git init
git add .
git commit -m "Initial commit"
```

### Bước 2: Push lên GitHub

```bash
# Tạo repository mới trên GitHub (github.com)
# Sau đó push code:

git remote add origin https://github.com/your-username/Veo3Ai.git
git push -u origin main
```

### Bước 3: Chạy GitHub Actions

1. Vào GitHub repository của bạn
2. Click tab **"Actions"**
3. Chọn workflow **"Build Windows Installer"**
4. Click **"Run workflow"** (góc phải trên)
5. Click **"Run workflow"** một lần nữa

### Bước 4: Đợi và Download

- Đợi khoảng **5-10 phút** để build xong
- Click vào workflow run vừa chạy
- Scroll xuống phần **"Artifacts"**
- Download file **"windows-installer"**
- Giải nén file zip → Bạn sẽ có file **`.exe`**

✅ **Xong! File .exe đã sẵn sàng!**

---

## 🖥️ Giải pháp 2: Build trên máy Windows

Nếu bạn có máy Windows (hoặc Windows VM):

### Yêu cầu:
- Windows 10/11 (64-bit)
- Node.js 18+ → Download: https://nodejs.org/
- Visual Studio Build Tools → Download: https://visualstudio.microsoft.com/downloads/
  - Chọn: "Desktop development with C++"

### Các bước:

1. **Copy project sang máy Windows**
   - Zip folder Veo3Ai
   - Copy sang Windows
   - Giải nén

2. **Mở PowerShell hoặc Command Prompt** trên Windows

3. **Chạy các lệnh:**

```powershell
# Vào thư mục project
cd path\to\Veo3Ai

# Cài đặt dependencies
npm install

# Build production files
npm run build

# Build Windows installer
npm run dist:win
```

4. **File .exe sẽ ở:**
   ```
   release/UPZVideoAi Setup 1.0.0.exe
   ```

---

## 💻 Giải pháp 3: Dùng Windows VM

Nếu bạn đang dùng macOS/Linux:

1. **Cài đặt VirtualBox hoặc Parallels Desktop**
2. **Tạo Windows VM** (cần Windows ISO)
3. **Cài Node.js và Visual Studio Build Tools** trong VM
4. **Copy project vào VM**
5. **Build trong VM**
6. **Copy file .exe ra ngoài**

---

## 🚀 Giải pháp 4: Dùng CI/CD khác

Nếu không dùng GitHub, có thể dùng:
- **Azure DevOps Pipelines** (miễn phí)
- **CircleCI** (có free tier)
- **Travis CI** (có free tier)

---

## 📋 Tóm tắt

| Phương pháp | Độ khó | Thời gian | Chi phí |
|------------|--------|-----------|---------|
| GitHub Actions | ⭐ Dễ | 5-10 phút | Miễn phí |
| Windows Machine | ⭐⭐ Trung bình | 15-30 phút | Cần máy Windows |
| Windows VM | ⭐⭐⭐ Khó | 30-60 phút | Cần Windows license |
| CI/CD khác | ⭐⭐ Trung bình | Tùy service | Có thể miễn phí |

---

## 🎯 KHUYẾN NGHỊ

**Dùng GitHub Actions** - Đơn giản, nhanh, miễn phí!

Workflow đã được tạo sẵn tại: `.github/workflows/build-windows.yml`

Chỉ cần:
1. Push code lên GitHub
2. Click "Run workflow"
3. Download file .exe

---

## ❓ Câu hỏi thường gặp

**Q: Tại sao không build được từ macOS?**  
A: Native modules (sqlite3, keytar) cần compile cho Windows, cần Visual Studio Build Tools chỉ có trên Windows.

**Q: File .exe có lớn không?**  
A: Khoảng 150-250 MB (bao gồm Electron runtime và tất cả dependencies)

**Q: Có cần code signing không?**  
A: Không bắt buộc, nhưng Windows Defender có thể cảnh báo. User cần click "More info" → "Run anyway"

**Q: Có thể build cho cả 32-bit và 64-bit không?**  
A: Có, nhưng hiện tại chỉ config cho 64-bit (x64). Có thể thêm ia32 trong package.json nếu cần.

---

## 📝 Checklist

- [ ] GitHub repository đã có
- [ ] Code đã push lên GitHub
- [ ] GitHub Actions workflow đã chạy
- [ ] File .exe đã download về
- [ ] Test file .exe trên máy Windows

**Nếu cần help với bất kỳ bước nào, cho tôi biết!** 🚀

