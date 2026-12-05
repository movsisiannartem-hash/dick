"use client";

import { MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon, XIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { lockPage } from "../components/storefrontScroll";
import { sizeChartImage } from "../data/products";

const measurements = [
  ["XS", "155–160", 54, 68, 23],
  ["S", "160–170", 56, 70, 24],
  ["M", "170–180", 58, 72, 24],
  ["L", "180–185", 60, 74, 25],
  ["XL", "185–190", 62, 76, 25],
  ["XXL", "190+", 64, 78, 26],
] as const;

export function SizeGuide() {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const unlock = useRef<ReturnType<typeof lockPage> | null>(null);
  const pointerOnBackdrop = useRef(false);
  const [opened, setOpened] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => () => { unlock.current?.(); }, []);

  function open() {
    const modal = dialog.current;
    if (!modal || modal.open) return;
    unlock.current = lockPage();
    setOpened(true);
    modal.showModal();
    closeButton.current?.focus({ preventScroll: true });
  }

  function onClose() {
    unlock.current?.();
    unlock.current = null;
    setZoomed(false);
    scroller.current?.scrollTo(0, 0);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <button ref={trigger} className="size-guide-link" type="button" aria-haspopup="dialog"
        aria-controls="ego-size-guide" onClick={open}>
        Размерная сетка
      </button>
      <dialog ref={dialog} className="size-guide" id="ego-size-guide" aria-labelledby="ego-size-title"
        onClose={onClose}
        onPointerDown={(event) => { pointerOnBackdrop.current = event.target === event.currentTarget; }}
        onClick={(event) => {
          if (pointerOnBackdrop.current && event.target === event.currentTarget) dialog.current?.close();
          pointerOnBackdrop.current = false;
        }}>
        <div className="size-guide-panel">
          <div className="size-guide-toolbar">
            <h2 id="ego-size-title">Размерная сетка</h2>
            <button type="button" className="icon-button" aria-label={zoomed ? "Уменьшить таблицу" : "Увеличить таблицу"}
              aria-pressed={zoomed} onClick={() => {
                if (zoomed) scroller.current?.scrollTo(0, 0);
                setZoomed(!zoomed);
              }}>
              {zoomed ? <MagnifyingGlassMinusIcon size={22} weight="light" /> : <MagnifyingGlassPlusIcon size={22} weight="light" />}
            </button>
            <button ref={closeButton} type="button" className="icon-button" aria-label="Закрыть размерную сетку"
              onClick={() => dialog.current?.close()}>
              <XIcon size={22} weight="light" />
            </button>
          </div>
          <div ref={scroller} className="size-guide-scroll" data-zoomed={zoomed} tabIndex={0} role="region" aria-label="Изображение и замеры">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {opened && <img src={sizeChartImage} width={1098} height={1280} alt="Схема замеров футболки EGO. Значения приведены в таблице." />}
            <p className="visually-hidden" id="ego-measurement-key">A — от горловины до низа футболки. B — поперёк корпуса футболки. C — вдоль верхнего края рукава.</p>
            <table className="visually-hidden" aria-describedby="ego-measurement-key">
              <caption>Замеры из размерной сетки EGO</caption>
              <thead><tr>{["Размер", "Рост, см", "A", "B", "C"].map((heading) => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
              <tbody>
                {measurements.map(([size, ...values]) => (
                  <tr key={size}><th scope="row">{size}</th>{values.map((value, index) => <td key={index}>{value}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>Замеры для 3XL, 4XL, 5XL и 6XL пока не предоставлены.</p>
        </div>
      </dialog>
    </>
  );
}
