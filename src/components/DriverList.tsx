import type { StockItem } from "../types/CodeTypes";

type Props = {
  stock: StockItem[];
  completedDrivers?: string[];
  onSelectDriver: (driver: string) => void;
};

export default function DriverList({
  stock,
  completedDrivers = [],
  onSelectDriver,
}: Props) {
  /*
   * Garante que completedDrivers seja
   * sempre um array válido.
   */
  const finished = Array.isArray(
    completedDrivers
  )
    ? completedDrivers
    : [];

  /*
   * Pega todos os motoristas existentes
   * no estoque.
   */
  const allDrivers = Array.from(
    new Set(
      stock
        .map((item) => item.driver)
        .filter(
          (driver): driver is string =>
            Boolean(driver)
        )
    )
  ).sort((a, b) =>
    a.localeCompare(b)
  );

  /*
   * Mostra somente os motoristas
   * que ainda não foram finalizados.
   */
  const drivers = allDrivers.filter(
    (driver) =>
      !finished.includes(driver)
  );

  /*
   * Nenhum motorista encontrado
   * ou todos já foram concluídos.
   */
  if (drivers.length === 0) {
    return (
      <section className="table">
        <p className="empty">
          {allDrivers.length > 0
            ? "🎉 Todos os motoristas foram concluídos!"
            : "Nenhum motorista encontrado."}
        </p>
      </section>
    );
  }

  return (
    <section className="driverList">
      <div className="previewTop">
        <h2>Motoristas</h2>

        <span>
          {drivers.length}{" "}
          {drivers.length === 1
            ? "motorista pendente"
            : "motoristas pendentes"}
        </span>
      </div>

      <div className="drivers">
        {drivers.map((driver) => {
          /*
           * Quantidade de AWBs desse motorista.
           */
          const quantity = stock.filter(
            (item) =>
              item.driver === driver
          ).length;

          return (
            <button
              key={driver}
              className="driverCard"
              onClick={() =>
                onSelectDriver(driver)
              }
            >
              <div className="driverInfo">
                <strong>
                  {driver}
                </strong>

                <span>
                  {quantity}{" "}
                  {quantity === 1
                    ? "código"
                    : "códigos"}
                </span>
              </div>

              <span className="driverArrow">
                →
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}