import type { StockItem } from "../types/CodeTypes";

type Props = {
  stock: StockItem[];
  onSelectDriver: (driver: string) => void;
};

export default function DriverList({
  stock,
  onSelectDriver,
}: Props) {
  const drivers = Array.from(
    new Set(
      stock
        .map((item) => item.driver)
        .filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b));

  if (drivers.length === 0) {
    return (
      <section className="table">
        <p className="empty">
          Nenhum motorista encontrado.
        </p>
      </section>
    );
  }

  return (
    <section className="driverList">
      <div className="previewTop">
        <h2>Motoristas</h2>
        <span>{drivers.length} motoristas</span>
      </div>

      <div className="drivers">
        {drivers.map((driver) => {
          const quantity = stock.filter(
            (item) => item.driver === driver
          ).length;

          return (
            <button
              key={driver}
              className="driverCard"
              onClick={() => onSelectDriver(driver)}
            >
              <div className="driverInfo">
                <strong>{driver}</strong>

                <span>
                  {quantity}{" "}
                  {quantity === 1 ? "código" : "códigos"}
                </span>
              </div>

              <span className="driverArrow">→</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}