import { useEffect, useMemo, useState } from "react";
import "./styles/app.css";

import CodeForm from "./components/CodeForm";
import CodePreview from "./components/CodePreview";
import ExcelImport from "./components/ExcelImport";
import DriverList from "./components/DriverList";
import DriverCodes from "./components/DriverCodes";

import type {
  CodeType,
  LayoutType,
  SizeType,
  StockItem,
} from "./types/CodeTypes";

type Page = "dashboard" | "generator" | "drivers";

function App() {
  const [page, setPage] = useState<Page>("dashboard");

  const [codes, setCodes] = useState<string[]>([]);

  const [type, setType] =
    useState<CodeType>("barcode");

  const [layout, setLayout] =
    useState<LayoutType>("vertical");

  const [size, setSize] =
    useState<SizeType>("large");

  const [stock, setStock] =
    useState<StockItem[]>([]);

  const [selectedDriver, setSelectedDriver] =
    useState<string | null>(null);

  const [completedDrivers, setCompletedDrivers] =
    useState<string[]>([]);

  /*
   * ==============================
   * CARREGAR ESTOQUE
   * ==============================
   */

  useEffect(() => {
    try {
      const saved = localStorage.getItem("stock");

      if (!saved) return;

      const parsed = JSON.parse(saved) as StockItem[];

      const compatible = parsed.map((item) => ({
        ...item,
        driver:
          item.driver || "Sem motorista",
      }));

      setStock(compatible);
    } catch (error) {
      console.error(
        "Erro ao carregar estoque:",
        error
      );
    }
  }, []);

  /*
   * ==============================
   * CARREGAR MOTORISTAS CONCLUÍDOS
   * ==============================
   */

  useEffect(() => {
    try {
      const saved =
        localStorage.getItem(
          "completedDrivers"
        );

      if (!saved) return;

      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed)) {
        setCompletedDrivers(parsed);
      }
    } catch (error) {
      console.error(
        "Erro ao carregar motoristas concluídos:",
        error
      );
    }
  }, []);

  /*
   * ==============================
   * SALVAR ESTOQUE
   * ==============================
   */

  useEffect(() => {
    localStorage.setItem(
      "stock",
      JSON.stringify(stock)
    );
  }, [stock]);

  /*
   * ==============================
   * SALVAR MOTORISTAS CONCLUÍDOS
   * ==============================
   */

  useEffect(() => {
    localStorage.setItem(
      "completedDrivers",
      JSON.stringify(
        completedDrivers
      )
    );
  }, [completedDrivers]);

  /*
   * ==============================
   * GERADOR MANUAL
   * ==============================
   */

  function handleGenerateCodes(
    list: string[]
  ) {
    setCodes(list);

    const items: StockItem[] =
      list.map((code) => ({
        id: crypto.randomUUID(),
        code,
        type,
        driver: "Manual",
        createdAt: Date.now(),
      }));

    setStock((prev) => [
      ...items,
      ...prev,
    ]);
  }

  /*
   * ==============================
   * IMPORTAR EXCEL
   * ==============================
   *
   * IMPORTANTE:
   * A importação SUBSTITUI o estoque
   * anterior.
   *
   * Isso evita que pacotes de uma
   * importação antiga continuem
   * aparecendo.
   */

  function handleImportExcel(
    items: StockItem[]
  ) {
    setStock(items);

    setCodes([]);

    /*
     * Toda nova importação começa
     * uma nova conferência.
     */
    setCompletedDrivers([]);

    setSelectedDriver(null);

    setPage("drivers");
  }

  /*
   * ==============================
   * REMOVER ITEM
   * ==============================
   */

  function removeItem(id: string) {
    setStock((prev) =>
      prev.filter(
        (item) =>
          item.id !== id
      )
    );
  }

  /*
   * ==============================
   * LIMPAR ESTOQUE
   * ==============================
   */

  function clearStock() {
    const confirmDelete =
      window.confirm(
        "Tem certeza que deseja apagar todos os códigos e reiniciar os motoristas?"
      );

    if (!confirmDelete) return;

    setStock([]);
    setCodes([]);
    setSelectedDriver(null);
    setCompletedDrivers([]);

    localStorage.removeItem("stock");
    localStorage.removeItem(
      "completedDrivers"
    );
  }

  /*
   * ==============================
   * TODOS OS MOTORISTAS
   * ==============================
   */

  const allDrivers = useMemo(() => {
    return Array.from(
      new Set(
        stock
          .map(
            (item) =>
              item.driver
          )
          .filter(Boolean)
      )
    );
  }, [stock]);

  /*
   * ==============================
   * MOTORISTAS PENDENTES
   * ==============================
   */

  const drivers = useMemo(() => {
    return allDrivers.filter(
      (driver) =>
        !completedDrivers.includes(
          driver
        )
    );
  }, [
    allDrivers,
    completedDrivers,
  ]);

  /*
   * ==============================
   * FINALIZAR MOTORISTA
   * ==============================
   */

  function finishDriver(
    driver: string
  ) {
    setCompletedDrivers((prev) => {
      if (prev.includes(driver)) {
        return prev;
      }

      return [
        ...prev,
        driver,
      ];
    });

    setSelectedDriver(null);
  }

  /*
   * ==============================
   * TOTAIS
   * ==============================
   */

  const totalAWBs = stock.length;

  const totalQRCodes =
    stock.filter(
      (item) =>
        item.type === "qrcode"
    ).length;

  /*
   * ==============================
   * INTERFACE
   * ==============================
   */

  return (
    <div className="app">

      <header>

        <h1>
          Sistema de Estoque Digital
        </h1>

        <p>
          Gerenciamento de códigos e
          controle de produtos
        </p>

        <div className="nav">

          <button
            onClick={() =>
              setPage("dashboard")
            }
          >
            Dashboard
          </button>

          <button
            onClick={() =>
              setPage("generator")
            }
          >
            Gerador
          </button>

          <button
            onClick={() =>
              setPage("drivers")
            }
          >
            Motoristas
          </button>

        </div>

      </header>

      <main>

        {/* ====================== */}
        {/* DASHBOARD */}
        {/* ====================== */}

        {page === "dashboard" && (

          <section className="dashboard">

            <div className="cards">

              <div className="card">

                <h3>
                  Total de códigos
                </h3>

                <p>
                  {totalAWBs}
                </p>

              </div>

              <div className="card">

                <h3>
                  QR Codes
                </h3>

                <p>
                  {totalQRCodes}
                </p>

              </div>

              <div className="card">

                <h3>
                  Motoristas pendentes
                </h3>

                <p>
                  {drivers.length}
                </p>

              </div>

            </div>

            <ExcelImport
              onImport={
                handleImportExcel
              }
            />

            <div className="dashboardActions">

              <button
                className="primary"
                onClick={() =>
                  setPage("drivers")
                }
              >
                Ver motoristas
              </button>

              <button
                className="secondary danger"
                onClick={clearStock}
              >
                Limpar estoque
              </button>

            </div>

            <div className="table">

              {stock.length === 0 ? (

                <p className="empty">
                  Nenhum item no estoque
                </p>

              ) : (

                stock
                  .slice(0, 50)
                  .map((item) => (

                    <div
                      className="row"
                      key={item.id}
                    >

                      <div>

                        <strong>
                          {item.code}
                        </strong>

                        <small>
                          {item.driver}
                          {" • "}
                          {item.type}
                          {" • "}
                          {new Date(
                            item.createdAt
                          ).toLocaleString()}
                        </small>

                      </div>

                      <button
                        onClick={() =>
                          removeItem(
                            item.id
                          )
                        }
                      >
                        Remover
                      </button>

                    </div>

                  ))

              )}

              {stock.length > 50 && (

                <p className="empty">
                  Mostrando os primeiros
                  50 registros.
                </p>

              )}

            </div>

          </section>

        )}

        {/* ====================== */}
        {/* GERADOR */}
        {/* ====================== */}

        {page === "generator" && (

          <>

            <CodeForm
              setCodes={
                handleGenerateCodes
              }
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

        {/* ====================== */}
        {/* MOTORISTAS */}
        {/* ====================== */}

        {page === "drivers" && (

          <>

            {selectedDriver !== null ? (

              <DriverCodes
                driver={selectedDriver}
                stock={stock}
                size={size}

                onBack={() =>
                  setSelectedDriver(null)
                }

                onFinish={() =>
                  finishDriver(
                    selectedDriver
                  )
                }
              />

            ) : (

              <>

                <ExcelImport
                  onImport={
                    handleImportExcel
                  }
                />

                <DriverList
                  stock={stock}
                  completedDrivers={
                    completedDrivers
                  }
                  onSelectDriver={(
                    driver
                  ) =>
                    setSelectedDriver(
                      driver
                    )
                  }
                />

              </>

            )}

          </>

        )}

      </main>

      <button
        className="backToTop"
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: "smooth",
          })
        }
      >
        ↑ Topo
      </button>

    </div>
  );
}

export default App;