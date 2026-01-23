# Data model (draft)

## Core tables
- users
  - id, email, hashed_password, full_name, title, role, is_active, created_at, updated_at
- cad_empreendimento
  - id, nome, codigo, cnpj, endereco, municipio, uf, status, created_at, updated_at
- cad_condicionante
  - id, empreendimento_id, titulo, descricao, fase_cond, vencimento_cond, status_cond, created_at, updated_at
- protocolo
  - id, condicionante_id, tipo, data_protocolo, arquivo_url, created_at

## Monitoring and parameters
- aspecto_amb
  - id, nome, descricao
- ponto_de_coleta
  - id, empreendimento_id, codigo, descricao, frequencia_coleta, periodicidade_relatorio, latitude, longitude
- cad_parametro
  - id, nome, unidade, limite_min, limite_max, descricao
- reg_parametro
  - id, parametro_id, ponto_id, limite_min, limite_max

## Action plans
- plan_acao
  - id, condicionante_id, responsavel_id, status_plan_acao, dt_ini_acao, dt_prev_acao, dt_fim_acao, descricao
- follow_up
  - id, plan_acao_id, descricao, created_at, created_by

## Laudos
- log_up_laudo
  - id, ponto_id, data_coleta, arquivo_url, created_at
- resultado_laudos
  - id, log_up_laudo_id, parametro_id, resultado, unidade, status, created_at
- justificativa
  - id, resultado_laudos_id, justificativa, status_jus, created_at, created_by

## Relationships
- cad_empreendimento 1..n cad_condicionante
- cad_empreendimento 1..n ponto_de_coleta
- cad_condicionante 1..n protocolo
- plan_acao n..1 cad_condicionante
- follow_up n..1 plan_acao
- resultado_laudos n..1 log_up_laudo
- justificativa n..1 resultado_laudos
