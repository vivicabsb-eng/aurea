# Rafiki Solaris n8n Automation Matrix

Este diretório contém os Blueprints e instruções para integrar o n8n com o seu Rafiki Dashboard.

## 1. Automação de Voz (Telegram <=> Rafiki)
Deseja conversar com o Rafiki por áudio?
- **Workflow**:
    1. **Webhook**: Recebe o áudio (voice) do Telegram.
    2. **OpenAI Whisper**: Transcreve o `.ogg` para texto.
    3. **Rafiki Agent API**: Envia o texto para `POST /api/agent/rafiki/chat`.
    4. **OpenAI TTS**: Converte o texto de resposta para áudio.
    5. **Telegram Send Audio**: Devolve a voz do Rafiki para você.

## 2. Gestão Financeira (OCR de Notas)
Registre seus gastos apenas tirando uma foto.
- **Workflow**:
    1. **Webhook**: Recebe foto da nota fiscal no Telegram.
    2. **GPT-4o Vision**: Extrai JSON: `{ "value": 150.50, "description": "Supermercado", "category": "Alimentação", "date": "..." }`.
    3. **Rafiki Finance API**: Envia para `POST /api/finance`.
    4. **Confirmation**: Telegram avisa: "Gasto de R$ 150,50 registrado no Tesouro Solaris!"

## 3. Alertas Astrológicos Previsionais
Acorde com os trânsitos mais importantes no seu celular.
- **Workflow**:
    1. **Schedule**: Executa diariamente às 08:00.
    2. **Rafiki Astro API**: Chama `GET /api/astrology?previsional=true`.
    3. **Filter**: Verifica se há alertas de "Severity: High".
    4. **Telegram Notify**: Envia: "⚠️ Vivi, alerta de retrogradação! Mercúrio estaciona hoje. Revise seus contratos."

## 4. Segundo Cérebro: Backup & Resumo
Nunca perca seus estudos.
- **Workflow**:
    1. **Schedule**: Executa todo domingo às 23:00.
    2. **File Explorer**: Escaneia `C:\SegundoCerebro`.
    3. **Google Drive Sync**: Faz o upload dos arquivos novos.
    4. **Rafiki Summary**: Extrai os tópicos principais e gera um Mapa Mental das conversas da semana.

## 5. System Heartbeat (Monitoramento)
Garanta que seu sistema está sempre online.
- **Workflow**:
    1. **Schedule**: A cada 15 minutos.
    2. **Rafiki Health API**: Chama `GET /api/health`.
    3. **HTTP Check**: Se falhar, envia alerta crítico no Telegram: "🚨 Rafiki OFFLINE! Verifique sua conexão local."

---

### Endereços Úteis para o n8n:
- **Finance**: `http://localhost:3000/api/finance`
- **Astrology**: `http://localhost:3000/api/astrology`
- **Health**: `http://localhost:3000/api/health`
- **Chat**: `http://localhost:3000/api/agent/[name]/chat`
