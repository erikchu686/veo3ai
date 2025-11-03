# Building Windows Installer

## Prerequisites

**Important:** To build Windows installers, you need to run the build command on a **Windows machine**.

The Windows installer requires:
- Windows 10/11 (64-bit recommended)
- Node.js 18+ installed
- Visual Studio Build Tools (for native dependencies)

## Building on Windows

### 1. Install Dependencies

```powershell
npm install
```

This will automatically rebuild native dependencies (sqlite3, keytar) for Windows.

### 2. Build Production Files

```powershell
npm run build
```

### 3. Build Windows Installer

```powershell
npm run dist:win
```

Or build for specific architecture:
```powershell
npm run dist:win -- --x64
npm run dist:win -- --ia32
```

## Output Files

After building, you'll find:
- **Installer**: `release/UPZVideoAi Setup 1.0.0.exe` (NSIS installer)
- **Uninstaller**: Included in installer
- **Location**: `release/win-unpacked/` (for testing)

## Installer Features

- **Custom installation directory**: Users can choose where to install
- **Desktop shortcut**: Automatically created
- **Start menu shortcut**: Added to Start Menu
- **Uninstaller**: Full uninstall support

## Native Dependencies

The installer includes all native modules:
- ✅ **sqlite3**: Database operations
- ✅ **keytar**: Secure credential storage (Windows Credential Manager)
- ✅ All bundled and ready to use

## Notes

- The app is **not code-signed** - Windows Defender may show warnings
- Users may need to click "More info" → "Run anyway" on first launch
- FFmpeg functionality is disabled (same as macOS version)

## Troubleshooting

### "App can't run" error:
1. Right-click installer → Properties → Unblock → OK
2. Run installer as Administrator if needed

### Native module errors:
- Ensure Visual Studio Build Tools are installed
- Rebuild native dependencies: `npm run postinstall`

### Build fails:
- Check Node.js version (needs 18+)
- Verify all dependencies are installed: `npm install`
- Check electron-builder version compatibility

---

## Building from macOS (Cross-compile)

**Note:** electron-builder cannot create Windows installers on macOS. You have two options:

1. **Use a Windows VM or remote Windows machine**
2. **Use GitHub Actions** or CI/CD to build Windows installers

### GitHub Actions Example

Create `.github/workflows/build-windows.yml`:

```yaml
name: Build Windows

on:
  push:
    branches: [ main ]

jobs:
  build:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm install
      - run: npm run build
      - run: npm run dist:win
      - uses: actions/upload-artifact@v3
        with:
          name: windows-installer
          path: release/*.exe
```

