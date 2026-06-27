import { useEffect, useState } from "react";
import "../src/styles/app.css";
import CodeForm from "./components/CodeForm";
import CodePreview from "./components/CodePreview";
import type {
  CodeType,
  LayoutType,
  SizeType,
  StockItem,
} from "./types/CodeTypes";

type Page = "dashboard" | "generator";

function App() {
  const [page, setPage] = useState<Page>("dashboard");

  const [codes, setCodes] = useState<string[]>([]);
  const [type, setType] = useState<CodeType>("barcode");
  const [layout, setLayout] = useState<LayoutType>("vertical");
  const [size, setSize] = useState<SizeType>("large");

  const [stock, setStock] = useState<StockItem[]>([]);

  // LOAD LOCALSTORAGE
  useEffect(() => {
    const saved = localStorage.getItem("stock");
    if (saved) setStock(JSON.parse(saved));
  }, []);

  // SAVE LOCALSTORAGE
  useEffect(() => {
    localStorage.setItem("stock", JSON.stringify(stock));
  }, [stock]);

  // ✅ FUNÇÃO CORRIGIDA (SISTEMA LIMPO)
  function handleGenerateCodes(list: string[]) {
    setCodes(list);

    const items: StockItem[] = list.map((c) => ({
      id: crypto.randomUUID(),
      code: c,
      type,
      createdAt: Date.now(),
    }));

    setStock((prev) => [...items, ...prev]);
  }

  function removeItem(id: string) {
    setStock((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <div className="app">
      <header>
        <h1>Sistema de Estoque Digital</h1>
        <p>Gerenciamento de códigos e controle de produtos</p>

        <div className="nav">
          <button onClick={() => setPage("dashboard")}>Dashboard</button>
          <button onClick={() => setPage("generator")}>Gerador</button>
        </div>
      </header>

      <main>
        {page === "dashboard" ? (
          <section className="dashboard">
            <div className="cards">
              <div className="card">
                <h3>Total de códigos</h3>
                <p>{stock.length}</p>
              </div>

              <div className="card">
                <h3>Barcodes</h3>
                <p>{stock.filter((s) => s.type === "barcode").length}</p>
              </div>

              <div className="card">
                <h3>QR Codes</h3>
                <p>{stock.filter((s) => s.type === "qrcode").length}</p>
              </div>
            </div>

            <div className="table">
              {stock.length === 0 ? (
                <p className="empty">Nenhum item no estoque</p>
              ) : (
                stock.map((item) => (
                  <div className="row" key={item.id}>
                    <div>
                      <strong>{item.code}</strong>
                      <small>
                        {item.type} •{" "}
                        {new Date(item.createdAt).toLocaleString()}
                      </small>
                    </div>

                    <button onClick={() => removeItem(item.id)}>
                      Remover
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        ) : (
          <>
            <CodeForm
              setCodes={handleGenerateCodes}
              type={type}
              setType={setType}
              layout={layout}
              setLayout={setLayout}
              size={size}
              setSize={setSize}
            />

            <CodePreview
              codes={codes}
              type={type}
              layout={layout}
              size={size}
            />
          </>
        )}
      </main>
      <button
  className="backToTop"
  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
>
  ↑ Topo
</button>
    </div>
  );
}

export default App;