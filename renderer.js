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
const { ipcRenderer } = require('electron');

// Variables globales
let chart = null;
let chartHistorico = null;
let datosHistoricos = [];
let medicionesAcumuladas = { ah: 0, wh: 0, tiempo: 0 };
let referenciaCable = null;
let pausado = false;
let ultimaMedicion = null;
let medicionesRecientes = [];

// Elementos del DOM
const btnConectar = document.getElementById('btn-conectar');
const btnDesconectar = document.getElementById('btn-desconectar');
const estadoTexto = document.getElementById('estado-texto');
const statusDot = document.querySelector('.status-dot');
const langSelect = document.getElementById('lang-select');

// Mapeo de protocolos a claves i18n
const PROTOCOLO_KEYS = {
    0x00: "protocol.unknown",
    0x01: "protocol.bc12dcp",
    0x02: "protocol.bc12cdp",
    0x03: "protocol.bc12sdp",
    0x04: "protocol.apple1a",
    0x05: "protocol.apple21a",
    0x06: "protocol.apple24a",
    0x07: "protocol.samsungafc",
    0x08: "protocol.huaweifcp",
    0x09: "protocol.qc20",
    0x0A: "protocol.qc30",
    0x0B: "protocol.qc40",
    0x0C: "protocol.usbpd",
    0x0D: "protocol.mtkpeplus",
    0x0E: "protocol.mtkpe20",
    0x0F: "protocol.scp",
    0x10: "protocol.vooc",
    0x11: "protocol.supervooc",
    0x12: "protocol.ufcs"
};

// Inicializar Chart.js
function inicializarGrafico() {
    const ctx = document.getElementById('chart-canvas').getContext('2d');
    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: i18n.t('chart.legend.voltage', 'Voltaje (V)'),
                      data: [],
                      borderColor: '#FF9800',
                      backgroundColor: 'rgba(255, 152, 0, 0.1)',
                      tension: 0.4,
                      pointRadius: 0
                },
                {
                    label: i18n.t('chart.legend.current', 'Corriente (A)'),
                      data: [],
                      borderColor: '#2196F3',
                      backgroundColor: 'rgba(33, 150, 243, 0.1)',
                      tension: 0.4,
                      pointRadius: 0
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            scales: {
                x: { display: false },
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.1)' },
                      ticks: { color: '#fff' }
                }
            },
            plugins: {
                legend: { labels: { color: '#fff' } }
            }
        }
    });
}

function inicializarGraficoHistorico() {
    const ctx = document.getElementById('chart-historico').getContext('2d');
    chartHistorico = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: i18n.t('chart.legend.power', 'Potencia (W)'),
                               data: [],
                               borderColor: '#4CAF50',
                               backgroundColor: 'rgba(76, 175, 80, 0.1)',
                               tension: 0.4,
                               pointRadius: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            scales: {
                x: { display: false },
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.1)' },
                               ticks: { color: '#fff' }
                }
            },
            plugins: {
                legend: { labels: { color: '#fff' } }
            }
        }
    });
}

// Navegación entre vistas
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        btn.classList.add('active');
        const viewId = `view-${btn.dataset.view}`;
        document.getElementById(viewId).classList.add('active');
    });
});

// NUEVO: Listener del selector de idioma
langSelect.addEventListener('change', async (e) => {
    const nuevoIdioma = e.target.value;
    const ok = await i18n.change(nuevoIdioma);
    if (ok) {
        // Actualizar leyendas del gráfico al cambiar idioma
        if (chart) {
            chart.data.datasets[0].label = i18n.t('chart.legend.voltage');
            chart.data.datasets[1].label = i18n.t('chart.legend.current');
            chart.update('none');
        }
        if (chartHistorico) {
            chartHistorico.data.datasets[0].label = i18n.t('chart.legend.power');
            chartHistorico.update('none');
        }
    }
});

// Conexión
btnConectar.addEventListener('click', () => {
    ipcRenderer.send('conectar');
});

btnDesconectar.addEventListener('click', () => {
    ipcRenderer.send('desconectar');
});

