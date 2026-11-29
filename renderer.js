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

// Inicializar Chart.js
function inicializarGrafico() {
    const ctx = document.getElementById('chart-canvas').getContext('2d');

    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'Voltaje (V)',
                      data: [],
                      borderColor: '#FF9800',
                      backgroundColor: 'rgba(255, 152, 0, 0.1)',
                      tension: 0.4,
                      pointRadius: 0
                },
                {
                    label: 'Corriente (A)',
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
                x: {
                    display: false
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#fff'
                    }
                }
            },
            plugins: {
                legend: {
                    labels: {
                        color: '#fff'
                    }
                }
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
                label: 'Potencia (W)',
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
                legend: {
                    labels: { color: '#fff' }
                }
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
        estadoTexto.textContent = 'Conectado';
        statusDot.classList.add('connected');
    } else {
        btnConectar.disabled = false;
        btnDesconectar.disabled = true;
        estadoTexto.textContent = resultado.message || 'Desconectado';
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
    document.getElementById('det-protocolo').textContent = muestra.protocolo;

    // Calcular mAh y mWh
    if (medicionesRecientes.length > 0) {
        const ultima = medicionesRecientes[medicionesRecientes.length - 1];
        const deltaT = (muestra.timestamp - ultima.timestamp) / 1000 / 3600; // horas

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

    // Mantener solo últimos 100 puntos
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
    document.getElementById('protocolo-badge').textContent = muestra.protocolo;

    const protocolosGrid = document.getElementById('protocolos-grid');
    if (protocolosGrid.children.length === 0) {
        const protocolos = [
            'BC1.2 DCP', 'BC1.2 CDP', 'BC1.2 SDP',
            'Apple 1A', 'Apple 2.1A', 'Apple 2.4A',
            'Samsung AFC', 'Huawei FCP', 'QC 2.0', 'QC 3.0',
            'USB PD', 'MTK PE+', 'SCP', 'VOOC'
        ];

        protocolos.forEach(proto => {
            const item = document.createElement('div');
            item.className = 'protocolo-item';
            item.innerHTML = `
            <div class="name">${proto}</div>
            <div class="status">No detectado</div>
            `;
            protocolosGrid.appendChild(item);
        });
    }

    // Marcar protocolo actual como activo
    document.querySelectorAll('.protocolo-item').forEach(item => {
        item.classList.remove('active');
        if (muestra.protocolo.includes(item.querySelector('.name').textContent)) {
            item.classList.add('active');
            item.querySelector('.status').textContent = '✓ Detectado';
        }
    });
}

function actualizarVistaReparacion(muestra) {
    // Calcular variaciones
    if (medicionesRecientes.length >= 10) {
        const recientes = medicionesRecientes.slice(-10);
        const voltajes = recientes.map(m => m.voltage);
        const corrientes = recientes.map(m => m.current);

        const varVoltage = ((Math.max(...voltajes) - Math.min(...voltajes)) / Math.max(...voltajes)) * 100;
        const varCurrent = ((Math.max(...corrientes) - Math.min(...corrientes)) / Math.max(...corrientes)) * 100;

        document.getElementById('var-voltage').textContent = `${varVoltage.toFixed(2)}%`;
        document.getElementById('var-current').textContent = `${varCurrent.toFixed(2)}%`;

        // Diagnóstico de estabilidad
        const statusEstabilidad = document.getElementById('status-estabilidad');
        if (varVoltage < 2 && varCurrent < 5) {
            statusEstabilidad.innerHTML = '<span class="status-dot connected"></span><span>Estable ✓</span>';
        } else if (varVoltage < 5 && varCurrent < 10) {
            statusEstabilidad.innerHTML = '<span class="status-dot" style="background: #FF9800;"></span><span>Moderado</span>';
        } else {
            statusEstabilidad.innerHTML = '<span class="status-dot"></span><span>Inestable ⚠️</span>';
        }

        // Detección de fallas
        const fallasLista = document.getElementById('fallas-lista');
        fallasLista.innerHTML = '';

        if (muestra.voltage < 4.5) {
            fallasLista.innerHTML += '<li style="color: #f44336;">⚠️ Voltaje bajo detectado</li>';
        }
        if (varVoltage > 10) {
            fallasLista.innerHTML += '<li style="color: #f44336;">⚠️ Alta variación de voltaje</li>';
        }
        if (muestra.temp > 60) {
            fallasLista.innerHTML += '<li style="color: #f44336;">⚠️ Temperatura elevada</li>';
        }
        if (fallasLista.innerHTML === '') {
            fallasLista.innerHTML = '<li>✓ Sin fallas detectadas</li>';
        }

        // Recomendaciones
        const recomendacionesLista = document.getElementById('recomendaciones-lista');
        recomendacionesLista.innerHTML = '';

        if (muestra.protocolo.includes('Desconocido')) {
            recomendacionesLista.innerHTML += '<li>Verificar compatibilidad del cargador</li>';
        }
        if (varVoltage > 5) {
            recomendacionesLista.innerHTML += '<li>Considerar usar cable de mejor calidad</li>';
        }
        if (muestra.temp > 50) {
            recomendacionesLista.innerHTML += '<li>Monitorear temperatura del dispositivo</li>';
        }
        if (recomendacionesLista.innerHTML === '') {
            recomendacionesLista.innerHTML = '<li>Sistema operando normalmente</li>';
        }
    }

    // Actualizar gráfico histórico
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

// Controles del gráfico
document.getElementById('btn-pausar').addEventListener('click', (e) => {
    pausado = !pausado;
    e.target.textContent = pausado ? '▶️ Reanudar' : '⏸️ Pausar';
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

// Inicialización
window.addEventListener('DOMContentLoaded', () => {
    inicializarGrafico();
    inicializarGraficoHistorico();
});
