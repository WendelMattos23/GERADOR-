import { useEffect, useRef, useState } from "react";
import JsBarcode from "jsbarcode";
import QRCode from "qrcode";
import type {
  CodeType,
  LayoutType,
  SizeType,
} from "../types/CodeTypes";

type Props = {
  codes: string[];
  type: CodeType;
  layout: LayoutType;
  size: SizeType;
};

function getConfig(size: SizeType) {
  if (size === "extra") {
    return {
      width: 3.2,
      height: 150,
      qr: 240,
    };
  }

  if (size === "large") {
    return {
      width: 2.6,
      height: 120,
      qr: 180,
    };
  }

  return {
    width: 2.0,
    height: 90,
    qr: 140,
  };
}

export default function CodePreview({
  codes,
  type,
  layout,
  size,
}: Props) {
  const refs = useRef<
    (HTMLCanvasElement | null)[]
  >([]);

  const [copied, setCopied] =
    useState<string | null>(null);

  const config = getConfig(size);

  useEffect(() => {
    refs.current = refs.current.slice(
      0,
      codes.length
    );

    codes.forEach((code, index) => {
      const canvas = refs.current[index];

      if (!canvas) return;

      const ctx = canvas.getContext("2d");

      ctx?.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
      );

      if (type === "barcode") {
        JsBarcode(canvas, code, {
          format: "CODE128",
          width: config.width,
          height: config.height,
          displayValue: false,
          background: "#fff",
        });
      } else {
        QRCode.toCanvas(canvas, code, {
          width: config.qr,
          margin: 2,
        });
      }
    });
  }, [
    codes,
    type,
    config.width,
    config.height,
    config.qr,
  ]);

  function copy(code: string) {
    navigator.clipboard.writeText(code);

    setCopied(code);

    setTimeout(() => {
      setCopied(null);
    }, 1200);
  }

  return (
    <section className="preview">
      <div className="previewTop">
        <h2>Pré-visualização</h2>

        <span>
          {codes.length} códigos
        </span>
      </div>

      {codes.length === 0 ? (
        <div className="empty">
          Nenhum código gerado
        </div>
      ) : (
        <div
          className={
            layout === "vertical"
              ? "list"
              : "grid"
          }
        >
          {codes.map((code, index) => (
            <div
              className="codeItem"
              key={code}
            >
              <div className="barcodeBox">
                <canvas
                  ref={(el) => {
                    refs.current[index] = el;
                  }}
                />
              </div>

              <strong>{code}</strong>

              <button
                className="secondary"
                onClick={() => copy(code)}
              >
                {copied === code
                  ? "Copiado!"
                  : "Copiar"}
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}