ipcRenderer.on('estado-conexion', (event, resultado) => {
    if (resultado.success) {
        btnConectar.disabled = true;
        btnDesconectar.disabled = false;
        estadoTexto.textContent = i18n.t('nav.status.connected');
        statusDot.classList.add('connected');
    } else {
        btnConectar.disabled = false;
        btnDesconectar.disabled = true;
        estadoTexto.textContent = resultado.message || i18n.t('nav.status.disconnected');
        statusDot.classList.remove('connected');
    }
});

// Recibir datos de mediciones
ipcRenderer.on('datos-mediciones', (event, muestras) => {
    if (pausado) return;
    muestras.forEach(muestra => {
        actualizarVistaPrincipal(muestra);
        actualizarVistaDetallada(muestra);
        actualizarGrafico(muestra);
        actualizarVistaResistencia(muestra);
        actualizarVistaProtocolos(muestra);
        actualizarVistaReparacion(muestra);
        ultimaMedicion = muestra;
    });
});

function actualizarVistaPrincipal(muestra) {
    document.getElementById('voltage').textContent = `${muestra.voltage.toFixed(4)} V`;
    document.getElementById('current').textContent = `${muestra.current.toFixed(4)} A`;
    document.getElementById('power').textContent = `${muestra.power.toFixed(4)} W`;
}

function actualizarVistaDetallada(muestra) {
    document.getElementById('det-voltage').textContent = `${muestra.voltage.toFixed(4)} V`;
    document.getElementById('det-current').textContent = `${muestra.current.toFixed(4)} A`;
    document.getElementById('det-power').textContent = `${muestra.power.toFixed(4)} W`;
    document.getElementById('det-temp').textContent = `${muestra.temp.toFixed(1)} °C`;
    document.getElementById('det-dp').textContent = `${muestra.dp_v.toFixed(3)} V`;
    document.getElementById('det-dn').textContent = `${muestra.dn_v.toFixed(3)} V`;

    // Traducir protocolo dinámicamente
    const protoKey = PROTOCOLO_KEYS[muestra.proto_byte];
    const protoTexto = protoKey ? i18n.t(protoKey) : `${i18n.t('protocol.unknownHex')} (0x${muestra.proto_byte.toString(16)})`;
    document.getElementById('det-protocolo').textContent = protoTexto;

    if (medicionesRecientes.length > 0) {
        const ultima = medicionesRecientes[medicionesRecientes.length - 1];
        const deltaT = (muestra.timestamp - ultima.timestamp) / 1000 / 3600;
        medicionesAcumuladas.ah += muestra.current * deltaT;
        medicionesAcumuladas.wh += muestra.power * deltaT;
        medicionesAcumuladas.tiempo += deltaT;
    }
    document.getElementById('det-ah').textContent = `${medicionesAcumuladas.ah.toFixed(5)} Ah`;
    document.getElementById('det-wh').textContent = `${medicionesAcumuladas.wh.toFixed(4)} Wh`;
    const horas = Math.floor(medicionesAcumuladas.tiempo);
    const minutos = Math.floor((medicionesAcumuladas.tiempo % 1) * 60);
    const segundos = Math.floor(((medicionesAcumuladas.tiempo % 1) * 60 % 1) * 60);
    document.getElementById('det-tiempo').textContent =
    `${horas.toString().padStart(2, '0')}:${minutos.toString().padStart(2, '0')}:${segundos.toString().padStart(2, '0')}`;
    medicionesRecientes.push(muestra);
    if (medicionesRecientes.length > 1000) medicionesRecientes.shift();
}

function actualizarGrafico(muestra) {
    if (!chart) return;
    const tipo = document.getElementById('chart-tipo').value;
    const timestamp = new Date(muestra.timestamp).toLocaleTimeString();
    chart.data.labels.push(timestamp);
    if (tipo === 'voltaje' || tipo === 'todos') {
        chart.data.datasets[0].data.push(muestra.voltage);
    } else {
        chart.data.datasets[0].data.push(null);
    }
    if (tipo === 'corriente' || tipo === 'todos') {
        chart.data.datasets[1].data.push(muestra.current);
    } else {
        chart.data.datasets[1].data.push(null);
    }
    if (chart.data.labels.length > 100) {
        chart.data.labels.shift();
        chart.data.datasets.forEach(dataset => dataset.data.shift());
    }
    chart.update('none');
}

