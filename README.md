# FNAC-28 Monitor

[README Spanish](README-ES.md) , [README Portuguese](README-PT-BR.md)

![version](https://img.shields.io/badge/version-1.0.0-blue)
![license](https://img.shields.io/badge/license-GPLv3-blue)
![electron](https://img.shields.io/badge/electron-28.0.0-blue)
![node-hid](https://img.shields.io/badge/node--hid-2.1.0-green)

**FNAC-28 Monitor** is a cross-platform desktop application for real-time monitoring of the **FNIRSI FNAC-28** USB tester (and devices compatible with the `0483:003B` protocol). It allows for the visualization of voltage, current, power, temperature, D+/D- data lines, the active charging protocol, accumulated mAh/mWh, cable resistance, and diagnostics for charging circuits.

![Screenshot](img/screen_capture.png)


## 🤝 Credits and Development

This project is the result of a collaboration between artificial intelligence and human development:

- **Core development and architecture**: Developed by Qwen3.7 (an AI model from Alibaba Cloud).
- **Co-developer and fine-tuning**: Alejandro García (GitHub: adga137) – responsible for oversight, programming fixes, UI/UX adjustments, hardware testing, reverse engineering of the USB-HID protocol, and visual optimization.

**Reverse-engineered protocol** based on the work of:
- [hello-world-dot-c/fnirsi-usb-power-meter](https://github.com/hello-world-dot-c/fnirsi-usb-power-meter)
- [baryluk/fnirsi-usb-power-data-logger](https://github.com/baryluk/fnirsi-usb-power-data-logger)


## 📝 Licence

This project is licensed under the **GNU General Public License v3.0**.
The project author is **Alejandro García**, a programmer.

This means you are free to use, study, modify, and redistribute this software, provided that any distributed version—whether modified or not—retains the same GPLv3 license and is accompanied by the corresponding source code (or a valid means to obtain it).

Please refer to the [LICENSE](LICENSE.md) file for further details.

Official license: https://www.gnu.org/licenses/gpl-3.0.html


## ☕ Support Development

If you find this application useful and would like to support its maintenance, bug fixes, and the development of future features, you can make a donation using the following methods:

- **Binance ID**: `[60122342]`
- **Bitcoin (BTC)**: `[1PFp17P2fHH1kwywHsuR84XDU9jZfXR6gU]`
- **Litecoin (LTC)**: `[LRqgbivRfHTqk3S2iU5QKN5Hsfnqufzikj]`

Any contribution, no matter how small, is deeply appreciated and goes directly toward the continuous improvement of the project.

## ✨ Characteristics

- 🔌 **Real-time data reading** from the FNIRSI FNAC-28 tester via USB-HID
- ⚡ **Precise measurements**: Voltage (V), Current (A), Power (W), Temperature (°C)
- 📊 **Real-time oscilloscope-style graphing** using Chart.js
- 🔋 **Energy accumulation**: mAh, mWh, and charging duration
- 📡 **Automatic charging protocol detection** (18+ protocols)
- 🔧 **USB cable resistance measurement** (reference vs. real-time comparison)
- 🛠️ **Charging circuit diagnostics**: fault detection, stability analysis, and recommendations
- 📄 **Data export to CSV** for further analysis
- 🌓 **Modern interface** featuring a "glassmorphism" design, inspired by the physical tester's LCD screen
- 📦 **Cross-platform**: Windows, macOS, and Linux
- 🔒 **Secure**: `contextIsolation` and `contextBridge` enabled
- 💾 **Preference persistence** (language, theme, and last-used settings)

## 🖥️ Application Views

| View | Description |
|-------|-------------|
| **Main** | Large cards displaying real-time Voltage, Current, and Power |
| **Detailed** | A replica of the physical tester’s LCD screen, showing all data |
| **Graph** | Real-time oscilloscope view for V, A, and W |
| **Cable Resistance** | Measurement of USB cable resistance (mΩ) |
| **Protocols** | Visual detection of the active charging protocol |
| **Repair** | Fault diagnosis, stability analysis, and recommendations |

## 📡 Protocolos de Carga Soportados

| Code | Protocol |
|--------|-----------|
| `0x01` | BC1.2 DCP (5V standard) |
| `0x02` | BC1.2 CDP |
| `0x03` | BC1.2 SDP |
| `0x04` | Apple 1A |
| `0x05` | Apple 2.1A |
| `0x06` | Apple 2.4A |
| `0x07` | Samsung AFC |
| `0x08` | Huawei FCP |
| `0x09` | QC 2.0 |
| `0x0A` | QC 3.0 |
| `0x0B` | QC 4.0 |
| `0x0C` | USB PD |
| `0x0D` | MTK PE+ |
| `0x0E` | MTK PE 2.0 |
| `0x0F` | SCP (Huawei SuperCharge) |
| `0x10` | VOOC (OPPO) |
| `0x11` | SuperVOOC |
| `0x12` | UFCS |


## ⚙️ Configuration by Operating System

The FNAC-28 communicates via **USB-HID** (VID `0x0483`, PID `0x003B`). Each operating system requires specific configuration to allow access to the device.

### 🐧 Linux (Debian, Ubuntu, Fedora, Arch, etc.)

Linux treats HID devices as files located at `/dev/hidrawX`. By default, only `root` has access. You must create a **udev rule** to grant access to regular users.

#### Step 1: Create the udev rule

```bash
sudo nano /etc/udev/rules.d/99-fnirsi.rules
```

Paste the following content:

```text
# FNIRSI FNAC-28 - Access to USB-HID
SUBSYSTEM=="usb", ATTR{idVendor}=="0483", ATTR{idProduct}=="003b", MODE="0666", GROUP="plugdev"
KERNEL=="hidraw*", ATTRS{idVendor}=="0483", ATTRS{idProduct}=="003b", MODE="0666", GROUP="plugdev"
```

#### Step 2: Reload the udev rules

```bash
sudo udevadm control --reload-rules
sudo udevadm trigger
```

#### Step 3: Ensure that your user is in the `plugdev` group

```bash
sudo usermod -aG plugdev $USER
```

#### Step 4: Disconnect and reconnect the device

Disconnect the FNAC-28 from the USB port and reconnect it so that the new rule takes effect.

#### Verification

```bash
ls -la /dev/hidraw*
# You should see rw-rw-rw- permissions for the corresponding device
```


### 🪟 Windows

Windows uses the system's native HID driver. In most cases, **no additional configuration is required**, but there are situations where it may fail:

#### Case 1: Normal operation
- Connect the FNAC-28 to the USB port.
- Windows will automatically detect it as a "USB Human Interface Device."
- The application will be able to access it without any issues.

#### Case 2: If you installed Zadig or WinUSB/libusbK drivers
If you previously used **Zadig** to install generic drivers (WinUSB or libusbK), you must **revert to the original HID driver**:

1. Open **Device Manager** (`devmgmt.msc`).
2. Locate the FNIRSI device (it may appear under "Human Interface Devices" or "LibUSB-Win32 Devices").
3. Right-click → **Update driver** → **Browse my computer for drivers** → **Let me pick from a list of available drivers on my computer**.
4. Select **"USB Human Interface Device"** (the native Windows driver).
5. Restart the application.

#### Case 3: Run as administrator (quick fix)
If you do not want to modify drivers, you can run the application as an administrator:
- Right-click the executable → **Run as administrator**.

> ⚠️ **Note**: Running as an administrator on a permanent basis is not recommended for security reasons.


### 🍎 macOS

macOS handles HID devices natively, but requires **explicit permissions** from macOS Catalina (10.15) onwards.

#### Step 1: Full Disk Access permissions (if necessary)

1. Open **System Preferences** → **Security & Privacy** → **Privacy**.
2. Select **Full Disk Access** from the sidebar.
3. Click the padlock icon and enter your password.
4. Add the `FNAC-28 Monitor.app` application to the list.

#### Step 2: USB Permissions (macOS Ventura and later)

1. Go to **System Settings** → **Privacy & Security** → **USB**.
2. Authorize the application to access USB devices.

#### Step 3: Gatekeeper (first launch)

If macOS blocks the application because it is from an unidentified developer:

```bash
# Open Terminal and run:
xattr -cr /Applications/FNAC-28\ Monitor.app
```

Or right-click the app → **Open** → confirm the security dialog.

#### Verification on macOS

```bash
system_profiler SPUSBDataType | grep -A 5 "FNIRSI"
# You should see the device listed with VID 0x0483 and PID 0x003B
```


## 🛠️ Technologies

- **Electron 28.0.0** — Desktop application framework
- **node-hid 2.1.0** — Cross-platform USB-HID communication
- **Chart.js 4.x** — Real-time charts
- **electron-builder** — Packaging and distribution
- **HTML5 / CSS3 / JavaScript** — User interface using CSS variables for theming
- **USB-HID Protocol** — Reverse-engineered protocol for the FNAC-28


## 📥 Installation

### Direct Download

Download the installer for your operating system from the [releases page](https://github.com/adga137/fnirsi-fnac28-app/releases):

- **Windows**: `FNAC28-Monitor-1.0.0-Windows-x64.exe` (installer) or `.exe` (portable)
- **macOS**: `FNAC28-Monitor-1.0.0-macOS-x64.dmg` (Intel) or `-arm64.dmg` (Apple Silicon)
- **Linux**: `FNAC28-Monitor-1.0.0-Linux-x64.AppImage` or `.deb` / `.rpm`

### From the Source Code

#### Project structure

```
fnirsi-fnac28-app/
├── locales/
│   ├── es.json       ← Spanish (default)
│   ├── en.json       ← English
│   └── pt-BR.json    ← Portuguese (Brazil)
├── i18n.js           ← Translation module
├── main.js           ← Unchanged
├── renderer.js       ← Modified (dynamic text only)
├── index.html        ← Modified (data-i18n attributes + select element)
├── styles.css        ← Added styles for the selector
└── package.json      ← Unchanged
```

#### Requirements

- Node.js 18+ and npm
- Git
- System dependencies: 
- **Linux**: `libusb-1.0-0-dev`, `libudev-dev`, `libhidapi-dev` 
- **Windows**: Visual Studio Build Tools (to compile `node-hid`) 
- **macOS**: Xcode Command Line Tools

#### Compilation steps

```bash
# Clone the repository
git clone https://github.com/adga137/fnirsi-fnac28-app.git
cd fnirsi-fnac28-app

# Install dependencies
npm install

# Run in development mode
npm start

# Compile for your platform
npm run build

# Compile for specific platforms
npm run build:win    # Windows
npm run build:mac    # macOS
npm run build:linux  # Linux
npm run build:all    # All platforms
```


## 📊 Arquitectura de Comunicación

```
┌─────────────────┐     USB-HID      ┌──────────────────┐
│  FNAC-28        │ ◄──────────────► │  node-hid        │
│  (VID:0483      │   AA 82 / AA 83  │  (Electron Main) │
│   PID:003B)     │ ◄──────────────► │                  │
└─────────────────┘   AA 04 (data)   └────────┬─────────┘
                                              │ IPC
                                              ▼
                                       ┌──────────────────┐
                                       │  Renderer (UI)   │
                                       │  Chart.js + CSS  │
                                       └──────────────────┘
```

The protocol uses two polling commands (`AA 82` and `AA 83`) that the host sends every 40ms. The device responds with `AA 04` packets containing 4 samples of 15 bytes each, which include voltage, current, D+, D-, temperature, and a protocol code.


## 🐛 Troubleshooting

| Problem | Solution |
|----------|----------|
| "Device not found" | Check udev rule (Linux) or HID driver (Windows) |
| "Resource busy" | Close other apps using the device (e.g., official FNIRSI software) |
| Data reads 0.000 | Ensure the tester is actively measuring something (i.e., connected to a charger) |
| Incorrect temperature | Update to the latest version (endianness issue fixed) |
| Protocol not detected | Connect a device that negotiates fast charging |


## 📸 Screenshots

![Screenshot](img/screen_capture.png)

![Screenshot](img/screen_capture1.png)

![Screenshot](img/screen_capture2.png)

![Screenshot](img/screen_capture3.png)

![Screenshot](img/screen_capture4.png)

![Screenshot](img/screen_capture5.png)


## 🤝 Contributions

Contributions are welcome. If you discover protocol differences in other FNIRSI models (FNB48, FNB58, C1, etc.), please open an Issue or a Pull Request.

