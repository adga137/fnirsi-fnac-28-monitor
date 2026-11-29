# FNAC-28 Monitor

[README English](https://github.com/adga137/fnirsi-fnac28-app/blob/main/README.md) · [README Spanish](https://github.com/adga137/fnirsi-fnac28-app/blob/main/README-ES.md)

![version](https://img.shields.io/badge/version-1.0.0-blue)
![license](https://img.shields.io/badge/license-GPLv3-blue)
![electron](https://img.shields.io/badge/electron-28.0.0-blue)
![node-hid](https://img.shields.io/badge/node--hid-2.1.0-green)

**FNAC-28 Monitor** es una aplicación de escritorio multiplataforma para monitorear en tiempo real el tester USB **FNIRSI FNAC-28** (y dispositivos compatibles con el protocolo `0483:003B`). Permite visualizar voltaje, corriente, potencia, temperatura, líneas D+/D-, protocolo de carga activo, acumulación de mAh/mWh, resistencia de cable y diagnóstico de circuitos de carga.

![Screenshot](img/screen_capture.png)

---

## 🤝 Créditos y Desarrollo

Este proyecto es el resultado de una colaboración entre inteligencia artificial y desarrollo humano:

- **Desarrollo del núcleo y arquitectura**: Desarrollado por Qwen3.7 (modelo de IA de Alibaba Cloud).
- **Co-desarrollador y ajuste fino**: Alejandro García (GitHub: adga137) – responsable de la supervisión, ajuste de UI/UX, pruebas de hardware, ingeniería inversa del protocolo USB-HID y optimización visual.

**Protocolo reverse-engineered** basado en el trabajo de:
- [hello-world-dot-c/fnirsi-usb-power-meter](https://github.com/hello-world-dot-c/fnirsi-usb-power-meter)
- [baryluk/fnirsi-usb-power-data-logger](https://github.com/baryluk/fnirsi-usb-power-data-logger)

---

## 📝 Licencia

Este proyecto está licenciado bajo la **GNU General Public License v3.0**.

Esto significa que eres libre de usar, estudiar, modificar y redistribuir este software, siempre que cualquier versión distribuida —modificada o no— mantenga la misma licencia GPLv3 y esté acompañada del código fuente correspondiente (o un medio válido para obtenerlo).

Por favor, consulta el archivo [LICENSE](LICENSE) para más detalles.

Licencia oficial: https://www.gnu.org/licenses/gpl-3.0.html

---

## ☕ Apoya el Desarrollo

Si encuentras útil esta aplicación y deseas apoyar su mantenimiento, corrección de errores y el desarrollo de futuras funciones, puedes hacer una donación a través de los siguientes métodos:

- **Binance ID**: `[60122342]`
- **Bitcoin (BTC)**: `[1PFp17P2fHH1kwywHsuR84XDU9jZfXR6gU]`
- **Litecoin (LTC)**: `[LRqgbivRfHTqk3S2iU5QKN5Hsfnqufzikj]`

Cualquier contribución, por pequeña que sea, es profundamente apreciada y va directamente a la mejora continua del proyecto.

---

## ✨ Características

- 🔌 **Lectura en tiempo real** del tester FNIRSI FNAC-28 vía USB-HID
- ⚡ **Mediciones precisas**: Voltaje (V), Corriente (A), Potencia (W), Temperatura (°C)
- 📊 **Gráfico osciloscopio** en tiempo real con Chart.js
- 🔋 **Acumulación de energía**: mAh, mWh y tiempo de carga
- 📡 **Detección automática de protocolo de carga** (18+ protocolos)
- 🔧 **Medición de resistencia de cable USB** (comparación referencia vs tiempo real)
- 🛠️ **Diagnóstico de circuitos de carga**: detección de fallas, estabilidad y recomendaciones
- 📄 **Exportación de datos a CSV** para análisis posterior
- 🌓 **Interfaz moderna** con diseño glassmorphism inspirada en la pantalla LCD del tester físico
- 📦 **Multiplataforma**: Windows, macOS y Linux
- 🔒 **Seguro**: `contextIsolation` y `contextBridge` habilitados
- 💾 **Persistencia de preferencias** (idioma, tema, última configuración)

---

## 🖥️ Vistas de la Aplicación

| Vista | Descripción |
|-------|-------------|
| **Principal** | Tarjetas grandes con Voltaje, Corriente y Potencia en tiempo real |
| **Detallada** | Réplica de la pantalla LCD del tester físico con todos los datos |
| **Gráfico** | Osciloscopio en tiempo real de V, A y W |
| **Resistencia Cable** | Medición de resistencia del cable USB (mΩ) |
| **Protocolos** | Detección visual del protocolo de carga activo |
| **Reparación** | Diagnóstico de fallas, estabilidad y recomendaciones |

---

## 📡 Protocolos de Carga Soportados

| Código | Protocolo |
|--------|-----------|
| `0x01` | BC1.2 DCP (5V estándar) |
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

---

## ⚙️ Configuración por Sistema Operativo

El FNAC-28 se comunica a través de **USB-HID** (VID `0x0483`, PID `0x003B`). Cada sistema operativo requiere configuración específica para permitir el acceso al dispositivo.

### 🐧 Linux (Debian, Ubuntu, Fedora, Arch, etc.)

Linux trata los dispositivos HID como archivos en `/dev/hidrawX`. Por defecto, solo `root` tiene acceso. Debes crear una **regla udev** para permitir el acceso a usuarios normales.

#### Paso 1: Crear la regla udev

```bash
sudo nano /etc/udev/rules.d/99-fnirsi.rules
```

Pega el siguiente contenido:

```text
# FNIRSI FNAC-28 - Acceso USB-HID
SUBSYSTEM=="usb", ATTR{idVendor}=="0483", ATTR{idProduct}=="003b", MODE="0666", GROUP="plugdev"
KERNEL=="hidraw*", ATTRS{idVendor}=="0483", ATTRS{idProduct}=="003b", MODE="0666", GROUP="plugdev"
```

#### Paso 2: Recargar las reglas udev

```bash
sudo udevadm control --reload-rules
sudo udevadm trigger
```

#### Paso 3: Asegurar que tu usuario esté en el grupo `plugdev`

```bash
sudo usermod -aG plugdev $USER
```

#### Paso 4: Desconectar y reconectar el dispositivo

Desconecta el FNAC-28 del puerto USB y vuelve a conectarlo para que la nueva regla surta efecto.

#### Verificación

```bash
ls -la /dev/hidraw*
# Deberías ver permisos rw-rw-rw- para el dispositivo correspondiente
```

---

### 🪟 Windows

Windows usa el driver HID nativo del sistema. En la mayoría de los casos **no se requiere configuración adicional**, pero hay situaciones donde puede fallar:

#### Caso 1: Funcionamiento normal
- Conecta el FNAC-28 al puerto USB.
- Windows lo detectará automáticamente como "Dispositivo de interfaz humana USB".
- La aplicación podrá acceder sin problemas.

#### Caso 2: Si instalaste Zadig o drivers WinUSB/libusbK
Si anteriormente usaste **Zadig** para instalar drivers genéricos (WinUSB o libusbK), debes **revertir al driver HID original**:

1. Abre el **Administrador de dispositivos** (`devmgmt.msc`).
2. Busca el dispositivo FNIRSI (puede aparecer bajo "Dispositivos de interfaz humana" o "LibUSB-Win32 Devices").
3. Clic derecho → **Actualizar controlador** → **Buscar controladores en mi equipo** → **Elegir en una lista de controladores disponibles**.
4. Selecciona **"Dispositivo de interfaz humana USB"** (el driver nativo de Windows).
5. Reinicia la aplicación.

#### Caso 3: Ejecutar como administrador (solución rápida)
Si no quieres modificar drivers, puedes ejecutar la aplicación como administrador:
- Clic derecho en el ejecutable → **Ejecutar como administrador**.

> ⚠️ **Nota**: No se recomienda ejecutar como administrador de forma permanente por razones de seguridad.

---

### 🍎 macOS

macOS maneja los dispositivos HID de forma nativa, pero requiere **permisos explícitos** desde macOS Catalina (10.15) en adelante.

#### Paso 1: Permisos de acceso completo al disco (si es necesario)

1. Abre **Preferencias del Sistema** → **Seguridad y Privacidad** → **Privacidad**.
2. Selecciona **Acceso completo al disco** en la barra lateral.
3. Haz clic en el candado e ingresa tu contraseña.
4. Agrega la aplicación `FNAC-28 Monitor.app` a la lista.

#### Paso 2: Permisos de USB (macOS Ventura y posterior)

1. Ve a **Preferencias del Sistema** → **Privacidad y Seguridad** → **USB**.
2. Autoriza la aplicación para acceder a dispositivos USB.

#### Paso 3: Gatekeeper (primera ejecución)

Si macOS bloquea la aplicación por ser de un desarrollador no identificado:

```bash
# Abre Terminal y ejecuta:
xattr -cr /Applications/FNAC-28\ Monitor.app
```

O haz clic derecho en la app → **Abrir** → confirma el diálogo de seguridad.

#### Verificación en macOS

```bash
system_profiler SPUSBDataType | grep -A 5 "FNIRSI"
# Deberías ver el dispositivo listado con VID 0x0483 y PID 0x003B
```

---

## 🛠️ Tecnologías

- **Electron 28.0.0** — Framework de aplicación de escritorio
- **node-hid 2.1.0** — Comunicación USB-HID multiplataforma
- **Chart.js 4.x** — Gráficos en tiempo real
- **electron-builder** — Empaquetado y distribución
- **HTML5 / CSS3 / JavaScript** — Interfaz de usuario con CSS variables para temas
- **USB-HID Protocol** — Protocolo reverse-engineered del FNAC-28

---

## 📥 Instalación

### Descarga Directa

Descarga el instalador para tu sistema operativo desde la [página de releases](https://github.com/adga137/fnirsi-fnac28-app/releases):

- **Windows**: `FNAC28-Monitor-1.0.0-Windows-x64.exe` (instalador) o `.exe` (portable)
- **macOS**: `FNAC28-Monitor-1.0.0-macOS-x64.dmg` (Intel) o `-arm64.dmg` (Apple Silicon)
- **Linux**: `FNAC28-Monitor-1.0.0-Linux-x64.AppImage` o `.deb` / `.rpm`

### Desde el Código Fuente

#### Estructura del proyecto

```
fnirsi-fnac28-app/
├── main.js              # Proceso principal de Electron
├── preload.js           # Puente seguro entre main y renderer
├── renderer.js          # Lógica de la interfaz
├── index.html           # Interfaz HTML
├── styles.css           # Estilos y temas
├── package.json         # Dependencias y scripts
├── LICENSE              # Licencia GPLv3
└── README.md            # Este archivo
```

#### Requisitos

- Node.js 18+ y npm
- Git
- Dependencias del sistema:
  - **Linux**: `libusb-1.0-0-dev`, `libudev-dev`, `libhidapi-dev`
  - **Windows**: Visual Studio Build Tools (para compilar `node-hid`)
  - **macOS**: Xcode Command Line Tools

#### Pasos de compilación

```bash
# Clonar el repositorio
git clone https://github.com/adga137/fnirsi-fnac28-app.git
cd fnirsi-fnac28-app

# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm start

# Compilar para tu plataforma
npm run build

# Compilar para plataformas específicas
npm run build:win    # Windows
npm run build:mac    # macOS
npm run build:linux  # Linux
npm run build:all    # Todas las plataformas
```

---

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

El protocolo usa dos comandos de polling (`AA 82` y `AA 83`) que el host envía cada 40ms. El dispositivo responde con paquetes `AA 04` que contienen 4 muestras de 15 bytes cada una, con voltaje, corriente, D+, D-, temperatura y código de protocolo.

---

## 🐛 Solución de Problemas

| Problema | Solución |
|----------|----------|
| "Dispositivo no encontrado" | Verifica regla udev (Linux) o driver HID (Windows) |
| "Resource busy" | Cierra otras apps que usen el dispositivo (software oficial FNIRSI) |
| Datos en 0.000 | Asegúrate de que el tester esté midiendo algo (conectado a cargador) |
| Temperatura incorrecta | Actualiza a la última versión (corregido endianness) |
| No detecta protocolo | Conecta un dispositivo que negocie carga rápida |

---

## 📸 Capturas de Pantalla

*(Agregar capturas de las 6 vistas de la aplicación)*

---

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Si descubres diferencias de protocolo en otros modelos FNIRSI (FNB48, FNB58, C1, etc.), abre un Issue o Pull Request.

---

## 📄 Licencia

Copyright © 2026 Alejandro García

Este programa es software libre: puedes redistribuirlo y/o modificarlo bajo los términos de la **GNU General Public License** publicada por la Free Software Foundation, ya sea la versión 3 de la Licencia, o (a tu elección) cualquier versión posterior.

Este programa se distribuye con la esperanza de que sea útil, pero **SIN NINGUNA GARANTÍA**; sin siquiera la garantía implícita de **COMERCIABILIDAD** o **IDONEIDAD PARA UN PROPÓSITO PARTICULAR**. Consulta la GNU General Public License para más detalles.

Deberías haber recibido una copia de la GNU General Public License junto con este programa. Si no, consulta https://www.gnu.org/licenses/.

[GPLv3 Licence](LICENCE.md)
