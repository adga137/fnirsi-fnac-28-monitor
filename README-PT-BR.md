Monitor #FNAC-28

[README English](README.md) , [README Spanish](README-ES.md)

![versão](https://img.shields.io/badge/version-1.0.0-blue)
![licença](https://img.shields.io/badge/license-GPLv3-blue)
![electron](https://img.shields.io/badge/electron-28.0.0-blue)
![node-hid](https://img.shields.io/badge/node--hid-2.1.0-green)

O **Monitor FNAC-28** é um aplicativo desktop multiplataforma para monitoramento em tempo real do testador USB **FNIRSI FNAC-28** (e dispositivos compatíveis com o protocolo `0483:003B`). Ele permite visualizar tensão, corrente, potência, temperatura, linhas de dados D+/D-, o protocolo de carregamento ativo, valores acumulados de mAh/mWh, resistência do cabo e diagnósticos de circuitos de carregamento.

![Captura de tela](img/screen_capture.png)


## 🤝 Créditos e Desenvolvimento

Este projeto é o resultado de uma colaboração entre inteligência artificial e desenvolvimento humano:

- **Desenvolvimento principal e arquitetura**: Criado pelo Qwen3.7 (um modelo de IA da Alibaba Cloud).
- **Cododesenvolvimento e ajustes finos**: Alejandro García (GitHub: adga137) – responsável pela supervisão, correções de programação, ajustes de UI/UX, testes de hardware, engenharia reversa do protocolo USB-HID e otimização visual. **Protocolo obtido por engenharia reversa**, baseado no trabalho de:
- [hello-world-dot-c/fnirsi-usb-power-meter](https://github.com/hello-world-dot-c/fnirsi-usb-power-meter)
- [baryluk/fnirsi-usb-power-data-logger](https://github.com/baryluk/fnirsi-usb-power-data-logger)


## 📝 Licença

Este projeto está licenciado sob a **GNU General Public License v3.0** (GPLv3).
O autor do projeto é **Alejandro García**, programador.

Isso significa que você tem liberdade para usar, estudar, modificar e redistribuir este software, desde que qualquer versão distribuída — modificada ou não — mantenha a mesma licença GPLv3 e seja acompanhada pelo código-fonte correspondente (ou por um meio válido para obtê-lo).

Consulte o arquivo [LICENSE](LICENSE.md) para mais detalhes.

Licença oficial: https://www.gnu.org/licenses/gpl-3.0.html


## ☕ Apoie o desenvolvimento

Se você considera esta aplicação útil e deseja apoiar sua manutenção, a correção de erros e o desenvolvimento de novas funcionalidades, você pode fazer uma doação por meio dos seguintes métodos:

- **Binance ID**: `[60122342]`
- **Bitcoin (BTC)**: `[1PFp17P2fHH1kwywHsuR84XDU9jZfXR6gU]`
- **Litecoin (LTC)**: `[LRqgbivRfHTqk3S2iU5QKN5Hsfnqufzikj]`

Qualquer contribuição, por menor que seja, é muito apreciada e destinada diretamente ao aprimoramento contínuo do projeto. ## ✨ Características

- 🔌 **Leitura de dados em tempo real** do testador FNIRSI FNAC-28 via USB-HID
- ⚡ **Medições precisas**: Tensão (V), Corrente (A), Potência (W), Temperatura (°C)
- 📊 **Gráficos em tempo real** (estilo osciloscópio) utilizando Chart.js
- 🔋 **Acúmulo de energia**: mAh, mWh e duração do carregamento
- 📡 **Detecção automática de protocolos de carregamento** (mais de 18 protocolos)
- 🔧 **Medição da resistência de cabos USB** (comparação entre referência e valor em tempo real)
- 🛠️ **Diagnóstico do circuito de carregamento**: detecção de falhas, análise de estabilidade e recomendações
- 📄 **Exportação de dados para CSV** para análises posteriores
- 🌓 **Interface moderna** com design "glassmorphism", inspirada na tela LCD do dispositivo físico
- 📦 **Multiplataforma**: Windows, macOS e Linux
- 🔒 **Seguro**: `contextIsolation` e `contextBridge` habilitados
- 💾 **Persistência de preferências** (idioma, tema e configurações utilizadas anteriormente)

## 🖥️ Telas do Aplicativo

| Tela | Descrição |
|-------|-------------|
| **Principal** | Cards grandes exibindo Tensão, Corrente e Potência em tempo real |
| **Detalhada** | Réplica da tela LCD do dispositivo físico, exibindo todos os dados |
| **Gráfico** | Visualização em tempo real (estilo osciloscópio) para V, A e W |
| **Resistência de Cabo** | Medição da resistência de cabos USB (mΩ) |
| **Protocolos** | Detecção visual do protocolo de carregamento ativo |
| **Reparo** | Diagnóstico de falhas, análise de estabilidade e recomendações |

## 📡 Protocolos de Carregamento Suportados

| Código | Protocolo |
|--------|-----------|
| `0x01` | BC1.2 DCP (padrão 5V) |
| `0x02` | BC1.2 CDP |
| `0x03` | BC1.2 SDP |
| `0x04` | Apple 1A | | `0x05` | Apple 2.1A |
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


## ⚙️ Configuração por Sistema Operacional

O FNAC-28 comunica-se via **USB-HID** (VID `0x0483`, PID `0x003B`). Cada sistema operacional requer uma configuração específica para permitir o acesso ao dispositivo.

### 🐧 Linux (Debian, Ubuntu, Fedora, Arch, etc.)

O Linux trata dispositivos HID como arquivos localizados em `/dev/hidrawX`. Por padrão, apenas o usuário `root` tem acesso. É necessário criar uma **regra udev** para conceder acesso a usuários comuns.

#### Passo 1: Criar a regra udev
```bash
sudo nano /etc/udev/rules.d/99-fnirsi.rules
```

Cole o seguinte conteúdo:

```text
# FNIRSI FNAC-28 - Acesso ao USB-HID
SUBSYSTEM=="usb", ATTR{idVendor}=="0483", ATTR{idProduct}=="003b", MODE="0666", GROUP="plugdev"
KERNEL=="hidraw*", ATTRS{idVendor}=="0483", ATTRS{idProduct}=="003b", MODE="0666", GROUP="plugdev"
```

#### Passo 2: Recarregar as regras do udev

```bash
sudo udevadm control --reload-rules
sudo udevadm trigger
```

#### Passo 3: Certifique-se de que seu usuário pertence ao grupo `plugdev`

```bash
sudo usermod -aG plugdev $USER
```

#### Passo 4: Desconecte e reconecte o dispositivo

Desconecte o FNAC-28 da porta USB e reconecte-o para que a nova regra entre em vigor.

#### Verificação

```bash
ls -la /dev/hidraw*
# Você deve ver permissões rw-rw-rw- para o dispositivo correspondente
```


### 🪟 Windows

O Windows utiliza o driver HID nativo do sistema. Na maioria dos casos, **nenhuma configuração adicional é necessária**, mas existem situações em que podem ocorrer falhas:

#### Caso 1: Operação normal
- Conecte o FNAC-28 à porta USB.
- O Windows o detectará automaticamente como um "Dispositivo de Interface Humana USB" (USB Human Interface Device).
- O aplicativo conseguirá acessá-lo sem problemas.

#### Caso 2: Se você instalou drivers via Zadig ou WinUSB/libusbK
Se você utilizou anteriormente o **Zadig** para instalar drivers genéricos (WinUSB ou libusbK), é necessário **reverter para o driver HID original**:

1. Abra o **Gerenciador de Dispositivos** (`devmgmt.msc`).
2. Localize o dispositivo FNIRSI (ele pode aparecer em "Dispositivos de Interface Humana" ou "Dispositivos LibUSB-Win32").
3. Clique com o botão direito → **Atualizar driver** → **Procurar drivers no meu computador** → **Permitir que eu escolha em uma lista de drivers disponíveis no meu computador**.
4. Selecione **"Dispositivo de Interface Humana USB"** (o driver nativo do Windows).
5. Reinicie o aplicativo.

#### Caso 3: Executar como administrador (solução rápida)
Se você não quiser modificar os drivers, pode executar o aplicativo como administrador:
- Clique com o botão direito no executável → **Executar como administrador**.

> ⚠️ **Observação**: Executar o aplicativo como administrador de forma permanente não é recomendado por motivos de segurança.


### 🍎 macOS

O macOS gerencia dispositivos HID nativamente, mas, a partir do macOS Catalina (10.15), exige **permissões explícitas**.

#### Passo 1: Permissões de Acesso Total ao Disco (se necessário)

1. Abra **Preferências do Sistema** → **Segurança e Privacidade** → **Privacidade**.
2. Selecione **Acesso Total ao Disco** na barra lateral.
3. Clique no ícone de cadeado e insira sua senha.
4. Adicione o aplicativo `FNAC-28 Monitor.app` à lista.

#### Passo 2: Permissões USB (macOS Ventura e versões posteriores)

1. Acesse **Ajustes do Sistema** → **Privacidade e Segurança** → **USB**.
2. Autorize o aplicativo a acessar dispositivos USB.

#### Passo 3: Gatekeeper (primeira execução)

Se o macOS bloquear o aplicativo por ser de um desenvolvedor não identificado:

```bash
#Abra o Terminal e execute:
xattr -cr /Applications/FNAC-28\ Monitor.app
```

Ou clique com o botão direito no aplicativo → **Abrir** → confirme a janela de segurança.

#### Verificação no macOS

```bash
system_profiler SPUSBDataType |
``` grep -A 5 "FNIRSI"
# Você deverá ver o dispositivo listado com VID 0x0483 e PID 0x003B
```


## 🛠️ Tecnologias

- **Electron 28.0.0** — Framework para aplicações desktop
- **node-hid 2.1.0** — Comunicação USB-HID multiplataforma
- **Chart.js 4.x** — Gráficos em tempo real
- **electron-builder** — Empacotamento e distribuição
- **HTML5 / CSS3 / JavaScript** — Interface do usuário utilizando variáveis ​​CSS para definição de temas
- **Protocolo USB-HID** — Protocolo obtido via engenharia reversa para o FNAC-28


## 📥 Instalação

### Download Direto

Baixe o instalador para o seu sistema operacional na [página de lançamentos (releases)](https://github.com/adga137/fnirsi-fnac28-app/releases):

- **Windows**: `FNAC28-Monitor-1.0.0-Windows-x64.exe` (instalador) ou `.exe` (versão portátil)
- **macOS**: `FNAC28-Monitor-1.0.0-macOS-x64.dmg` (Intel) ou `-arm64.dmg` (Apple Silicon)
- **Linux**: `FNAC28-Monitor-1.0.0-Linux-x64.AppImage` ou `.deb` / `.rpm`

### A partir do Código-Fonte

#### Estrutura do projeto

```
fnirsi-fnac28-app/
├── locales/
│   ├── es.json       ← Espanhol (padrão)
│   ├── en.json       ← Inglês
│   └── pt-BR.json    ← Português (Brasil)
├── i18n.js           ← Módulo de tradução
├── main.js           ← Sem alterações
├── renderer.js       ← Modificado (apenas textos dinâmicos)
├── index.html        ← Modificado (atributos data-i18n + select)
├── styles.css        ← Estilo do seletor adicionado
└── package.json      ← Sem alterações
```

#### Requisitos

- Node.js 18+ e npm
- Git
- Dependências do sistema:
- **Linux**: `libusb-1.0-0-dev`, `libudev-dev`, `libhidapi-dev`
- **Windows**: Visual Studio Build Tools (para compilar o `node-hid`)
- **macOS**: Xcode Command Line Tools

#### Etapas de compilação

```bash
# Clonar o repositório
git clone https://github.com/adga137/fnirsi-fnac28-app.git
cd fnirsi-fnac28-app

# Instalar dependências
npm install

# Executar em modo de desenvolvimento
npm start

# Compilar para a sua plataforma
npm run build

# Compilar para plataformas específicas
npm run build:win # Windows
npm run build:mac # macOS
npm run build:linux # Linux
npm run build:all # Todas as plataformas
```


## 📊 Arquitetura

Arquitetura de comunicação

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

O protocolo utiliza dois comandos de consulta (*polling*) (`AA 82` e `AA 83`) que o *host* envia a cada 40 ms. O dispositivo responde com pacotes `AA 04` contendo 4 amostras de 15 bytes cada, que incluem tensão, corrente, D+, D-, temperatura e um código de protocolo.


## 🐛 Solução de problemas

| Problema | Solução |
|----------|----------|
| "Dispositivo não encontrado" | Verifique a regra *udev* (Linux) ou o driver HID (Windows) |
| "Recurso ocupado" | Feche outros aplicativos que estejam usando o dispositivo (por exemplo, o software oficial da FNIRSI) |
| Dados exibindo 0,000 | Certifique-se de que o testador esteja medindo algo ativamente (ou seja, conectado a um carregador) |
| Temperatura incorreta | Atualize para a versão mais recente (problema de *endianness* corrigido) |
| Protocolo não detectado | Conecte um dispositivo que realize negociação de carregamento rápido (*fast charging*) |


## 📸 Capturas de tela

![Captura de tela](img/screen_capture.png)

![Captura de tela](img/screen_capture1.png)

![Captura de tela](img/screen_capture2.png)

![Captura de tela](img/screen_capture3.png)

![Captura de tela](img/screen_capture4.png)

![Captura de tela](img/screen_capture5.png)


## 🤝 Contribuições

Contribuições são bem-vindas. Caso você descubra diferenças de protocolo em outros modelos da FNIRSI (FNB48, FNB58, C1, etc.), por favor, abra uma *Issue* ou um *Pull Request*.
