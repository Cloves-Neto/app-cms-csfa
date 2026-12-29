# Planning de Melhorias e Otimização de Design — CSFA CMS (`app-cms-csfa`)

> **Objetivo:** Estabelecer um roadmap estruturado para elevar a experiência de uso (UX), a eficiência editorial (Otimização de Conteúdo) e a qualidade visual/acessibilidade (UI) do painel administrativo **CSFA CMS**, preservando a identidade visual da marca (`#0f1e36` / `#44abff`) e a Clean Architecture atual.

---

## 1. Diagnóstico Atual (Baseado no Código-Fonte)

A auditoria inicial em `DashboardLayout.tsx`, `PostEditorForm.tsx`, `index.css` e nas diretrizes do Design System (`csfa-cms-ui-design-system`) revelou uma base visual limpa e consistente, mas com oportunidades claras de evolução em ergonomia cognitiva, fluxo editorial e acessibilidade:

| Pilar | Cenário Atual Observado | Impacto na Experiência |
| :--- | :--- | :--- |
| **Navegação & IA** | Sidebar com 12 itens em lista plana sem agrupamento; expansão apenas via `hover`; ícones repetidos (`ImageIcon` para Banners e Galeria). | Sobrecarga cognitiva (Lei de Hick), aberturas acidentais no mouse e baixa distinguibilidade no estado recolhido (`76px`). |
| **Fluxo Editorial** | `PostEditorForm` em coluna única longa misturando escrita e metadados; sem preview, sem contadores de SEO/legibilidade e sem auto-save. | Fadiga de rolagem, retrabalho na fila de revisão e risco de perda de conteúdo não salvo. |
| **Densidade & Tabelas** | Limite rígido de **5 itens por página** em todas as listagens (incluindo Logs, Postagens e Atendimento). | Alto custo de interação (excesso de cliques na paginação) em módulos operacionais de alto volume. |
| **Acessibilidade & UI** | Textos em `text-[10px]` e `text-gray-400` sobre branco; `alert()` nativo no botão Suporte; tokens divergentes (`#f3f5f8` vs `#f8fafc`). | Contraste abaixo do padrão WCAG 2.1 AA (~2.5:1 em cinzas claros) e quebra de imersão visual. |

---

## 2. Fundamentos de Pesquisa UX Aplicados

Cada melhoria proposta neste plano é ancorada em princípios validados de pesquisa em UX e psicologia cognitiva:

1. **Lei de Hick-Hyman (Tempo de Decisão):** Reduzir o tempo de busca visual agrupando os 12 itens da sidebar em 3 blocos semânticos claros (*Editorial*, *Gestão Escolar* e *Sistema*).
2. **Lei de Miller & Chunking (Carga Cognitiva):** Separar o editor de postagens em dois contextos mentais distintos — **Escrita Criativa** (esquerda) e **Configuração/Publicação** (direita).
3. **Lei de Fitts (Esforço Motor):** Tornar ações primárias frequentes (Salvar Rascunho, Enviar para Revisão, Publicar) fixas em uma *Sticky Action Bar* e permitir atalho global de navegação (`Ctrl + K`).
4. **Heurísticas de Nielsen:**
   - *Visibilidade do status do sistema:* Indicador de auto-save, skeletons estruturados no lugar de textos soltos (`"Carregando editor..."`) e badges de contagem na fila de revisão.
   - *Prevenção de erros:* Aviso de saída com alterações não salvas (`beforeunload` / blocker de rota) e checklist pré-publicação.
   - *Flexibilidade e eficiência de uso:* Seletor de densidade de tabela (5 / 10 / 25 itens) e atalhos de teclado para usuários recorrentes (Coordenação/Secretaria).
5. **WCAG 2.1 Nível AA:** Garantir razão de contraste mínima de **4.5:1** para textos normais, tamanho mínimo legível (`12px` / `text-xs`) e foco visível (`:focus-visible`) em toda a aplicação.

---

## 3. Pilares de Otimização

### Pilar A — Arquitetura de Informação e Navegação (`DashboardLayout`)
- **Agrupamento Semântico na Sidebar:**
  - *Visão Geral:* Dashboard, Notificações.
  - *Conteúdo & Portal:* Postagens, Fila de Revisão (com badge numérico de pendências), Galeria de Fotos, Banners Portal, Tags & Categorias.
  - *Operação Escolar:* Atendimento & Contatos, Agenda Escolar, Materiais.
  - *Administração:* Usuários, Logs de Auditoria.
- **Ícones Distintos:** Substituir ícones duplicados (ex: `LayoutTemplate` ou `MonitorPlay` para *Banners Portal* e `Images` para *Galeria de Fotos*).
- **Controle da Sidebar (Pin/Unpin):** Adicionar botão explícito para fixar a sidebar aberta ou recolhida (salvo em `localStorage`), eliminando dependência exclusiva de `hover` em desktop.
- **Command Palette (`Ctrl + K`):** Implementar busca global rápida para saltar entre módulos, criar nova postagem ou localizar registros sem navegar por menus.
- **Substituição de Diálogos Nativos:** Trocar `alert()` no item *Suporte* por um modal institucional com canais de atendimento, versão do sistema e atalhos úteis.

### Pilar B — Otimização de Conteúdo e Experiência Editorial (`PostEditor`)
- **Layout Editorial em 2 Colunas (70% / 30%):**
  - *Coluna Principal (70%):* Título, Linha Fina (Resumo) e Editor Rich Text com foco total na escrita.
  - *Painel Lateral (30%):* Status da matéria, URL amigável (Slug), Capa, Tags, flag de Evento/Galeria e Notas de Revisão.
