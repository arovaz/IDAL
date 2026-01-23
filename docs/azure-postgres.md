# Conexao com Azure PostgreSQL

## Requisitos
- Liberar o IP da maquina no firewall do Azure
- SSL obrigatorio

## Variaveis de ambiente
Defina `DATABASE_URL` no `backend/.env`:

postgresql+psycopg://USER:PASSWORD@HOST:5432/bd_idal?sslmode=require

Substitua:
- USER: usuario do banco
- PASSWORD: senha
- HOST: servidor do Azure

## Dependencias
Instale o driver:
- `psycopg[binary]==3.2.1`
