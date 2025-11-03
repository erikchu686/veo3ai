#!/bin/bash

# Script to fix "File is Damaged" error for UPZVideoAi app
# This removes quarantine attributes that macOS adds to unsigned apps

echo "========================================="
echo "UPZVideoAi Installation Fix Script"
echo "========================================="
echo ""

# Check if DMG is mounted
if [ -d "/Volumes/UPZVideoAi" ]; then
    echo "Found DMG mounted at /Volumes/UPZVideoAi"
    APP_PATH="/Volumes/UPZVideoAi/UPZVideoAi.app"
    
    if [ -d "$APP_PATH" ]; then
        echo "Removing quarantine attributes from app..."
        sudo xattr -cr "$APP_PATH"
        echo "✓ Quarantine attributes removed!"
        echo ""
        echo "You can now drag the app to Applications and open it."
    else
        echo "❌ UPZVideoAi.app not found in DMG"
    fi
else
    # Check if app is in Applications
    APP_PATH="/Applications/UPZVideoAi.app"
    
    if [ -d "$APP_PATH" ]; then
        echo "Found app in Applications folder"
        echo "Removing quarantine attributes from app..."
        sudo xattr -cr "$APP_PATH"
        echo "✓ Quarantine attributes removed!"
        echo ""
        echo "You can now open the app normally."
    else
        echo "❌ UPZVideoAi.app not found"
        echo ""
        echo "Please either:"
        echo "1. Mount the DMG first, or"
        echo "2. Drag the app to Applications folder"
    fi
fi

echo ""
echo "========================================="

