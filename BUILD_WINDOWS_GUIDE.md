# Hướng dẫn Build Windows Installer

## ⚡ Giải pháp nhanh nhất: GitHub Actions

Nếu bạn có repository trên GitHub, cách đơn giản nhất là dùng GitHub Actions để build tự động.

### Cách sử dụng:

1. **Push code lên GitHub** (nếu chưa có)
   ```bash
   git add .
   git commit -m "Add Windows build configuration"
   git push origin main
   ```

2. **Vào GitHub Actions**
   - Vào repository trên GitHub
   - Click tab "Actions"
   - Chọn workflow "Build Windows Installer"
   - Click "Run workflow" → "Run workflow"

3. **Download installer**
   - Sau khi build xong (khoảng 5-10 phút)
   - Click vào workflow run
   - Download file từ "Artifacts" → "windows-installer"

✅ **Không cần máy Windows!** GitHub Actions sẽ tự động build cho bạn.

---

## 🖥️ Build trên Windows Machine (Nếu có)

Nếu bạn có máy Windows:

### Yêu cầu:
- Windows 10/11 (64-bit)
- Node.js 18+
- Visual Studio Build Tools (cho native modules)

### Các bước:

```powershell
# 1. Clone hoặc copy project
cd path\to\Veo3Ai

# 2. Cài đặt dependencies
npm install

# 3. Build production files
npm run build

# 4. Build Windows installer
npm run dist:win
```

File installer sẽ ở: `release/UPZVideoAi Setup 1.0.0.exe`

---

## 💻 Dùng Windows VM

Nếu bạn đang dùng macOS/Linux:

1. **Cài Windows VM** (VirtualBox, Parallels, VMware)
2. **Cài Node.js và dependencies** trong VM
3. **Build installer** trong VM
4. **Copy file .exe** ra ngoài

---

## 📦 Cấu hình đã sẵn sàng

✅ **NSIS Installer** - Professional installer  
✅ **Desktop Shortcut** - Tự động tạo  
✅ **Start Menu Shortcut** - Thêm vào Start Menu  
✅ **Native Dependencies** - sqlite3, keytar đã config  
✅ **Custom Install Path** - Cho phép chọn thư mục  

---

## 🎯 Khuyến nghị

**Giải pháp tốt nhất:** Dùng GitHub Actions
- ✅ Miễn phí
- ✅ Tự động
- ✅ Không cần máy Windows
- ✅ File sẵn sàng download

**File workflow đã được tạo:** `.github/workflows/build-windows.yml`

Chỉ cần push lên GitHub và chạy workflow!

---

## ❓ Troubleshooting

### GitHub Actions build fails:
- Check Node.js version (cần 18+)
- Verify package.json syntax
- Check Actions logs để xem lỗi chi tiết

### Native dependencies error:
- GitHub Actions tự động cài Visual Studio Build Tools
- Nếu vẫn lỗi, check Electron version compatibility

### Installer too large:
- Normal size: ~150-250 MB
- Bao gồm tất cả dependencies và Electron runtime

