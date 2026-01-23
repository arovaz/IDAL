from datetime import datetime
import pytz
from airflow import DAG
from airflow.operators.python import PythonOperator

# Importa a função do script externo
from idal_ler_pdf import ler_pdf_sharepoint


# ===========================
# Argumentos padrão da DAG
# ===========================
default_args = {
    'owner': 'IDAL',
    'email': ['lorena.santiago@sete-sta.com.br'],
    'email_on_failure': True,
    'email_on_retry': False,
    'retries': 0,
    'retry_delay': False
}

# ===========================
# Criação da DAG
# ===========================
with DAG(
    dag_id='DAG_IDAL_Ler_PDF',
    default_args=default_args,
    description='Lê PDF do SharePoint e confirma sucesso no log.',
    schedule_interval=None,  # Execução manual
    start_date=datetime(2025, 10, 7, tzinfo=pytz.timezone('America/Sao_Paulo')),
    catchup=False
) as dag:

    t1 = PythonOperator(
        task_id="ler_pdf_sharepoint",
        python_callable=ler_pdf_sharepoint,
    )

    t1