function actualizarVistaResistencia(muestra) {
    if (referenciaCable) {
        const resistencia = ((referenciaCable.voltage - muestra.voltage) / muestra.current) * 1000;
        document.getElementById('resistance-value').textContent = `${resistencia.toFixed(2)} mΩ`;
    }
    document.getElementById('real-voltage').textContent = `${muestra.voltage.toFixed(3)} V`;
    document.getElementById('real-current').textContent = `${muestra.current.toFixed(3)} A`;
}

document.getElementById('btn-capturar-ref').addEventListener('click', () => {
    if (ultimaMedicion) {
        referenciaCable = { ...ultimaMedicion };
        document.getElementById('ref-voltage').textContent = `${referenciaCable.voltage.toFixed(3)} V`;
        document.getElementById('ref-current').textContent = `${referenciaCable.current.toFixed(3)} A`;
    }
});

function actualizarVistaProtocolos(muestra) {
    // Traducir protocolo actual
    const protoKey = PROTOCOLO_KEYS[muestra.proto_byte];
    const protoTexto = protoKey ? i18n.t(protoKey) : `${i18n.t('protocol.unknownHex')} (0x${muestra.proto_byte.toString(16)})`;
    document.getElementById('protocolo-badge').textContent = protoTexto;

    const protocolosGrid = document.getElementById('protocolos-grid');
    if (protocolosGrid.children.length === 0) {
        // Lista de protocolos con sus claves i18n
        const protocolos = [
            { key: 'protocol.bc12dcp', name: 'BC1.2 DCP' },
            { key: 'protocol.bc12cdp', name: 'BC1.2 CDP' },
            { key: 'protocol.bc12sdp', name: 'BC1.2 SDP' },
            { key: 'protocol.apple1a', name: 'Apple 1A' },
            { key: 'protocol.apple21a', name: 'Apple 2.1A' },
            { key: 'protocol.apple24a', name: 'Apple 2.4A' },
            { key: 'protocol.samsungafc', name: 'Samsung AFC' },
            { key: 'protocol.huaweifcp', name: 'Huawei FCP' },
            { key: 'protocol.qc20', name: 'QC 2.0' },
            { key: 'protocol.qc30', name: 'QC 3.0' },
            { key: 'protocol.usbpd', name: 'USB PD' },
            { key: 'protocol.mtkpeplus', name: 'MTK PE+' },
            { key: 'protocol.scp', name: 'SCP' },
            { key: 'protocol.vooc', name: 'VOOC' }
        ];
        protocolos.forEach(proto => {
            const item = document.createElement('div');
            item.className = 'protocolo-item';
            item.dataset.protoKey = proto.key;
            item.dataset.protoName = proto.name;
            item.innerHTML = `
            <div class="name">${i18n.t(proto.key)}</div>
            <div class="status">${i18n.t('protocols.status.notdetected')}</div>
            `;
            protocolosGrid.appendChild(item);
        });
    }
    // Marcar protocolo actual como activo
    document.querySelectorAll('.protocolo-item').forEach(item => {
        item.classList.remove('active');
        if (muestra.protocolo.includes(item.dataset.protoName)) {
            item.classList.add('active');
            item.querySelector('.status').textContent = i18n.t('protocols.status.detected');
        }
    });
}

