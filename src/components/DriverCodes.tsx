import {
  useEffect,
  useRef,
  useState,
} from "react";

import QRCode from "qrcode";

import type {
  SizeType,
  StockItem,
} from "../types/CodeTypes";

type Props = {
  driver: string;

  stock: StockItem[];

  size: SizeType;

  onBack: () => void;

  onFinish: () => void;
};

function getConfig(
  size: SizeType
) {
  if (size === "extra") {
    return {
      qr: 240,
    };
  }

  if (size === "large") {
    return {
      qr: 180,
    };
  }

  return {
    qr: 140,
  };
}

export default function DriverCodes({
  driver,
  stock,
  size,
  onBack,
  onFinish,
}: Props) {

  const refs = useRef<
    (HTMLCanvasElement | null)[]
  >([]);

  const [copied, setCopied] =
    useState<string | null>(null);

  const config =
    getConfig(size);

  /*
   * PEGAR SOMENTE AS AWBs
   * DO MOTORISTA SELECIONADO
   */
  const codes = stock.filter(
    (item) =>
      item.driver === driver
  );

  /*
   * GERAR QR CODES
   */
  useEffect(() => {

    refs.current =
      refs.current.slice(
        0,
        codes.length
      );

    codes.forEach(
      (item, index) => {

        const canvas =
          refs.current[index];

        if (!canvas) return;

        QRCode.toCanvas(
          canvas,
          item.code,
          {
            width: config.qr,
            margin: 2,
          },
          (error) => {

            if (error) {

              console.error(
                "Erro ao gerar QR Code:",
                error
              );

            }

          }
        );

      }
    );

  }, [
    codes,
    config.qr,
  ]);

  /*
   * COPIAR UMA AWB
   */
  function copy(
    code: string
  ) {

    navigator.clipboard.writeText(
      code
    );

    setCopied(code);

    setTimeout(() => {
      setCopied(null);
    }, 1200);

  }

  /*
   * COPIAR TODAS
   */
  function copyAll() {

    const text =
      codes
        .map(
          (item) =>
            item.code
        )
        .join("\n");

    navigator.clipboard.writeText(
      text
    );

    setCopied("ALL");

    setTimeout(() => {
      setCopied(null);
    }, 1200);

  }

  /*
   * FINALIZAR MOTORISTA
   */
  function finishDriver() {

    const confirmFinish =
      window.confirm(
        `Você terminou todos os procedimentos do motorista "${driver}"?\n\nDepois de finalizar, ele será removido da lista de pendentes.`
      );

    if (!confirmFinish) {
      return;
    }

    onFinish();
  }

  return (

    <section
      className="preview driverCodes"
    >

      {/* ====================== */}
      {/* CABEÇALHO */}
      {/* ====================== */}

      <div className="previewTop">

        <div>

          <button
            className="secondary backButton"
            onClick={onBack}
          >
            ← Voltar
          </button>

          <h2>
            {driver}
          </h2>

          <span>
            {codes.length}{" "}
            {codes.length === 1
              ? "AWB"
              : "AWBs"}
          </span>

        </div>

        <div className="driverActions">

          <button
            className="secondary"
            onClick={copyAll}
          >
            {copied === "ALL"
              ? "Copiadas!"
              : "Copiar AWBs"}
          </button>

          <button
            className="primary"
            onClick={() =>
              window.print()
            }
          >
            Imprimir QR Codes
          </button>

        </div>

      </div>

      {/* ====================== */}
      {/* FINALIZAR */}
      {/* ====================== */}

      <div
        style={{
          display: "flex",
          justifyContent:
            "flex-end",
          marginBottom: "20px",
        }}
      >

        <button
          className="primary"
          onClick={
            finishDriver
          }
          disabled={
            codes.length === 0
          }
        >
          ✓ Finalizar motorista
        </button>

      </div>

      {/* ====================== */}
      {/* QR CODES */}
      {/* ====================== */}

      {codes.length === 0 ? (

        <div className="empty">

          Nenhuma AWB encontrada
          para este motorista.

        </div>

      ) : (

        <div className="grid driverGrid">

          {codes.map(
            (item, index) => (

              <div
                className="codeItem"
                key={item.id}
              >

                <div className="barcodeBox">

                  <canvas
                    ref={(el) => {
                      refs.current[
                        index
                      ] = el;
                    }}
                  />

                </div>

                <strong>
                  {item.code}
                </strong>

                <small>
                  {item.driver}
                </small>

                <button
                  className="secondary"
                  onClick={() =>
                    copy(
                      item.code
                    )
                  }
                >

                  {copied ===
                  item.code
                    ? "Copiado!"
                    : "Copiar"}

                </button>

              </div>

            )
          )}

        </div>

      )}

    </section>

  );
}