- **Sticky Action Bar:** Barra fixa no topo do editor com status atual (Rascunho / Em Revisão / Publicado), indicador de último salvamento e botões primários sempre acessíveis.
- **Assistente de Otimização de Conteúdo (SEO & Legibilidade):**
  - Contador de caracteres com faixa ideal para **Título** (50–65 caracteres) e **Resumo** (120–160 caracteres).
  - Cálculo automático de **tempo estimado de leitura** e contagem de palavras.
  - **Preview ao vivo:** Pré-visualização de como a notícia aparecerá no card do portal institucional e ao ser compartilhada no WhatsApp/redes sociais (OpenGraph).
- **Checklist Pré-Envio:** Validação visual suave indicando se a matéria já possui capa, resumo e ao menos uma tag antes de enviar para a Coordenação.
- **Auto-save em Rascunho Local:** Salvar progresso automaticamente em `localStorage` com opção de restaurar caso a aba feche acidentalmente.

### Pilar C — Melhores Práticas de UI, Acessibilidade e Design System
- **Unificação de Tokens (`index.css`):**
  - Alinhar o fundo da aplicação em um único token (`--color-csfa-canvas: #f4f6f9` ou `#f8fafc`) removendo a divergência atual entre `#f3f5f8` e `bg-slate-50`.
  - Padronizar bordas de cards em `border-gray-200/80`.
- **Auditoria de Contraste e Tipografia:**
  - Elevar textos de `text-[10px]` para no mínimo `text-[11px]`/`text-xs` em cabeçalhos de tabela e labels de métricas.
  - Substituir `text-gray-400` em textos informativos por `text-slate-500` (`#64748b`) para atingir contraste WCAG AA sobre fundo branco.
- **Acessibilidade de Teclado:**
  - Adicionar estilo global `:focus-visible` com anel ciano CSFA (`outline: 2px solid #44abff; outline-offset: 2px`).
  - Garantir `aria-label` em todos os botões que contêm apenas ícone (fechar modal, ações de tabela, notificações).
- **Tabelas e Paginação Inteligente:**
  - Manter o padrão visual do `<Pagination />`, mas adicionar seletor discreto de itens por página (`5`, `10`, `25`), permitindo maior densidade em *Logs*, *Atendimento* e *Postagens*.
  - Em mobile (`< 768px`), aplicar indicadores visuais de scroll horizontal ou layout em cards empilhados para evitar corte abrupto de colunas.
- **Estados Vazios e Loading Consistentes:**
  - Substituir textos simples de carregamento por `<Skeleton />` estruturado em todas as telas (incluindo `PostEditorForm`).
  - Tornar todo `<EmptyState />` acionável com CTA direto ("Criar novo registro" ou "Limpar filtros").

---

## 4. Roadmap de Execução (Priorizado por Impacto vs. Esforço)

```mermaid
flowchart LR
    F1["Fase 1: Quick Wins<br/>(UI, Contraste & Tokens)"] --> F2["Fase 2: Navegação<br/>(Sidebar & Command Palette)"]
    F2 --> F3["Fase 3: Fluxo Editorial<br/>(Editor 2 Colunas & SEO)"]
    F3 --> F4["Fase 4: Escala & Mobile<br/>(Densidade & Responsividade)"]
```

### Fase 1 — Quick Wins de UI e Acessibilidade (Alto Impacto / Baixo Esforço)
- [x] Unificar tokens de cor de fundo e bordas em `src/index.css` e atualizar a skill `csfa-cms-ui-design-system`.
- [x] Corrigir contraste de labels (`text-gray-400` → `text-slate-500`) e adicionar `:focus-visible` global.
- [x] Substituir `alert()` do botão Suporte por modal institucional e diferenciar ícones de *Banners* e *Galeria*.
- [x] Adicionar `<Skeleton />` no `PostEditorForm` e revisar CTAs nos `<EmptyState />`.

### Fase 2 — Arquitetura de Informação e Produtividade (Alto Impacto / Médio Esforço)
- [x] Agrupar itens da sidebar em seções semânticas com divisores sutis e badge de pendências na *Fila de Revisão*.
- [x] Implementar botão de fixar/recolher sidebar (persistido em `localStorage`).
- [x] Criar Command Palette global (`Ctrl + K`) para navegação rápida entre páginas.

### Fase 3 — Otimização de Conteúdo no Editor (Muito Alto Impacto / Médio-Alto Esforço)
- [x] Refatorar `PostEditorForm` para layout 2 colunas (Escrita + Metadados) com *Sticky Action Bar*.
- [x] Adicionar contadores de caracteres (Título/Resumo), tempo de leitura e checklist pré-publicação.
- [x] Implementar preview do card da notícia / compartilhamento social e auto-save local com aviso de alterações não salvas.

### Fase 4 — Densidade de Dados e Refinamento Mobile (Médio Impacto / Médio Esforço)
- [x] Evoluir `<Pagination />` para suportar seletor de itens por página (`5 / 10 / 25`) mantendo `5` como padrão inicial.
- [ ] Revisar tabelas em viewports `< 768px` garantindo ergonomia de toque (alvos mínimos de `40px`–`44px`).

---

## 5. Métricas de Sucesso (Como Medir a Evolução)

| Métrica | Meta Esperada |
| :--- | :--- |
| **Tempo médio para criar e publicar uma postagem** | Redução de 25% a 35% com layout 2 colunas + barra fixa. |
| **Taxa de devolução na Fila de Revisão** | Redução de devoluções por falta de capa/resumo/tags via checklist pré-envio. |
| **Conformidade de Acessibilidade (Lighthouse / axe)** | Score ≥ 95 em Acessibilidade (contraste AA e navegação por teclado). |
| **Cliques médios para localizar registros antigos** | Redução com `Ctrl + K` e seletor de itens por página (`10` / `25`). |
