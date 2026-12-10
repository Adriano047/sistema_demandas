---
name: "NexoOps — Plataforma de Chamados"
description: "Sistema de design corporativo minimalista para gestão interna de chamados e serviços operacionais."
---

## Overview

NexoOps é uma plataforma SaaS de gerenciamento de chamados internos desenhada para substituir comunicações informais por um fluxo estruturado, rastreável e transparente entre solicitantes, gestores, técnicos e administradores.

A interface adota um estilo **Corporativo Minimalista**: superfícies claras e organizadas, hierarquia tipográfica precisa, indicadores semânticos de prioridade e status sem ruído visual, e uma paleta neutra ancorada pelo azul cobalto para ações principais. O foco é legibilidade, escaneabilidade rápida em tabelas e formulários objetivos.

## Colors

A paleta combina fundos neutros claros com o azul cobalto (`#0037B0` / `#1D4ED8`) como cor principal para ações e navegação ativa, além de tokens semânticos dedicados exclusivamente a status de chamados e níveis de prioridade (sucesso, alerta, informativo e crítico).

- **Primary:** Ações principais, botões primários, links ativos e destaque de seleção na barra lateral.
- **Secondary:** Elementos de apoio, filtros inativos, ícones secundários e metadados.
- **Status & Priority:** Cores semânticas usadas exclusivamente em badges de status (Aberto, Em Análise, Em Execução, Aguardando, Concluído, Encerrado) e prioridade (Baixa, Média, Alta, Crítica).

```yaml
colors:
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  info: "#0369A1"
  on-info: "#FFFFFF"
  info-container: "#E0F2FE"
  on-info-container: "#0C4A6E"
  light:
    primary: "#0037B0"
    on-primary: "#FFFFFF"
    primary-container: "#1D4ED8"
    on-primary-container: "#CAD3FF"
    secondary: "#515F74"
    on-secondary: "#FFFFFF"
    secondary-container: "#D5E3FC"
    on-secondary-container: "#57657A"
    tertiary: "#7F2500"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#A73400"
    on-tertiary-container: "#FFC9B7"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F8F9FF"
    on-background: "#0B1C30"
    surface: "#F8F9FF"
    surface-dim: "#CBDBF5"
    surface-bright: "#F8F9FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#EFF4FF"
    surface-container: "#E5EEFF"
    surface-container-high: "#DCE9FF"
    surface-container-highest: "#D3E4FE"
    on-surface: "#0B1C30"
    surface-variant: "#E0E1F4"
    on-surface-variant: "#434655"
    outline: "#747686"
    outline-variant: "#C4C5D7"
    inverse-surface: "#213145"
    inverse-on-surface: "#EAF1FF"
    inverse-primary: "#B7C4FF"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#B7C4FF"
    on-primary: "#002682"
    primary-container: "#1D4ED8"
    on-primary-container: "#CAD3FF"
    secondary: "#B9C7DF"
    on-secondary: "#233144"
    secondary-container: "#3C4A5E"
    on-secondary-container: "#ABB9D1"
    tertiary: "#FFB59C"
    on-tertiary: "#5C1900"
    tertiary-container: "#A73400"
    on-tertiary-container: "#FFC9B7"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#031427"
    on-background: "#D3E4FE"
    surface: "#031427"
    surface-dim: "#031427"
    surface-bright: "#2A3A4F"
    surface-container-lowest: "#000F21"
    surface-container-low: "#0B1C30"
    surface-container: "#102034"
    surface-container-high: "#1B2B3F"
    surface-container-highest: "#26364A"
    on-surface: "#D3E4FE"
    surface-variant: "#434655"
    on-surface-variant: "#C4C5D7"
    outline: "#8E90A0"
    outline-variant: "#434655"
    inverse-surface: "#D3E4FE"
    inverse-on-surface: "#213145"
    inverse-primary: "#2151DA"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

O sistema utiliza **Red Hat Display** para títulos e métricas principais, garantindo autoridade e clareza em cabeçalhos de página e KPIs. **Instrument Sans** é aplicada em todo o corpo de texto, tabelas, formulários e rótulos de interface por sua excelente legibilidade em telas densas. **Source Code Pro** é usada em códigos de protocolo (`CH-2026-0142`), prazos de SLA e identificadores técnicos com `tabular-nums`.

```yaml
typography:
  display-md:
    fontFamily: "Red Hat Display"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Red Hat Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Red Hat Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Red Hat Display"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Red Hat Display"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

A aplicação utiliza um **Shell Corporativo Responsivo** com barra lateral fixa (`256px`) em desktop (`lg:`) que se recolhe para um menu drawer em dispositivos móveis. A área principal segue um grid fluido de 12 colunas com espaçamento baseado em múltiplos de `4px` e `8px`.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

A hierarquia visual é construída principalmente por **camadas tonais e bordas sutis** (`1px` em `outline-variant`), evitando sombras pesadas ou gradientes. Cards e tabelas utilizam `surface-container-lowest` (`#FFFFFF`) sobre o fundo `surface` (`#F8F9FF`), com sombra ambiente ultraleve apenas em elementos elevados como modais e dropdowns.

## Shapes

Cantos suavemente arredondados transmitem profissionalismo sem rigidez excessiva: `12px` (`md`) para cards e painéis de formulário, `8px` (`DEFAULT`) para botões, inputs e itens de menu, e `9999px` (`full`) para badges de status e avatares.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Transições são rápidas e discretas, restritas a mudanças de cor, opacidade e transformações simples. Nenhuma animação decorativa em loop é utilizada.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tom de voz:** Claro, objetivo e operacional em Português Brasileiro (pt-BR). Ex.: "Abrir chamado", "Encaminhar para técnico", "Solicitar complementação".
- **Capitalização:** Sentence case em títulos, botões e cabeçalhos de tabela ("Chamados em andamento", "Nova solicitação").
- **Terminologia fixa:** Sempre usar "Chamado" (nunca "Ticket" ou "Ocorrência"), "Solicitante", "Gestor", "Técnico", "Setor" e "Prioridade".
- **Formatos:** Protocolos no padrão `CH-2026-XXXX`, datas no formato brasileiro `dd/mm/aaaa às HH:mm`, e contagens com `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
