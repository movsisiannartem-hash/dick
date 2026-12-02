import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react";

export function CarouselControls({ onStep }: { onStep: (offset: -1 | 1) => void }) {
  return (
    <div className="carousel-controls">
      <button type="button" className="icon-button" aria-label="Предыдущая футболка" onClick={() => onStep(-1)}>
        <ArrowLeftIcon weight="light" aria-hidden="true" />
      </button>
      <button type="button" className="icon-button" aria-label="Следующая футболка" onClick={() => onStep(1)}>
        <ArrowRightIcon weight="light" aria-hidden="true" />
      </button>
    </div>
  );
}
