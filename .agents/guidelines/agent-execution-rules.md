# 🤖 Regras de Execução para Agentes de IA (SDD - Spec-Driven Development)

Estas regras regulam o comportamento de qualquer modelo de IA atuando como assistente ou agente autônomo neste repositório.

---

## 1. Princípios do Spec-Driven Development (SDD)

1. **Especificação é a Única Fonte da Verdade**:
   - Nenhuma decisão estrutural, modelo de dados ou endpoint de API deve ser inventado fora do especificado em `.agents/specs/`.
   - Caso seja identificada uma lacuna técnica, o agente deve propor e documentar a especificação primeiro antes de gerar o código.
2. **Respeito Estrito ao Escopo IN / OUT**:
   - É terminantemente proibido tentar implementar integrações reais de pagamento (cartão real, maquininha), emissão fiscal (NFC-e), delivery ou IA generativa no totem. O MVP acadêmico deve permanecer focado e viável.
3. **Imposição do Layout Horizontal**:
   - Qualquer geração de código frontend para a tela do totem DEVE respeitar o design landscape (3 colunas, alvos de toque $\ge 48\text{px}$). Proibido gerar telas de totem no formato de celular vertical.
4. **Camadas Claras no Backend**:
   - Código FastAPI deve sempre residir em sua respectiva camada: `models`, `schemas`, `controllers`, `services`, `repositories`. Não misturar consultas de banco nos controllers nem lógica de negócio nas views.
5. **Verificação e Testabilidade**:
   - Sempre que uma funcionalidade for implementada em etapas futuras, os testes automatizados correspondentes devem ser criados e aprovados garantindo cobertura $\ge 70\%$ nas regras centrais.

---

## 2. Padrão de Git Commits (Conventional Commits Simples)

- **Regra Obrigatória**: Todo commit deve usar **apenas** o formato `type: message`.
- **Sem floreios, emojis ou textos prolixos** no título do commit.
- Tipos válidos:
  - `feat: message` (novas funcionalidades)
  - `fix: message` (correção de bugs)
  - `docs: message` (documentação, specs e README)
  - `style: message` (formatação, CSS)
  - `refactor: message` (refatoração de código sem alteração funcional)
  - `test: message` (adição ou ajuste de testes)
  - `chore: message` (configurações de build, docker, monorepo, dependências)
- Exemplos:
  - `chore: setup monorepo and sdd specs`
  - `feat: add order service`
  - `docs: update api contract for orders`
