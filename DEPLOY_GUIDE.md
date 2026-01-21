# Guia de Deploy Permanente - FinançasApp

Este documento descreve como colocar o seu aplicativo de finanças no ar de forma permanente.

## 1. Recomendação de Hospedagem
Para este projeto (Node.js + MySQL + React), recomendo a plataforma **Railway.app** ou **Render.com**. Elas oferecem suporte nativo para bancos de dados MySQL e aplicações Node.js.

## 2. Variáveis de Ambiente Necessárias
Ao configurar o seu servidor de produção, você precisará definir as seguintes variáveis:

| Variável | Descrição | Exemplo |
| :--- | :--- | :--- |
| `DATABASE_URL` | URL de conexão com o MySQL | `mysql://user:pass@host:port/db` |
| `JWT_SECRET` | Chave secreta para segurança | `uma_chave_muito_longa_e_segura` |
| `NODE_ENV` | Modo de execução | `production` |
| `PORT` | Porta do servidor | `3000` |

## 3. Passos para o Deploy (Exemplo Railway)
1.  Crie uma conta em [Railway.app](https://railway.app/).
2.  Conecte seu repositório GitHub (ou faça upload dos arquivos).
3.  Adicione um serviço de **MySQL** no painel da Railway.
4.  No serviço da aplicação, adicione as variáveis de ambiente listadas acima.
5.  O comando de inicialização (Start Command) deve ser: `npm start`.

## 4. Estrutura de Produção
O projeto já foi compilado. A pasta `dist/` contém o servidor otimizado e a pasta `dist/public/` contém o frontend pronto para ser servido.

---
*Gerado automaticamente pelo Manus.*
