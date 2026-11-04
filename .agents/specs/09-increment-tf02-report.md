# 📋 Relatório de Execução e Evidências — Incremento TF-02

**Identificação**: TF-02 — Consulta do Cardápio no Totem Horizontal  
**Data**: 04/11/2026  
**Prioridade**: P2  
**Dependência**: TF-01 integrado e aceito  
**Status**: Implementado e Testado (Aguardando Aceite da Equipe)

---

## 1. Escopo Entregue

- [x] Consulta de produtos persistidos no banco de dados através da rota `/api/v1/totem/catalog`.
- [x] Interface do totem estritamente horizontal (**Landscape 16:9**), com proporção touch-friendly e sem quebra para padrão de celular vertical.
- [x] Exibição de nome, preço formatado em BRL (`R$ XX,XX`), imagem e disponibilidade.
- [x] Organização estruturada pela categoria de demonstração existente.
- [x] Atualização de tela ao editar ou desativar produtos no painel através do botão touch *"Atualizar Cardápio"* ou nova consulta.
- [x] Produtos desativados (`is_available = False`) são sinalizados com badge *"Esgotado / Indisponível"*, opacidade reduzida e botão desabilitado (não selecionáveis).
- [x] Produtos excluídos logicamente (`is_deleted = True`) são ocultados do cardápio do totem.
- [x] Tratamento robusto para **Catálogo Vazio** sem travar o fluxo.
- [x] Tratamento robusto para **Indisponibilidade de Dados / Erro de Rede**, apresentando tela amigável e botão de recuperação *"Tentar Novamente"*.
- [x] Alternância rápida entre visão Totem e Painel Admin via seletor flutuante para demonstração da sequência ponta a ponta.

---

## 2. Registro das Verificações (Critérios de Aceitação T06 - T10)

| ID | Verificação | Resultado | Evidência Técnica |
|---|---|---|---|
| **T06** | Exibir os produtos persistidos com nome/preço corretos | **APROVADO** | `test_t06_exibir_produtos_persistidos_no_totem` — Produto gravado via admin é consultado em `/totem/catalog` com nome e preço exatos. |
| **T07** | Editar no painel, refazer a consulta no totem e confirmar alteração | **APROVADO** | `test_t07_editar_no_painel_e_refazer_consulta_no_totem` — Produto alterado no admin reflete os novos dados na consulta do totem. |
| **T08** | Desativar no painel e confirmar indisponibilidade na seleção | **APROVADO** | `test_t08_desativar_no_painel_e_confirmar_indisponibilidade` — `is_available=False` impede a seleção; soft delete remove do cardápio ativo. |
| **T09** | Consultar catálogo vazio sem travamento | **APROVADO** | `test_t09_consultar_catalogo_vazio_sem_travamento` — Responde HTTP 200 com lista vazia e a UI renderiza estado vazio amigável. |
| **T10** | Simular indisponibilidade de dados, apresentar erro e recuperar | **APROVADO** | `test_t10_simular_indisponibilidade_e_recuperacao` — Falha de rota/rede exibe card de erro com botão touch *"Tentar Novamente"* que recupera o estado. |

---

## 3. Sequência de Demonstração Painel -> API -> Persistência -> Totem

1. **Passo 1 (Painel Admin)**:
   - Acesse `http://localhost:5173/?mode=admin`.
   - Clique em **"Novo Produto"**, preencha os dados (ex: *"Burger Bacon Totem"*, R$ 32,00) e salve.
   - O item é persistido no PostgreSQL / banco relacional.

2. **Passo 2 (Totem Horizontal)**:
   - Clique no seletor flutuante no canto inferior direito para alternar para **"Totem (Horizontal)"** (ou acesse `http://localhost:5173/?mode=totem`).
   - O totem consulta a API e exibe o novo item com foto, nome e preço de R$ 32,00.

3. **Passo 3 (Edição & Desativação)**:
   - Volte ao Painel Admin e alterne a chave de disponibilidade do produto para desligado (Esgotado) ou altere o preço para R$ 35,00.
   - Volte ao Totem e clique no botão **"Atualizar Cardápio"**.
   - O produto agora aparece com o badge **"Esgotado"**, opacidade reduzida e o botão de seleção fica desabilitado.

4. **Passo 4 (Tratamento de Catálogo Vazio e Erros)**:
   - Se todos os produtos forem desativados ou excluídos, a tela do totem apresenta o estado amigável de catálogo vazio sem travar.
   - Se o backend for interrompido, a tela do totem apresenta o card de indisponibilidade com o botão *"Tentar Novamente"*, recuperando o fluxo assim que a API volta.
