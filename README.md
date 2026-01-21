# 🚀 Guia Rápido: Deploy Node.js + React com PM2 e IIS

## 📋 Pré-requisitos

- **Node.js** instalado
- **IIS** habilitado no Windows
- **URL Rewrite Module** para IIS: https://www.iis.net/downloads/microsoft/url-rewrite
- **Application Request Routing (ARR)** para IIS: https://www.iis.net/downloads/microsoft/application-request-routing

---

## 1️⃣ Instalar PM2 Globalmente

```powershell
npm install -g pm2
```

---

## 2️⃣ Preparar Backend (Express/Node.js)

### Instalar dependências
```powershell
cd server
npm install --production
```

### Iniciar com PM2
```powershell
pm2 start index.js --name meu-backend
# ou usar ecosystem.config.json:
pm2 start ecosystem.config.json
```

### Verificar status
```powershell
pm2 status
pm2 logs
```

### Configurar PM2 para iniciar no boot (opcional)
```powershell
pm2 save
pm2 startup
```

---

## 3️⃣ Configurar IIS

### A. Habilitar Proxy no ARR
1. Abrir **IIS Manager**
2. Clicar no **servidor** (nível raiz)
3. Abrir **"Application Request Routing Cache"**
4. No painel direito → **"Server Proxy Settings..."**
5. Marcar ✅ **"Enable proxy"**
6. Clicar em **Apply**

### B. Criar Aplicação Virtual para Backend (API)
1. No IIS Manager → **Sites** → **Default Web Site** (ou criar novo site)
2. Botão direito → **Add Application...**
3. Preencher:
   - **Alias:** `api` (ou outro nome)
   - **Physical path:** `D:\caminho\do\seu\servidor`
4. OK

### C. Criar web.config no Backend

Criar arquivo `web.config` na pasta do servidor:

```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <!-- Rota raiz -->
        <rule name="ReverseProxyRoot" stopProcessing="true">
          <match url="^$" />
          <action type="Rewrite" url="http://localhost:3001/" />
        </rule>
        <!-- Outras rotas com /api -->
        <rule name="ReverseProxyAPI" stopProcessing="true">
          <match url="(.*)" />
          <action type="Rewrite" url="http://localhost:3001/api/{R:1}" />
        </rule>
      </rules>
    </rewrite>
  </system.webServer>
</configuration>
```

**⚠️ Importante:** Ajuste a porta (3001) conforme seu servidor PM2.

---

## 4️⃣ Configurar Permissões

### Para pasta do Backend
```powershell
icacls "D:\caminho\do\servidor" /grant "IIS_IUSRS:(OI)(CI)RX" /T
icacls "D:\caminho\do\servidor" /grant "IIS APPPOOL\DefaultAppPool:(OI)(CI)RX" /T
icacls "D:\caminho\do\servidor" /grant "IUSR:(OI)(CI)RX" /T
```

### Para pasta do Frontend (se houver)
```powershell
icacls "D:\caminho\do\client\dist" /grant "IIS_IUSRS:(OI)(CI)RX" /T
icacls "D:\caminho\do\client\dist" /grant "IIS APPPOOL\DefaultAppPool:(OI)(CI)RX" /T
icacls "D:\caminho\do\client\dist" /grant "IUSR:(OI)(CI)RX" /T
```

---

## 5️⃣ Deploy Frontend (React/Vite)

### A. Configurar vite.config.js

```javascript
export default defineConfig({
  base: '/front/', // Deve corresponder ao alias no IIS
  build: {
    outDir: 'dist',
  }
})
```

### B. Build de produção
```powershell
cd client
npm run build
```

### C. Criar Aplicação Virtual no IIS
1. No IIS Manager → **Sites** → **Default Web Site**
2. Botão direito → **Add Application...**
3. Preencher:
   - **Alias:** `front` (deve coincidir com o `base` do vite.config.js)
   - **Physical path:** `D:\caminho\do\client\dist`
4. OK

### D. Criar web.config no dist do Frontend

Criar `client/dist/web.config`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <!-- Proxy API para backend -->
        <rule name="API Proxy" stopProcessing="true">
          <match url="^api/(.*)" />
          <action type="Rewrite" url="http://localhost/api/{R:1}" />
        </rule>
        
        <!-- React Router - redirecionar para index.html -->
        <rule name="React Routes" stopProcessing="true">
          <match url=".*" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
            <add input="{REQUEST_URI}" pattern="^/(api)" negate="true" />
          </conditions>
          <action type="Rewrite" url="/index.html" />
        </rule>
      </rules>
    </rewrite>
  </system.webServer>
</configuration>
```

---

## 6️⃣ Testar

### Backend
```
http://localhost/api/         → Rota raiz do Express
http://localhost/api/users    → Rotas da API
http://localhost/api/status   → Status
```

### Frontend
```
http://localhost/front/       → Aplicação React
```

---

## 🔧 Troubleshooting

### Erro 500.19 (permissões)
- Executar comandos `icacls` novamente
- Verificar se o Application Pool tem permissões

### Erro 502 Bad Gateway
- Verificar se PM2 está rodando: `pm2 status`
- Verificar porta correta no web.config
- Verificar se o proxy ARR está habilitado

### Assets não carregam (404)
- Verificar se o `base` no `vite.config.js` está correto
- Refazer build: `npm run build`
- Verificar se o alias no IIS corresponde ao `base`

### Cannot GET /rota
- Verificar web.config
- Confirmar que a URL no proxy está correta
- Para aplicação virtual `/api`, o IIS remove o `/api` do path

---

## 📝 Comandos Úteis

### PM2
```powershell
pm2 list                  # Listar processos
pm2 logs                  # Ver logs
pm2 restart nome-app      # Reiniciar app
pm2 stop nome-app         # Parar app
pm2 delete nome-app       # Remover app
pm2 save                  # Salvar configuração
```

### IIS
```powershell
iisreset                  # Reiniciar IIS
```

### Verificar porta em uso
```powershell
netstat -ano | findstr :3001
```

---

## 🎯 Checklist de Deploy

- [ ] PM2 instalado globalmente
- [ ] Backend rodando no PM2 (verificar com `pm2 status`)
- [ ] URL Rewrite instalado no IIS
- [ ] ARR instalado no IIS
- [ ] Proxy habilitado no ARR
- [ ] Aplicação virtual criada no IIS para backend
- [ ] web.config criado na pasta do backend
- [ ] Permissões configuradas (icacls)
- [ ] Frontend buildado com `base` correto
- [ ] Aplicação virtual criada no IIS para frontend
- [ ] web.config criado no dist do frontend
- [ ] Testes realizados com sucesso

---

**Dica:** Sempre verifique os logs do PM2 (`pm2 logs`) e os logs do IIS (`C:\inetpub\logs\LogFiles`) ao debugar problemas.
