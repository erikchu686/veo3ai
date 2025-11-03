# M2 MacBook Setup Instructions

## Prerequisites for M2 MacBook

**No additional dependencies required!** All necessary libraries are bundled with the application.

### 1. System Requirements

- **macOS**: 10.12 (Sierra) or later
- **Architecture**: Apple Silicon (M1/M2/M3) - ARM64
- **Memory**: Minimum 4GB RAM

### 3. Running the Application

1. **Mount the DMG**: Double-click `UPZVideoAi-1.0.0-arm64.dmg`

2. **If you see "File is Damaged" error:**
   - **Method 1 (Easiest)**: Right-click on `UPZVideoAi.app` → Select "Open" → Click "Open" in dialog
   - **Method 2**: Run the fix script: `./install-fix.sh` (from Terminal)
   - **Method 3**: In Terminal: `sudo xattr -cr /Volumes/UPZVideoAi/UPZVideoAi.app`
   
   📖 See `FIX_INSTALL_ERROR.md` for detailed instructions in Vietnamese/English

3. **Install the App**: Drag `UPZVideoAi.app` to Applications folder

4. **First Launch**: 
   - Right-click the app → Open → Click "Open" (bypasses Gatekeeper)
   - Or go to System Settings → Privacy & Security → Allow the app

### 3. Troubleshooting

**If the app won't start:**
1. Check Console.app for error messages: `Console.app` → Search for "UPZVideoAi"
2. Try running from Terminal:
   ```bash
   /Applications/UPZVideoAi.app/Contents/MacOS/UPZVideoAi
   ```

**If you see "cannot be opened" or "file is damaged" error:**
- Right-click → Open (first time only)
- Or run in Terminal: `sudo xattr -cr /Applications/UPZVideoAi.app`
- See `FIX_INSTALL_ERROR.md` for complete troubleshooting guide

**Native dependency errors:**
- The app includes sqlite3 and keytar native modules for ARM64
- If issues occur, delete the app and reinstall from the DMG

### 4. Architecture Verification

To verify the app is built for ARM64:
```bash
file /Applications/UPZVideoAi.app/Contents/MacOS/UPZVideoAi
# Should show: Mach-O 64-bit executable arm64
```

## Notes

- The app is built specifically for Apple Silicon (ARM64)
- All native dependencies (sqlite3, keytar) are included and built for ARM64
- **No external dependencies required** - everything is bundled!
- Video merging functionality is currently disabled (no FFmpeg required)
- No code signing is applied (may trigger Gatekeeper warnings)

