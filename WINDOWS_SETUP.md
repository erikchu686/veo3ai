# Hướng dẫn Build và Cài đặt trên Windows

## ⚠️ Lưu ý quan trọng

**Windows installer phải được build trên máy Windows.** Không thể build Windows installer từ macOS do native dependencies cần được compile cho Windows.

## Yêu cầu để Build trên Windows

### 1. Phần mềm cần thiết

- **Windows 10/11** (64-bit)
- **Node.js 18+** - Download từ [nodejs.org](https://nodejs.org/)
- **Visual Studio Build Tools** hoặc **Visual Studio Community**
  - Download: [Visual Studio](https://visualstudio.microsoft.com/downloads/)
  - Cài đặt: Chọn "Desktop development with C++" workload

### 2. Cài đặt Dependencies

Mở **PowerShell** hoặc **Command Prompt** và chạy:

```powershell
# Clone hoặc copy project vào Windows machine
cd path\to\Veo3Ai

# Cài đặt dependencies
npm install
```

Lệnh này sẽ tự động rebuild native dependencies (sqlite3, keytar) cho Windows.

### 3. Build Production Files

```powershell
npm run build
```

### 4. Build Windows Installer

```powershell
npm run dist:win
```

Sau khi build xong, file installer sẽ ở: `release/UPZVideoAi Setup 1.0.0.exe`

## Tính năng Installer

✅ **Tùy chọn thư mục cài đặt** - Người dùng có thể chọn nơi cài đặt  
✅ **Desktop shortcut** - Tự động tạo shortcut trên Desktop  
✅ **Start Menu shortcut** - Thêm vào Start Menu  
✅ **Uninstaller** - Hỗ trợ gỡ cài đặt hoàn toàn

## Native Dependencies

Installer đã bao gồm tất cả native modules:
- ✅ **sqlite3** - Database operations
- ✅ **keytar** - Lưu trữ credentials an toàn (Windows Credential Manager)
- ✅ Tất cả đã được bundle sẵn

## Cài đặt cho Người dùng

### Cách 1: Chạy Installer

1. Double-click `UPZVideoAi Setup 1.0.0.exe`
2. Nếu Windows Defender cảnh báo: Click "More info" → "Run anyway"
3. Làm theo hướng dẫn installer
4. Chọn thư mục cài đặt (tùy chọn)
5. Click "Install"

### Cách 2: Nếu gặp lỗi "Windows protected your PC"

1. Right-click vào file `.exe`
2. Chọn "Properties"
3. Ở cuối, check "Unblock" → OK
4. Chạy lại installer

## Troubleshooting

### Lỗi khi build: "Cannot build native dependency"

**Nguyên nhân:** Thiếu Visual Studio Build Tools

**Giải pháp:**
1. Cài đặt Visual Studio Community
2. Chọn workload "Desktop development with C++"
3. Chạy lại: `npm install`

### Lỗi: "App can't run" sau khi cài đặt

**Giải pháp:**
- Windows Defender đang chặn
- Right-click app → Properties → Unblock
- Hoặc thêm exception trong Windows Defender

### Lỗi: "Node version mismatch"

**Giải pháp:**
- Cần Node.js 18 trở lên
- Check version: `node --version`
- Update nếu cần: Download từ nodejs.org

## Build từ macOS (Không khả thi)

❌ **Không thể build Windows installer từ macOS**

Có 2 lựa chọn:

1. **Dùng Windows VM hoặc Windows machine**
2. **Dùng CI/CD** (GitHub Actions, Azure DevOps, etc.)

### GitHub Actions Example

Xem file `WINDOWS_BUILD.md` để có ví dụ GitHub Actions workflow.

---

## Tóm tắt

- ✅ Build trên Windows machine
- ✅ Cần Visual Studio Build Tools
- ✅ Native dependencies tự động build
- ✅ Installer bao gồm tất cả dependencies
- ✅ FFmpeg đã bị disable (không cần cài)

