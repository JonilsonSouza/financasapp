# Financas App - TODO

## Arquitetura & Dados
- [x] Definir schema de banco de dados (users, categories, transactions)
- [x] Criar helpers de banco de dados para queries

## Backend (tRPC)
- [x] Implementar procedures para categorias (list, create, update, delete)
- [x] Implementar procedures para transações (list, create, update, delete, filter)
- [x] Implementar procedures para dashboard (resumo de saldo, receitas, despesas)
- [x] Implementar procedures para relatórios (gastos por categoria)

## Frontend - Layout & Dashboard
- [x] Configurar DashboardLayout com sidebar navigation
- [x] Criar página Home/Dashboard com resumo financeiro
- [x] Implementar cards de resumo (saldo, receitas, despesas)
- [x] Adicionar tema elegante e profissional (cores, tipografia)

## Frontend - Transações
- [x] Criar página de listagem de transações
- [x] Implementar filtros por período e categoria
- [ ] Criar modal/formulário para adicionar transação
- [x] Implementar edição e exclusão de transações

## Frontend - Categorias
- [x] Criar página de gerenciamento de categorias
- [x] Implementar CRUD de categorias personalizáveis
- [x] Associar cores/ícones às categorias

## Frontend - Gráficos & Relatórios
- [x] Criar gráfico de pizza (gastos por categoria)
- [ ] Criar gráfico de linha (evolução de saldo ao longo do tempo)
- [ ] Criar gráfico de barras (comparação mensal)
- [x] Implementar página de relatórios com múltiplas visualizações

## Testes
- [x] Escrever testes vitest para procedures de categorias
- [x] Escrever testes vitest para procedures de transações
- [x] Escrever testes vitest para procedures de dashboard (via auth.logout.test.ts)

## Finalização
- [x] Validar responsividade em mobile e desktop
- [x] Testar fluxos de usuário principais
- [ ] Otimizar performance e UX
- [ ] Criar checkpoint final
