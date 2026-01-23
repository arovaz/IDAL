def ler_pdf_sharepoint():
    """
    Lê todos os PDFs (laudo da Akvos) em uma pasta do SharePoint, extrai:
      - UID único (SHA-256)
      - Metadados do nome do arquivo
      - Parâmetros e resultados internos (ignorando rodapé)
    Atualiza:
      - UIDs_extraidos.xlsx → controle de duplicidade
      - Resultado_Laudos.xlsx → metadados + resultados analíticos
    """
    from office365.sharepoint.client_context import ClientContext
    from office365.runtime.auth.client_credential import ClientCredential
    from airflow.hooks.base import BaseHook
    import fitz
    import io
    import hashlib
    import pandas as pd
    from tempfile import NamedTemporaryFile
    import re
    from datetime import datetime

    # ============================================
    # Conexão com SharePoint
    # ============================================
    def _sp_ctx(conn_id: str = "sharepoint_default"):
        conn = BaseHook.get_connection(conn_id)
        site_url = conn.host.rstrip("/") + "/sites/EquipedeCinciadeDados-Negcios"
        extra = conn.extra_dejson or {}
        client_id = extra.get("client_id")
        client_secret = extra.get("client_secret")
        if not client_id or not client_secret:
            raise RuntimeError(f"Conn '{conn_id}' sem client_id/client_secret em Extras.")
        ctx = ClientContext(site_url).with_credentials(ClientCredential(client_id, client_secret))
        ctx.load(ctx.web)
        ctx.execute_query()
        return ctx

    # ============================================
    # Calcula hash SHA-256 (UID único)
    # ============================================
    def calcular_hash_stream(stream, chunk_size=65536):
        pos = stream.tell()
        stream.seek(0)
        h = hashlib.sha256()
        for bloco in iter(lambda: stream.read(chunk_size), b""):
            h.update(bloco)
        digest = h.hexdigest()
        stream.seek(pos)
        return digest

    # ============================================
    # Extrai metadados do nome do arquivo
    # ============================================
    def extrair_metadados(nome_arquivo):
        """
        Esperado: CC01_Ponto02_AspAmb05_2025-10-05_Laudo1234.pdf
        """
        base = nome_arquivo.replace(".pdf", "").replace(".PDF", "")
        partes = base.split("_")
        meta = {"Arquivo": nome_arquivo, "Erro": ""}

        try:
            meta["CC"] = next((p for p in partes if p.startswith("CC")), None)
            meta["Ponto"] = next((p for p in partes if p.lower().startswith("ponto")), None)
            meta["Aspecto_Ambiental"] = next((p for p in partes if "aspamb" in p.lower()), None)
            meta["Data_Coleta"] = next((p for p in partes if re.match(r"\d{4}-\d{2}-\d{2}", p)), None)
            meta["Numero_Laudo"] = next((p for p in partes if re.search(r"[Ll]audo\d+", p)), None)

            faltando = [k for k in ["CC", "Ponto", "Aspecto_Ambiental", "Data_Coleta", "Numero_Laudo"]
                        if not meta.get(k)]
            if faltando:
                meta["Erro"] = f"Metadados ausentes: {', '.join(faltando)}"

            if meta["Data_Coleta"]:
                try:
                    meta["Data_Coleta"] = datetime.strptime(meta["Data_Coleta"], "%Y-%m-%d").date()
                except Exception:
                    meta["Erro"] += " | Data inválida"
        except Exception as e:
            meta["Erro"] = f"Falha ao extrair metadados: {e}"

        return meta

    # ============================================
    # Extrai parâmetros e resultados internos (sem rodapé)
    # ============================================
    def extrair_dados_internos(buffer):
        """
        Extrai:
        - Coordenadas Geográficas (ex.: -43,41455, -20,23332)
        - Matriz (Natureza da amostra) → ex: 'solo', 'água', etc.
        - Tabela de Ensaios: Parametro, Unidade, Resultado
        Regras:
        - Usa page.find_tables() para respeitar colunas reais
        - Ignora rodapé (Laboratório/ISO/Página/etc.)
        Retorna:
        {"Coordenadas": str|None, "Matriz": str|None, "Resultados": [{"Parametro","Unidade","Resultado"}, ...]}
        """
        import fitz, re

        def _parece_rodape(txt: str) -> bool:
            return bool(re.search(
                r"(Laborat[oó]rio|ISO\s*17025|RMMG|akvos|www\.|Página|Relat[oó]rio\s+válido)",
                txt, re.IGNORECASE
            ))

        def _normaliza(s: str) -> str:
            return re.sub(r"\s+", " ", s or "").strip()

        buffer.seek(0)
        resultados = []
        texto_total = []
        matriz = None
        coordenadas = None

        with fitz.open(stream=buffer, filetype="pdf") as doc:
            for page in doc:
                # Texto linear (sem rodapé)
                blocks = page.get_text("blocks")
                blocks = [b for b in blocks if not _parece_rodape(b[4])]
                texto_total.extend(_normaliza(b[4]) for b in blocks if _normaliza(b[4]))

                # Tabelas
                try:
                    tables = page.find_tables()
                except Exception:
                    tables = []

                for tb in tables:
                    if tb.row_count < 2 or tb.col_count < 2:
                        continue

                    header_cells = [_normaliza(c) for c in tb.extract()[0]]
                    hdr_join = " ".join(header_cells).lower()

                    if not (("ensaio" in hdr_join or "ensaios" in hdr_join) and
                            ("unidade" in hdr_join or "resultado" in hdr_join)):
                        continue

                    def _idx(col_names):
                        for i, h in enumerate(header_cells):
                            if any(n in h.lower() for n in col_names):
                                return i
                        return None

                    idx_param   = _idx(["ensaio", "ensaios", "parâmetro", "parametro"])
                    idx_unidade = _idx(["unidade", "und"])
                    idx_result  = _idx(["resultado", "result", "valor"])

                    if idx_param is None or idx_result is None:
                        continue

                    for row in tb.extract()[1:]:
                        cells = [_normaliza(c) for c in row]
                        if not any(cells):
                            continue
                        parametro = cells[idx_param] if idx_param < len(cells) else ""
                        unidade   = cells[idx_unidade] if idx_unidade is not None and idx_unidade < len(cells) else ""
                        resultado = cells[idx_result] if idx_result < len(cells) else ""

                        if not parametro:
                            continue
                        if _parece_rodape(parametro) or _parece_rodape(resultado):
                            continue

                        resultados.append({
                            "Parametro": parametro,
                            "Unidade": unidade or None,
                            "Resultado": resultado or None,
                        })

        # ===============================
        # Pós-processamento textual
        # ===============================
        texto_total_str = "\n".join(texto_total)
        linhas = [l.strip() for l in texto_total_str.splitlines() if l.strip()]

        
        # === Captura Data e Hora da Emissão do Relatório ===
        data_emissao = None

        padrao_data = re.search(
            r"(?:Emiss[aã]o\s*(?:do\s+relat[oó]rio)?|Emiss[aã]o\s+Relat[oó]rio|Data\s+de\s+emiss[aã]o|Emitido\s+em)"
            r"[:\s\-–]+(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}(?:\s+\d{2}:\d{2}:\d{2})?)",
            texto_total_str,
            re.IGNORECASE
        )

        if padrao_data:
            data_raw = padrao_data.group(1).strip()
            try:
                # tenta converter data + hora (15/07/2024 20:59:02)
                data_emissao = datetime.strptime(data_raw, "%d/%m/%Y %H:%M:%S")
            except Exception:
                try:
                    # tenta converter apenas data (15/07/2024)
                    data_emissao = datetime.strptime(data_raw, "%d/%m/%Y").date()
                except Exception:
                    try:
                        # tenta formato ISO (2024-07-15)
                        data_emissao = datetime.strptime(data_raw, "%Y-%m-%d").date()
                    except Exception:
                        data_emissao = data_raw  # mantém texto original se não converter

        # === Captura Coordenadas Geográficas ===
        coord_match = re.search(
            r"(-?\d{1,3}[.,]\d{3,6})\s*[,; ]+\s*(-?\d{1,3}[.,]\d{3,6})",
            texto_total_str
        )
        if coord_match:
            coordenadas = f"{coord_match.group(1)}, {coord_match.group(2)}"

        # === Captura Matriz (Natureza da amostra) ===
        def _eh_matriz_valor(s: str) -> bool:
            if not s:
                return False
            if any(ch.isdigit() for ch in s):
                return False
            if any(ch in ",.;:/\\|_-@" for ch in s):
                return False
            cabecas = ("procedência", "procedencia", "data", "emissão", "emissao",
                       "coordenadas", "código", "codigo", "identificação", "identificacao",
                       "ponto", "endereço", "endereco", "cliente")
            if any(s.lower().startswith(h) for h in cabecas):
                return False
            return 2 <= len(s) <= 40

        # 1) Linha anterior a "Procedência"
        idx_proc = next((i for i, l in enumerate(linhas) if l.lower().startswith("proced")), None)
        if idx_proc is not None:
            janela = [linhas[j] for j in range(max(0, idx_proc - 3), idx_proc)]
            candidatos = [l for l in reversed(janela) if _eh_matriz_valor(l)]
            if candidatos:
                matriz = candidatos[0]

        # 2) Após o rótulo "Matriz (Natureza da amostra)"
        if not matriz:
            padrao_rotulo = re.search(
                r"[Mm]atriz\s*\(?(?:[Nn]atureza\s+da\s+[Aa]mostra)?\)?\s*[:\-–]?\s*(.+)",
                texto_total_str
            )
            if padrao_rotulo:
                cand = padrao_rotulo.group(1).split("\n")[0].strip()
                if _eh_matriz_valor(cand):
                    matriz = cand

        # 3) Fallback: palavras típicas
        if not matriz:
            palavras_tipicas = {
                "solo", "água", "agua", "efluente", "lodo", "sedimento",
                "água subterrânea", "agua subterranea", "água superficial", "agua superficial",
                "água potável", "agua potavel", "resíduo", "residuo"
            }
            for l in linhas:
                l_clean = l.lower()
                if _eh_matriz_valor(l):
                    if l_clean in palavras_tipicas or any(p in l_clean for p in palavras_tipicas):
                        matriz = l
                        break

        return {"Coordenadas": coordenadas, "Matriz": matriz, "Data_Emissao": data_emissao, "Resultados": resultados}


    # ============================================
    # Caminhos SharePoint
    # ============================================
    folder_path = "/sites/EquipedeCinciadeDados-Negcios/Documentos%20Compartilhados/Testes/IDAL"
    output_folder_path = "/sites/EquipedeCinciadeDados-Negcios/Documentos%20Compartilhados/Testes/IDAL/resultados_laudos"
    resultado_filename = "Resultado_Laudos.xlsx"
    uids_filename = "UIDs_extraidos.xlsx"

    try:
        ctx = _sp_ctx()

        # ============================================
        # Carrega repositórios existentes
        # ============================================
        def carregar_excel(caminho, colunas):
            try:
                repo_file = ctx.web.get_file_by_server_relative_url(caminho)
                temp_file = NamedTemporaryFile(delete=False, suffix=".xlsx")
                repo_file.download(temp_file)
                ctx.execute_query()
                return pd.read_excel(temp_file.name)
            except Exception:
                return pd.DataFrame(columns=colunas)

        uids_df = carregar_excel(
            f"{output_folder_path}/{uids_filename}",
            ["UID_SHA256", "Arquivo", "Data_Processamento"]
        )
        
        resultado_df = carregar_excel(
            f"{output_folder_path}/{resultado_filename}",
            [
                "Arquivo", "CC", "Ponto", "Aspecto_Ambiental", "Data_Coleta",
                "Numero_Laudo", "Matriz", "Coordenadas", "Parametro", "Unidade",
                "Resultado", "Data_Emissao", "UID_SHA256", "UID_Curto",
                "Data_Processamento", "Erro"
            ]
        )


        uids_existentes = set(uids_df["UID_SHA256"].astype(str))

        # ============================================
        # Lê PDFs da pasta principal
        # ============================================
        folder = ctx.web.get_folder_by_server_relative_url(folder_path)
        files = folder.files
        ctx.load(files)
        ctx.execute_query()

        total_pdfs = novos_pdfs = 0
        novos_resultados = []

        for file in files:
            nome = file.properties.get("Name", "")
            if not nome.lower().endswith(".pdf"):
                continue

            total_pdfs += 1
            print(f"\n Lendo arquivo: {nome}")

            try:
                buffer = io.BytesIO()
                file.download(buffer)
                ctx.execute_query()
                buffer.seek(0)

                uid_sha256 = calcular_hash_stream(buffer)
                uid_curto = uid_sha256[:12]

                if uid_sha256 in uids_existentes:
                    print(f"Duplicidade detectada — UID {uid_curto} já existente.")
                    continue

                meta = extrair_metadados(nome)
                internos = extrair_dados_internos(buffer)

                for r in internos["Resultados"]:
                    registro = {
                        **meta,
                        "Matriz": internos.get("Matriz"),
                        "Coordenadas": internos.get("Coordenadas"),
                        "Parametro": r.get("Parametro"),
                        "Unidade": r.get("Unidade"),
                        "Resultado": r.get("Resultado"),
                        "Data_Emissao": internos.get("Data_Emissao"),
                        "UID_SHA256": uid_sha256,
                        "UID_Curto": uid_curto,
                        "Data_Processamento": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                    }
                    novos_resultados.append(registro)

                uids_df.loc[len(uids_df)] = {
                    "UID_SHA256": uid_sha256,
                    "Arquivo": nome,
                    "Data_Processamento": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                }
                novos_pdfs += 1
                print(f" {len(internos['Resultados'])} parâmetros extraídos do laudo {internos.get('Numero_Laudo')}")

            except Exception as e:
                print(f"Erro ao processar '{nome}': {e}")

        # ============================================
        # Grava no SharePoint
        # ============================================
        if novos_pdfs > 0:
            resultado_df = pd.concat([resultado_df, pd.DataFrame(novos_resultados)], ignore_index=True)

            if "Parametro" in resultado_df.columns:
                resultado_df["Parametro"] = resultado_df["Parametro"].astype(str).str.upper().str.strip()

            temp_res = NamedTemporaryFile(delete=False, suffix=".xlsx")
            resultado_df.to_excel(temp_res.name, index=False)
            with open(temp_res.name, "rb") as data:
                folder_repo = ctx.web.get_folder_by_server_relative_url(output_folder_path)
                folder_repo.upload_file(resultado_filename, data)
                ctx.execute_query()

            temp_uid = NamedTemporaryFile(delete=False, suffix=".xlsx")
            uids_df.to_excel(temp_uid.name, index=False)
            with open(temp_uid.name, "rb") as data:
                folder_repo.upload_file(uids_filename, data)
                ctx.execute_query()

            print(f"\n Repositórios atualizados com {novos_pdfs} novos PDFs processados.")
        else:
            print("Nenhum novo PDF identificado. Nenhuma atualização feita.")

        print(f"\n Concluído: {total_pdfs} PDF(s) analisado(s) | {novos_pdfs} novos | {total_pdfs - novos_pdfs} duplicados")

    except Exception as e:
        print(f"Erro geral: {e}")
        raise