function actualizarVistaReparacion(muestra) {
    if (medicionesRecientes.length >= 10) {
        const recientes = medicionesRecientes.slice(-10);
        const voltajes = recientes.map(m => m.voltage);
        const corrientes = recientes.map(m => m.current);
        const varVoltage = ((Math.max(...voltajes) - Math.min(...voltajes)) / Math.max(...voltajes)) * 100;
        const varCurrent = ((Math.max(...corrientes) - Math.min(...corrientes)) / Math.max(...corrientes)) * 100;
        document.getElementById('var-voltage').textContent = `${varVoltage.toFixed(2)}%`;
        document.getElementById('var-current').textContent = `${varCurrent.toFixed(2)}%`;

        const statusEstabilidad = document.getElementById('status-estabilidad');
        if (varVoltage < 2 && varCurrent < 5) {
            statusEstabilidad.innerHTML = `<span class="status-dot connected"></span><span>${i18n.t('repair.stability.stable')}</span>`;
        } else if (varVoltage < 5 && varCurrent < 10) {
            statusEstabilidad.innerHTML = `<span class="status-dot" style="background: #FF9800;"></span><span>${i18n.t('repair.stability.moderate')}</span>`;
        } else {
            statusEstabilidad.innerHTML = `<span class="status-dot"></span><span>${i18n.t('repair.stability.unstable')}</span>`;
        }

        const fallasLista = document.getElementById('fallas-lista');
        fallasLista.innerHTML = '';
        if (muestra.voltage < 4.5) fallasLista.innerHTML += `<li style="color: #f44336;">${i18n.t('repair.faults.lowVoltage')}</li>`;
        if (varVoltage > 10) fallasLista.innerHTML += `<li style="color: #f44336;">${i18n.t('repair.faults.highVarVoltage')}</li>`;
        if (muestra.temp > 60) fallasLista.innerHTML += `<li style="color: #f44336;">${i18n.t('repair.faults.highTemp')}</li>`;
        if (fallasLista.innerHTML === '') fallasLista.innerHTML = `<li>${i18n.t('repair.faults.none')}</li>`;

        const recomendacionesLista = document.getElementById('recomendaciones-lista');
        recomendacionesLista.innerHTML = '';
        const protoKey = PROTOCOLO_KEYS[muestra.proto_byte];
        const protoTexto = protoKey ? i18n.t(protoKey) : '';
        if (protoTexto.includes(i18n.t('protocol.unknown'))) {
            recomendacionesLista.innerHTML += `<li>${i18n.t('repair.recommendations.checkCharger')}</li>`;
        }
        if (varVoltage > 5) recomendacionesLista.innerHTML += `<li>${i18n.t('repair.recommendations.betterCable')}</li>`;
        if (muestra.temp > 50) recomendacionesLista.innerHTML += `<li>${i18n.t('repair.recommendations.monitorTemp')}</li>`;
        if (recomendacionesLista.innerHTML === '') recomendacionesLista.innerHTML = `<li>${i18n.t('repair.recommendations.normal')}</li>`;
    }

    if (chartHistorico) {
        const timestamp = new Date(muestra.timestamp).toLocaleTimeString();
        chartHistorico.data.labels.push(timestamp);
        chartHistorico.data.datasets[0].data.push(muestra.power);
        if (chartHistorico.data.labels.length > 50) {
            chartHistorico.data.labels.shift();
            chartHistorico.data.datasets[0].data.shift();
        }
        chartHistorico.update('none');
    }
}

document.getElementById('btn-pausar').addEventListener('click', (e) => {
    pausado = !pausado;
    e.target.textContent = pausado ? i18n.t('chart.resume') : i18n.t('chart.pause');
});

document.getElementById('btn-limpiar').addEventListener('click', () => {
    if (chart) {
        chart.data.labels = [];
        chart.data.datasets.forEach(dataset => dataset.data = []);
        chart.update();
    }
    medicionesAcumuladas = { ah: 0, wh: 0, tiempo: 0 };
    medicionesRecientes = [];
});

document.getElementById('chart-tipo').addEventListener('change', () => {
    if (chart) {
        chart.data.datasets.forEach(dataset => dataset.data = []);
        chart.update();
    }
});

// NUEVO: Inicialización con i18n
window.addEventListener('DOMContentLoaded', async () => {
    // 1. Cargar idioma guardado (o detectar del sistema)
    const lang = await i18n.init();
    langSelect.value = lang;

    // 2. Inicializar gráficos (ahora con textos traducidos)
    inicializarGrafico();
    inicializarGraficoHistorico();
});
