# 🧪 Especificação 06: Plano de Qualidade, Testes e Conformidade

Esta especificação define os critérios de aceite, metas de qualidade, planos de teste e métricas estipuladas na baseline aprovada do projeto **TotemFlex**.

---

## 1. Tabela de Metas de Qualidade (Baseline Oficial)

| Critério | Métrica / Meta | Forma de Verificação | Responsável |
|---|---|---|---|
| **Fluxo Funcional** | 100% dos cenários críticos aprovados; 0 defeito bloqueador ou crítico aberto. | Testes automatizados (Pytest / Vitest) e roteiro de teste ponta a ponta. | Kaio / Equipe |
| **Exatidão do Pedido** | $\ge 90\%$ sem divergência entre a escolha do usuário e o pedido gravado no banco. | Comparação entre roteiro de teste do participante e registro no banco de dados. | Kaio |
| **Conclusão Autônoma** | $\ge 80\%$ dos participantes concluem o pedido sem necessidade de auxílio externo. | Observação padronizada de ao menos 10 sessões presenciais de teste. | Gabriel |
| **Tempo de Conclusão** | Mediana $\le 3\text{ minutos}$ por pedido no cenário padrão. | Cronometragem do cenário definido durante os testes de usabilidade. | Gabriel |
| **Cobertura de Código (Núcleo)** | $\ge 70\%$ de cobertura de testes nas regras de negócio (catálogo, carrinho, totais e pedidos). | Relatório de cobertura gerado por `pytest-cov` e cobertura frontend. | Kaio |
| **Desempenho** | $P_{95} \le 2\text{s}$ nas requisições críticas com 10 usuários simultâneos. | Teste de carga simples / script de requisições concorrentes no ambiente de demo. | Heitor / Kaio |
| **Acessibilidade** | 100% dos itens do checklist de acessibilidade aprovados. | Inspeção de contraste ($4.5:1$), navegação por foco, touch targets $\ge 48\text{px}$ e rótulos. | Enzo / Kaio |
| **Privacidade & Segurança** | 0 segredos versionados no git; 0 vulnerabilidades altas; sessão limpa após pedido. | Verificação de `.env`, varredura de dependências e teste de reset de sessão. | Kaio |
| **Reprodutibilidade** | Demonstração ou nova instalação executável em $\le 20\text{ minutos}$ a partir do README. | Ensaio cego por integrante que não redigiu o guia. | Kaio |

---

## 2. Estratégia de Testes

### 2.1 Testes Unitários e de Integração no Backend
- Framework: `pytest`, `pytest-asyncio`, `httpx` (para testes de API com `AsyncClient`).
- Escopo dos testes:
  - Validação de regras de negócio em `OrderService` (cálculo de preço com múltiplos adicionais, recusa de item esgotado, idempotência).
  - Integridade dos endpoints nos `Controllers`.
  - Migrações e relacionamentos do modelo relacional.

### 2.2 Testes no Frontend
- Framework: `vitest` + `@testing-library/react`.
- Escopo dos testes:
  - Cálculo de subtotal e total no carrinho (`zustand`).
  - Renderização do layout horizontal de 3 colunas.
  - Comportamento do modal de inatividade (timeout após 60s).

### 2.3 Roteiro de Validação com Usuários (Semana 15)
- **Amostra**: Pelo menos 10 usuários que não façam parte da equipe.
- **Cenário Padronizado**: "Monte um combo com 1 X-Bacon com Queijo Extra e Sem Cebola + 1 Refrigerante, e finalize o pedido no balcão".
- **Registro**: Planilha com tempo gasto (em segundos), se houve pedido de ajuda (Sim/Não) e se o pedido persistido no banco coincidiu 100% com o enunciado.
