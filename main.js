/*
 * Fnirsi FNAC-28 Monitor
 * Copyright (C) 2026 Alejandro García adga137
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, version 3 of the License.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const HID = require('node-hid');

let mainWindow;
let device = null;
let conectado = false;

// Comandos de polling (Report ID 0x00 + 64 bytes)
const CMD_AA82 = [0x00, 0xAA, 0x82, ...Array(61).fill(0), 0x96];
const CMD_AA83 = [0x00, 0xAA, 0x83, ...Array(61).fill(0), 0x9E];

// Tabla de protocolos
const PROTOCOLOS = {
    0x00: "Desconocido/Standby",
    0x01: "BC1.2 DCP (5V estándar)",
    0x02: "BC1.2 CDP",
    0x03: "BC1.2 SDP",
    0x04: "Apple 1A",
    0x05: "Apple 2.1A",
    0x06: "Apple 2.4A",
    0x07: "Samsung AFC",
    0x08: "Huawei FCP",
    0x09: "QC 2.0",
    0x0A: "QC 3.0",
    0x0B: "QC 4.0",
    0x0C: "USB PD",
    0x0D: "MTK PE+",
    0x0E: "MTK PE 2.0",
    0x0F: "SCP (Huawei SuperCharge)",
    0x10: "VOOC (OPPO)",
    0x11: "SuperVOOC",
    0x12: "UFCS",
};

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    mainWindow.loadFile('index.html');
    mainWindow.setMenu(null);
    //mainWindow.webContents.openDevTools();
}

function decodificarPaquete(data) {
    if (!data || data.length < 62) return null;
    if (data[0] !== 0xAA || data[1] !== 0x04) return null;

    const muestras = [];

    for (let i = 0; i < 4; i++) {
        const offset = 2 + (i * 15);
        if (offset + 15 > data.length) break;

        const v_raw = data.readUInt32LE(offset);
        const i_raw = data.readUInt32LE(offset + 4);
        const dp_raw = data.readUInt16LE(offset + 8);
        const dn_raw = data.readUInt16LE(offset + 10);
        const temp_raw = (data[offset + 12] << 8) | data[offset + 13];
        const proto_byte = data[offset + 14];

        const voltage = v_raw * 1e-5;
        const current = i_raw * 1e-5;
        const dp_v = dp_raw * 1e-3;
        const dn_v = dn_raw * 1e-3;
        const temp = temp_raw * 0.1;
        const power = voltage * current;
        const protocolo = PROTOCOLOS[proto_byte] || `Desconocido (0x${proto_byte.toString(16)})`;

        muestras.push({
            timestamp: Date.now(),
                      voltage,
                      current,
                      power,
                      dp_v,
                      dn_v,
                      temp,
                      protocolo,
                      proto_byte
        });
    }

    return muestras;
}

function conectarDispositivo() {
    try {
        console.log('Buscando dispositivo FNAC-28...');
        const devices = HID.devices(0x0483, 0x003B);
        console.log('Dispositivos encontrados:', devices.length);

        if (devices.length === 0) {
            return { success: false, error: 'Dispositivo no encontrado. Verifica conexión y permisos udev.' };
        }

        console.log('Abriendo dispositivo en:', devices[0].path);

        // Crear dispositivo y usar modo de eventos
        device = new HID.HID(devices[0].path);
        console.log('Dispositivo abierto correctamente');

        // Escuchar datos (modo asíncrono, no bloquea)
        device.on('data', (data) => {
            if (!conectado) return;

            const muestras = decodificarPaquete(data);
            if (muestras && mainWindow) {
                mainWindow.webContents.send('datos-mediciones', muestras);
            }
        });

        device.on('error', (err) => {
            console.error('Error del dispositivo:', err);
        });

        // Iniciar polling (enviar comandos periódicamente)
        conectado = true;

        // Enviar comandos inmediatamente y luego cada 40ms
        const enviarPolling = () => {
            if (!conectado || !device) return;
            try {
                device.write(CMD_AA82);
                device.write(CMD_AA83);
            } catch (e) {
                console.error('Error al escribir:', e);
            }
        };

        enviarPolling(); // Primera vez
        const pollInterval = setInterval(enviarPolling, 40);

        // Guardar referencia para limpiar al desconectar
        device._pollInterval = pollInterval;

        return { success: true, message: 'Conectado', deviceInfo: devices[0] };
    } catch (error) {
        console.error('Error al conectar:', error);
        return { success: false, error: error.message };
    }
}

function desconectarDispositivo() {
    conectado = false;

    if (device) {
        if (device._pollInterval) {
            clearInterval(device._pollInterval);
        }
        try {
            device.removeAllListeners();
            device.close();
            console.log('Dispositivo cerrado');
        } catch (e) {
            console.error('Error al cerrar:', e);
        }
        device = null;
    }
}

// IPC Handlers
ipcMain.on('conectar', (event) => {
    console.log('Recibido comando: conectar');
    const resultado = conectarDispositivo();
    event.reply('estado-conexion', resultado);
});

ipcMain.on('desconectar', (event) => {
    console.log('Recibido comando: desconectar');
    desconectarDispositivo();
    event.reply('estado-conexion', { success: false, message: 'Desconectado' });
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    desconectarDispositivo();
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

app.on('before-quit', () => {
    desconectarDispositivo();
});
