# Como Subir Online (Vercel) e Acessar pela Internet

Para colocar o **Aurea System** online via Vercel, siga estes passos.

## 1. Preparação: Repositório Git
Vercel precisa de um repositório Git (GitHub, GitLab ou Bitbucket) para detectar mudanças e fazer o deploy automático.

1. No terminal da pasta `rafiki`:
   ```powershell
   git init
   git add .
   git commit -m "Initial commit for Vercel"
   ```
2. Crie um repositório no GitHub (ex: `aurea-system`) e siga as instruções para subir:
   ```powershell
   git remote add origin https://github.com/SEU_USUARIO/aurea-system.git
   git branch -M main
   git push -u origin main
   ```

## 2. Configuração na Vercel
1. Acesse [vercel.com](https://vercel.com) e conecte sua conta do GitHub.
2. Clique em **"Add New"** > **"Project"**.
3. Selecione o repositório `aurea-system`.
4. No campo **"Framework Preset"**, ele deve detectar automaticamente como **Next.js**.

## 3. Variáveis de Ambiente (CRÍTICO)
Antes de clicar em Deploy, expanda a seção **"Environment Variables"** e adicione TODAS as chaves do seu `.env.local`:

| Chave | Valor |
| :--- | :--- |
| `TELEGRAM_TOKEN` | *Sua chave do bot* |
| `GROQ_API_KEY` | *Sua chave da Groq* |
| `TODOIST_TOKEN` | *Sua chave do Todoist* |
| `GOOGLE_GENERATIVE_AI_API_KEY` | *Sua chave da Google/Gemini* |
| `OPENROUTER_API_KEY` | *Sua chave da OpenRouter* |
| `EMAIL_SENDER` | `rafiki.thebot@gmail.com` |
| `EMAIL_PASSWORD` | *Sua senha de app do Gmail* |
| `EMAIL_RECEIVER` | `vivica.bsb@gmail.com` |

## 4. O Desafio da Persistência (O que falta)
Atualmente, o sistema salva dados (sessões, memória, histórico) em arquivos locais (`data/*.json`). No Vercel, esses arquivos **são apagados sempre que o servidor reinicia**.

### Solução Sugerida: Database
Para que o sistema lembre das conversas online, precisamos trocar o salvamento em arquivo por um banco de dados. Recomendamos:
- **Upstash Redis**: Grátis, rápido e perfeito para Next.js.
- **Supabase**: Banco de dados relacional completo.

## 5. O Bot do Telegram
O script `telegram_adapter.py` **não roda no Vercel**.
- **Opção A**: Manter o script rodando no seu computador (ele vai acessar o link da Vercel em vez do localhost).
- **Opção B**: Converter o bot para usar **Webhooks** (podemos fazer isso criando uma rota `/api/webhook/telegram`).

## Próximos Passos
Se você aprovar o plano, eu posso:
1. Criar a rota de Webhook para o Telegram.
2. Adicionar uma camada de segurança para os arquivos JSON (para não quebrar no Vercel).
3. Ajudar na configuração do banco de dados.
