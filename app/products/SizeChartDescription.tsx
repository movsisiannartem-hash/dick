import { useId } from "react";

const measurements = [
  ["XS", "155–160", 54, 68, 23],
  ["S", "160–170", 56, 70, 24],
  ["M", "170–180", 58, 72, 24],
  ["L", "180–185", 60, 74, 25],
  ["XL", "185–190", 62, 76, 25],
  ["XXL", "190+", 64, 78, 26],
] as const;

export function SizeChartDescription() {
  const id = useId();
  return (
    <div className="visually-hidden">
      <p id={id}>A — от горловины до низа футболки. B — поперёк корпуса футболки. C — вдоль верхнего края рукава. Замеры для 3XL, 4XL, 5XL и 6XL пока не предоставлены.</p>
      <table aria-describedby={id}>
        <caption>Замеры из размерной сетки EGO</caption>
        <thead><tr>{["Размер", "Рост, см", "A", "B", "C"].map((heading) => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
        <tbody>
          {measurements.map(([size, ...values]) => (
            <tr key={size}><th scope="row">{size}</th>{values.map((value, index) => <td key={index}>{value}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
