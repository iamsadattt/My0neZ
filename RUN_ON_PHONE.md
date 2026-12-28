# Run MyOneZ on Your Phone

You can run MyOneZ on a phone in two ways:
- **Option 1 (Android, recommended):** Install the standalone APK — no PC or Expo Go required.
- **Option 2 (Android & iOS, local dev):** Run with **Expo Go (SDK 58)** connected to your PC backend (or the hosted API).

---

## Option 1: Install the Android APK (No PC Needed)

The published APK connects directly to the hosted backend (`https://myonez.vercel.app`).

1. Open the latest release on your Android phone:
   https://github.com/iamsadattt/My0neZ/releases/tag/v1.0.0
2. Download **`MyoneZ.apk`** (~86 MB) from **Assets**.
3. Tap the downloaded APK to install it. If prompted, allow **Install unknown apps** for your browser or file manager.
4. Open **MyOneZ**, create an account (or log in), and verify with the 6-digit email OTP code.
5. Allow **Notifications** when prompted so scheduled message and check-in reminders appear in your system tray.

---

## Option 2: Run with Expo Go (Local Development)

Your PC and phone must be connected to the **same Wi-Fi network**.

### 1. Start the Backend (on PC)

From the repository root:

```bash
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS / Linux:      source .venv/bin/activate

python -m pip install -r requirements.txt
cp .env.example .env    # Windows PowerShell: Copy-Item .env.example .env
```

If you are not configuring SMTP locally, add (or update) this line in `.env` so OTP codes print in the terminal **and** display directly on the app's verification screen:

```text
EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend
```

*(The development settings automatically load the root `.env` file and use SQLite at `backend/db.sqlite3`.)*

Then migrate, optionally seed demo data, and run the server:

```bash
cd backend
python manage.py migrate
python manage.py seed_demo          # Optional: demo@example.com / Demo-password-123
python manage.py runserver 0.0.0.0:8000
```

> `0.0.0.0` is required so your phone can reach the server on your local network. If Windows Firewall prompts you, click **Allow**.

### 2. Find Your PC's Wi-Fi IP Address

- **Windows:** run `ipconfig` → copy **IPv4 Address** (e.g. `192.168.0.105`)
- **macOS:** run `ipconfig getifaddr en0`
- **Linux:** run `hostname -I`

Verify the connection by opening `http://<IP>:8000/health/` in your **phone's browser**. If you see `{"status": "ok"}`, your phone can reach the backend.

### 3. Start the App (on PC, in a second terminal)

```bash
cd Frontend
cp .env.example .env    # Windows PowerShell: Copy-Item .env.example .env
npm install
```

Edit `Frontend/.env` and set your backend URL (without a trailing slash or `/api/v1` — the app appends `/api/v1` automatically):

```text
EXPO_PUBLIC_API_URL=http://<IP>:8000
```

*(Tip: To skip running the local backend and connect Expo Go to the hosted server instead, set `EXPO_PUBLIC_API_URL=https://myonez.vercel.app`.)*

Start the Metro dev server:

```bash
npx expo start -c
```

### 4. Open on Your Phone

1. Install **Expo Go (SDK 58)**.
   - If Google Play still serves an older Expo Go SDK and you see **"Project is incompatible"**, uninstall the Play Store version and install the official SDK 58 APK (~216 MB; allow **Install unknown apps**):
     https://github.com/expo/expo-go-releases/releases/download/Expo-Go-58.0.5/Expo-Go-58.0.5.apk
2. Sign in to your Expo account in Expo Go (required by newer Expo Go versions).
3. Scan the QR code from the terminal:
   - **Android:** scan inside the **Expo Go** app.
   - **iPhone:** scan with the **Camera** app.

---

## Building a Standalone APK Yourself (Optional)

`Frontend/eas.json` already defines `preview` and `production` Android APK build profiles (both pointing to `https://myonez.vercel.app/`):

```bash
cd Frontend
npx eas-cli@latest build --platform android --profile preview
# or
npx eas-cli@latest build --platform android --profile production
```

*(If you are building under your own Expo account instead of the existing project, run `npx eas-cli@latest init` first to update `extra.eas.projectId` in `Frontend/app.json`.)*

---

## Good to Know

- **Notifications in Expo Go vs. APK:**
  - **Android Expo Go:** System push notifications are unavailable (removed from Android Expo Go in SDK 53+), so MyOneZ skips loading `expo-notifications` there to avoid SDK 58 crashes. The in-app **Notifications** screen still works normally.
  - **Standalone Android APK:** System tray notifications work automatically via local OS scheduled alarms (even when the app is closed) and foreground polling — no Firebase/FCM setup required. Remote Expo push on Android requires FCM configuration.
  - **iOS Expo Go:** `expo-notifications` loads normally.
- **After editing `.env`:** Always restart with `npx expo start -c` (`-c` clears Metro's cache).

---

## Troubleshooting

- **"Can't reach the server":**
  - Confirm both devices are on the exact same Wi-Fi network (not a guest network with client isolation).
  - Use your PC's LAN IP — never `localhost` or `127.0.0.1` — in `Frontend/.env`.
  - Confirm Django was started with `0.0.0.0:8000` and is allowed through your firewall.
  - Open `http://<IP>:8000/health/` from your phone's browser to verify connectivity.
- **Not receiving OTP emails locally:**
  - Make sure `EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend` is set in the root `.env`, then restart `runserver`.
- **"Project is incompatible" in Expo Go:**
  - Install **Expo Go (SDK 58)** using the official APK link in Step 4 above.
