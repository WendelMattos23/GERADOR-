import { useState } from "react";
import type {
  CodeType,
  LayoutType,
  SizeType,
} from "../types/CodeTypes";

type Props = {
  setCodes: (codes: string[]) => void;
  type: CodeType;
  setType: React.Dispatch<React.SetStateAction<CodeType>>;
  layout: LayoutType;
  setLayout: React.Dispatch<React.SetStateAction<LayoutType>>;
  size: SizeType;
  setSize: React.Dispatch<React.SetStateAction<SizeType>>;
};

export default function CodeForm({
  setCodes,
  type,
  setType,
  layout,
  setLayout,
  size,
  setSize,
}: Props) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  function gerarCodigos() {
    if (!text.trim()) return;

    setLoading(true);

    setTimeout(() => {
      const lista = text
        .split(/[\n,; ]+/)
        .map((item) => item.trim())
        .filter(Boolean);

      const unique = [...new Set(lista)];

      setCodes(unique);

      setLoading(false);
    }, 500);
  }

  function limparTudo() {
    setText("");
    setCodes([]);
  }

  return (
    <section className="panel">
      <h2>Gerador manual</h2>

      <label>Tipo</label>

      <select
        value={type}
        onChange={(e) =>
          setType(e.target.value as CodeType)
        }
      >
        <option value="barcode">
          Código de Barras
        </option>

        <option value="qrcode">
          QR Code
        </option>
      </select>

      <label>Layout</label>

      <select
        value={layout}
        onChange={(e) =>
          setLayout(e.target.value as LayoutType)
        }
      >
        <option value="vertical">
          Lista
        </option>

        <option value="grid">
          Grade
        </option>
      </select>

      <label>Tamanho</label>

      <select
        value={size}
        onChange={(e) =>
          setSize(e.target.value as SizeType)
        }
      >
        <option value="normal">
          Normal
        </option>

        <option value="large">
          Grande
        </option>

        <option value="extra">
          Extra
        </option>
      </select>

      <label>
        Códigos ({text.length} chars)
      </label>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Cole códigos aqui..."
      />

      <button
        onClick={gerarCodigos}
        className="primary"
        disabled={loading}
      >
        {loading
          ? "Gerando..."
          : "Gerar códigos"}
      </button>

      <button
        onClick={limparTudo}
        className="secondary"
      >
        Limpar
      </button>
    </section>
  );
}