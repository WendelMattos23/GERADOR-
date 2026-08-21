import { useState } from "react";
import * as XLSX from "xlsx";

import type { StockItem } from "../types/CodeTypes";

type Props = {
  onImport: (items: StockItem[]) => void;
};

export default function ExcelImport({
  onImport,
}: Props) {
  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  /*
   * ==============================
   * NORMALIZAR DATA
   * ==============================
   */

  function normalizarData(
    valor: unknown
  ): string | null {

    if (
      valor === null ||
      valor === undefined ||
      valor === ""
    ) {
      return null;
    }

    /*
     * DATE
     */

    if (
      valor instanceof Date &&
      !isNaN(valor.getTime())
    ) {
      const dia =
        String(
          valor.getDate()
        ).padStart(2, "0");

      const mes =
        String(
          valor.getMonth() + 1
        ).padStart(2, "0");

      const ano =
        valor.getFullYear();

      return `${dia}/${mes}/${ano}`;
    }

    /*
     * NÚMERO SERIAL DO EXCEL
     */

    if (
      typeof valor === "number"
    ) {
      const data =
        XLSX.SSF.parse_date_code(
          valor
        );

      if (data) {
        const dia =
          String(data.d).padStart(
            2,
            "0"
          );

        const mes =
          String(data.m).padStart(
            2,
            "0"
          );

        return `${dia}/${mes}/${data.y}`;
      }
    }

    /*
     * TEXTO
     */

    const texto =
      String(valor).trim();

    if (!texto) {
      return null;
    }

    /*
     * DD/MM/YYYY
     */

    const matchBR =
      texto.match(
        /^(\d{1,2})\/(\d{1,2})\/(\d{4})/
      );

    if (matchBR) {

      const dia =
        matchBR[1].padStart(
          2,
          "0"
        );

      const mes =
        matchBR[2].padStart(
          2,
          "0"
        );

      const ano =
        matchBR[3];

      return `${dia}/${mes}/${ano}`;
    }

    /*
     * YYYY-MM-DD
     */

    const matchISO =
      texto.match(
        /^(\d{4})-(\d{1,2})-(\d{1,2})/
      );

    if (matchISO) {

      const ano =
        matchISO[1];

      const mes =
        matchISO[2].padStart(
          2,
          "0"
        );

      const dia =
        matchISO[3].padStart(
          2,
          "0"
        );

      return `${dia}/${mes}/${ano}`;
    }

    return null;
  }

  /*
   * ==============================
   * DATA DE HOJE
   * ==============================
   */

  function dataHoje(): string {

    const hoje =
      new Date();

    const dia =
      String(
        hoje.getDate()
      ).padStart(2, "0");

    const mes =
      String(
        hoje.getMonth() + 1
      ).padStart(2, "0");

    const ano =
      hoje.getFullYear();

    return `${dia}/${mes}/${ano}`;
  }

  /*
   * ==============================
   * IMPORTAR
   * ==============================
   */

  function importarArquivo(
    event: React.ChangeEvent<HTMLInputElement>
  ) {

    const file =
      event.target.files?.[0];

    if (!file) return;

    setLoading(true);
    setMessage("");

    const reader =
      new FileReader();

    reader.onload = (e) => {

      try {

        const data =
          e.target?.result;

        if (!data) {
          throw new Error(
            "Não foi possível ler o arquivo."
          );
        }

        const workbook =
          XLSX.read(data, {
            type: "array",
            cellDates: true,
          });

        /*
         * PRIMEIRA ABA
         */

        const sheetName =
          workbook.SheetNames[0];

        if (!sheetName) {
          throw new Error(
            "A planilha não possui abas."
          );
        }

        const sheet =
          workbook.Sheets[
            sheetName
          ];

        /*
         * TRANSFORMAR EM ARRAY
         */

        const rows =
          XLSX.utils.sheet_to_json<
            unknown[]
          >(sheet, {
            header: 1,
            defval: "",
          });

        /*
         * COLUNAS
         *
         * A = 0 = AWB
         * L = 11 = MOTORISTA
         * N = 13 = DATA
         */

        const AWB_INDEX = 0;
        const DRIVER_INDEX = 11;
        const DATE_INDEX = 13;

        /*
         * HOJE
         */

        const hoje =
          dataHoje();

        /*
         * RESULTADO
         */

        const items: StockItem[] =
          [];

        /*
         * CONTADORES
         */

        let ignoradosHoje = 0;
        let ignoradosSemData = 0;
        let ignoradosSemMotorista = 0;
        let ignoradosSemAWB = 0;
        let duplicados = 0;

        /*
         * EVITAR AWB DUPLICADA
         */

        const codigos =
          new Set<string>();

        /*
         * PROCESSAR LINHAS
         */

        rows.forEach(
          (row, index) => {

            /*
             * Pular cabeçalho
             */

            if (index < 2) {
              return;
            }

            const awb =
              String(
                row[AWB_INDEX] ?? ""
              ).trim();

            const driver =
              String(
                row[DRIVER_INDEX] ?? ""
              ).trim();

            const dataPacote =
              normalizarData(
                row[DATE_INDEX]
              );

            /*
             * SEM AWB
             */

            if (!awb) {
              ignoradosSemAWB++;
              return;
            }

            /*
             * SEM MOTORISTA
             */

            if (!driver) {
              ignoradosSemMotorista++;
              return;
            }

            /*
             * SEM DATA
             */

            if (!dataPacote) {
              ignoradosSemData++;
              return;
            }

            /*
             * ==================================
             * REGRA PRINCIPAL
             * ==================================
             *
             * Tudo que for de HOJE é ignorado.
             *
             * Exemplo:
             *
             * Hoje = 21/08/2026
             *
             * 20/08 → ENTRA
             * 19/08 → ENTRA
             * 21/08 → NÃO ENTRA
             */

            if (
              dataPacote === hoje
            ) {
              ignoradosHoje++;
              return;
            }

            /*
             * DUPLICADO
             */

            if (
              codigos.has(awb)
            ) {
              duplicados++;
              return;
            }

            codigos.add(awb);

            /*
             * ADICIONAR
             */

            items.push({
              id:
                crypto.randomUUID(),

              code: awb,

              type: "qrcode",

              driver: driver,

              createdAt:
                Date.now(),
            });

          }
        );

        /*
         * ENVIAR PARA O APP
         */

        onImport(items);

        /*
         * MENSAGEM
         */

        setMessage(
          `Importados ${items.length} pacotes antigos. ` +
          `${ignoradosHoje} pacotes de hoje (${hoje}) foram ignorados.` +
          (duplicados > 0
            ? ` ${duplicados} duplicados foram ignorados.`
            : "")
        );

      } catch (error) {

        console.error(
          "Erro ao importar:",
          error
        );

        setMessage(
          "Erro ao importar a planilha. Verifique o arquivo."
        );

      } finally {

        setLoading(false);

      }

    };

    reader.onerror = () => {

      setLoading(false);

      setMessage(
        "Erro ao ler o arquivo."
      );

    };

    reader.readAsArrayBuffer(
      file
    );

    /*
     * Permite selecionar
     * o mesmo arquivo novamente.
     */

    event.target.value = "";
  }

  /*
   * ==============================
   * INTERFACE
   * ==============================
   */

  return (
    <section className="panel excelImport">

      <h2>
        Importar planilha
      </h2>

      <p>
        A planilha deve possuir:
      </p>

      <p>
        <strong>A</strong>
        {" → "}
        AWB
      </p>

      <p>
        <strong>L</strong>
        {" → "}
        Motorista
      </p>

      <p>
        <strong>N</strong>
        {" → "}
        Data
      </p>

      <p
        style={{
          marginTop: "10px",
          color: "#00ffb3",
        }}
      >
        Pacotes da data de hoje
        serão automaticamente
        ignorados.
      </p>

      <label
        htmlFor="excelFile"
        className="primary"
        style={{
          display: "block",
          textAlign: "center",
          cursor: loading
            ? "not-allowed"
            : "pointer",
          padding: "13px",
          borderRadius: "12px",
          marginTop: "16px",
        }}
      >
        {loading
          ? "Importando..."
          : "Selecionar planilha"}
      </label>

      <input
        id="excelFile"
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={
          importarArquivo
        }
        disabled={loading}
        style={{
          display: "none",
        }}
      />

      {message && (

        <p className="importMessage">
          {message}
        </p>

      )}

    </section>
  );
}