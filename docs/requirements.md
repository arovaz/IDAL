# Requirements

## Problem
Environmental condicionantes are managed via spreadsheets and scattered documents, leading to missed deadlines, non-compliance, and slow decision making.

## Primary persona
- Name: Ana Clara, Environmental Manager
- Needs: compliance visibility, deadline control, faster analysis of laudos, organized action plans

## Functional requirements
### Level 1 - Foundation
- Auth: email/password login; Microsoft SSO placeholder
- Cadastros: cad_empreendimento, basic user profile
- Condicionantes list with vencimento_cond and status
- Basic file upload for condicionantes (generic documents)

### Level 2 - Core
- Full cadastros: aspecto_amb, ponto_de_coleta, cad_parametro, cad_transportadora
- Visual/email alerts for approaching vencimento_cond
- Robust search/filter of cad_condicionante and protocolos
- Planos de acao with responsavel, status_plan_acao, dt_ini_acao, dt_prev_acao
- Relationships between condicionantes, empreendimentos, pontos, parametros

### Level 3 - Experience
- Upload and processing of laudos (PDF/Excel)
- Extract resultado_laudos and compare to cad_parametro/reg_parametro
- Auto-create justificativas for out-of-range results
- Follow-up history for plan_acao
- Summary dashboard with key KPIs

### Level 4 - Advanced
- Automonitoring statistics based on periodicidade/frequencia
- Admin user/role management
- Custom alerts per empreendimento/condicionante
- Audit history for critical changes

### Level 5 - Optimization
- External integrations via API
- Custom dashboards and reports
- Performance improvements for large data sets
- Library of best-practice action plans and justifications

## Non-functional requirements
- Security: least-privilege access, audit logs for critical changes
- Reliability: background jobs for heavy processing (laudos)
- Observability: structured logs and error reporting
- Compliance: data retention and traceability for uploads

## Success criteria
- Reduced fines from non-compliance
- 70% active use in month 1
- 90% accuracy on laudo out-of-range detection
- Faster response to non-compliance and justification flow
