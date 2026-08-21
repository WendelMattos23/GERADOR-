export type CodeType =
  | "barcode"
  | "qrcode";

export type LayoutType =
  | "vertical"
  | "grid";

export type SizeType =
  | "normal"
  | "large"
  | "extra";

export type StockItem = {
  id: string;
  code: string;
  type: CodeType;
  driver: string;
  createdAt: number;
};