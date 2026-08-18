import { useRef, useState } from "react";
import * as XLSX from "xlsx";
import type { StockItem } from "../types/CodeTypes";

type Props = {
  onImport: (items: StockItem[]) => void;
};

export default function ExcelImport({ onImport }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function abrirArquivo() {
    inputRef.current?.click();
  }

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    setLoading(true);
    setMessage("");

    try {
      const data = await file.arrayBuffer();

      const workbook = XLSX.read(data, {
        type: "array",
      });

      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];

      const rows = XLSX.utils.sheet_to_json<unknown[]>(firstSheet, {
        header: 1,
        defval: "",
      });

      const items: StockItem[] = [];
      const duplicadas = new Set<string>();

      /*
       * COLUNA A = índice 0
       * COLUNA L = índice 11
       */

      rows.forEach((row, index) => {
        if (!Array.isArray(row)) return;

        const awb = String(row[0] ?? "").trim();
        const driver = String(row[11] ?? "").trim();

        // Ignora cabeçalho
        if (index === 0) {
          const primeiraColuna = awb.toLowerCase();

          if (
            primeiraColuna.includes("awb") ||
            primeiraColuna.includes("order") ||
            primeiraColuna.includes("pedido")
          ) {
            return;
          }
        }

        // Ignora linhas sem AWB
        if (!awb) return;

        // Se não houver motorista, não adiciona
        if (!driver) return;

        // Chave para evitar duplicidade
        const key = `${driver.toLowerCase()}|${awb}`;

        if (duplicadas.has(key)) return;

        duplicadas.add(key);

        items.push({
          id: crypto.randomUUID(),
          code: awb,
          type: "qrcode",
          driver,
          createdAt: Date.now(),
        });
      });

      if (items.length === 0) {
        setMessage(
          "Nenhum registro válido foi encontrado. Verifique se a AWB está na coluna A e o motorista na coluna L."
        );
        return;
      }

      onImport(items);

      const motoristas = new Set(items.map((item) => item.driver));

      setMessage(
        `${items.length} AWBs importadas de ${motoristas.size} motoristas.`
      );
    } catch (error) {
      console.error(error);

      setMessage(
        "Erro ao ler a planilha. Verifique se o arquivo é XLSX, XLS ou CSV."
      );
    } finally {
      setLoading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  return (
    <section className="panel excelImport">
      <h2>Importar planilha</h2>

      <p>
        A planilha deve possuir a <strong>AWB na coluna A</strong> e o{" "}
        <strong>nome do motorista na coluna L</strong>.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={handleFile}
        style={{ display: "none" }}
      />

      <button
        className="primary"
        onClick={abrirArquivo}
        disabled={loading}
      >
        {loading ? "Lendo planilha..." : "Selecionar planilha"}
      </button>

      {message && <p className="importMessage">{message}</p>}
    </section>
  );
}