import {
  CARD_HEIGHT,
  CARD_WIDTH,
  day,
  layoutTimeline,
  type TimelineRange,
} from '@utils/info-timeline/layout';

class InfoTimeline extends HTMLElement {
  connectedCallback() {
    const abort = new AbortController();
    this.cleanup = () => abort.abort();
    const options = { signal: abort.signal };
    const ranges = JSON.parse(
      this.querySelector('[data-ranges]')!.textContent!,
    ) as TimelineRange[];
    const through = this.dataset['through']!;
    const viewport = this.querySelector<HTMLElement>('.timeline-scroll')!;
    const stage = this.querySelector<HTMLElement>('.timeline-stage')!;
    const dialog = this.querySelector<HTMLDialogElement>('dialog')!;
    let scale = 96;
    let opener: HTMLElement | null = null;
    const reducedMotion = () =>
      matchMedia('(prefers-reduced-motion: reduce)').matches;
    const highlight = (person?: string) => {
      for (const element of this.querySelectorAll<HTMLElement>(
        '[data-person]',
      )) {
        element.toggleAttribute(
          'data-active',
          element.dataset['person'] === person,
        );
      }
    };
    const redraw = () => {
      const layout = layoutTimeline(ranges, through, scale);
      stage.style.width = `${layout.width}px`;
      stage.style.height = `${layout.height}px`;
      const svg = this.querySelector('svg')!;
      svg.setAttribute('width', String(layout.width));
      svg.setAttribute('height', String(layout.height));
      const axis = this.querySelector('[data-axis]')!;
      axis.setAttribute('x2', String(layout.position(through)));
      axis.setAttribute('y1', String(layout.axisY));
      axis.setAttribute('y2', String(layout.axisY));
      for (const tick of this.querySelectorAll<SVGGElement>('[data-year]')) {
        const x = String(layout.position(`${tick.dataset['year']}-01-01`));
        const line = tick.querySelector('line')!;
        const text = tick.querySelector('text')!;
        line.setAttribute('x1', x);
        line.setAttribute('x2', x);
        line.setAttribute('y1', String(layout.axisY - 8));
        line.setAttribute('y2', String(layout.axisY + 40));
        text.setAttribute('x', x);
        text.setAttribute('y', String(layout.axisY - 16));
      }
      for (const item of layout.cards) {
        const card = this.querySelector<HTMLElement>(
          `[data-card="${item.id}"]`,
        )!;
        Object.assign(card.style, {
          height: `${CARD_HEIGHT}px`,
          left: `${item.x}px`,
          top: `${item.y}px`,
          width: `${CARD_WIDTH}px`,
        });
        const group = this.querySelector(`[data-range="${item.id}"]`)!;
        group.querySelector('path')!.setAttribute('d', item.path);
        const bar = group.querySelector('rect')!;
        bar.setAttribute('x', String(item.startX));
        bar.setAttribute('y', String(item.rangeY));
        bar.setAttribute('width', String(item.endX - item.startX));
      }
      this.querySelector('output')!.textContent = `${scale} Pixel / Jahr`;
      this.querySelector<HTMLButtonElement>('[data-zoom=out]')!.disabled =
        scale <= 48;
      this.querySelector<HTMLButtonElement>('[data-zoom=in]')!.disabled =
        scale >= 384;
    };
    const jump = (person: string) => {
      const regular =
        ranges.find((r) => r.person === person && r.status === 'regular') ??
        ranges.find((r) => r.person === person);
      const card = this.querySelector<HTMLElement>(
        `[data-card="${regular?.id}"]`,
      );
      if (!card) return;
      viewport.scrollTo({
        behavior: reducedMotion() ? 'instant' : 'smooth',
        left: card.offsetLeft - 16,
      });
      card.focus({ preventScroll: true });
      card.scrollIntoView({
        behavior: reducedMotion() ? 'instant' : 'smooth',
        block: 'nearest',
        inline: 'nearest',
      });
      highlight(person);
    };
    this.querySelector('.timeline-controls')!.removeAttribute('hidden');
    for (const control of this.querySelectorAll('[data-enhance-only]'))
      control.removeAttribute('hidden');
    this.addEventListener(
      'click',
      (event) => {
        const target = (event.target as Element).closest<HTMLElement>(
          'a,button',
        );
        if (!target) return;
        if (target.dataset['zoom']) {
          const centreDay =
            day(ranges[0]!.start) +
            ((viewport.scrollLeft + viewport.clientWidth / 2 - 144) / scale) *
              365.2425;
          scale =
            target.dataset['zoom'] === 'in'
              ? Math.min(384, scale * 2)
              : Math.max(48, scale / 2);
          redraw();
          viewport.scrollLeft =
            144 +
            ((centreDay - day(ranges[0]!.start)) / 365.2425) * scale -
            viewport.clientWidth / 2;
        }
        if (target.dataset['jump']) {
          event.preventDefault();
          jump(target.dataset['jump']);
        }
        if (target.dataset['edge']) {
          const item =
            target.dataset['edge'] === 'first' ? ranges[0] : ranges.at(-1);
          if (item) jump(item.person);
        }
        if (target.dataset['card']) {
          event.preventDefault();
          const detail = this.querySelector<HTMLElement>(
            `[data-detail="${target.dataset['person']}"]`,
          );
          if (!detail) return;
          const clone = detail.cloneNode(true) as HTMLElement;
          clone.removeAttribute('id');
          clone.removeAttribute('data-detail');
          clone.removeAttribute('hidden');
          this.querySelector('[data-dialog-content]')!.replaceChildren(clone);
          opener = target;
          dialog.showModal();
          dialog.scrollTop = 0;
        }
        if (target.hasAttribute('data-close')) dialog.close();
      },
      options,
    );
    dialog.addEventListener(
      'close',
      () => opener?.focus({ preventScroll: true }),
      options,
    );
    this.querySelector<HTMLSelectElement>('[data-decade]')!.addEventListener(
      'change',
      (event) => {
        const year = (event.target as HTMLSelectElement).value;
        viewport.scrollTo({
          behavior: reducedMotion() ? 'instant' : 'smooth',
          left:
            layoutTimeline(ranges, through, scale).position(`${year}-01-01`) -
            144,
        });
      },
      options,
    );
    for (const eventName of ['pointerover', 'focusin'])
      this.addEventListener(
        eventName,
        (event) =>
          highlight(
            (event.target as Element).closest<HTMLElement>('[data-person]')
              ?.dataset['person'],
          ),
        options,
      );
    this.addEventListener('pointerleave', () => highlight(), options);
    this.querySelector<HTMLInputElement>('[data-search]')?.addEventListener(
      'input',
      (event) => {
        const query = (
          event.target as HTMLInputElement
        ).value.toLocaleLowerCase('de');
        const entries = this.querySelectorAll<HTMLElement>('[data-detail]');
        let count = 0;
        for (const entry of entries) {
          entry.hidden = !entry.textContent
            ?.toLocaleLowerCase('de')
            .includes(query);
          if (!entry.hidden) count++;
        }
        this.querySelector('[data-results]')!.textContent = `${count} Personen`;
      },
      options,
    );
    for (const toggle of this.querySelectorAll<HTMLInputElement>(
      '[data-layer]',
    ))
      toggle.addEventListener(
        'change',
        () => {
          this.querySelector<HTMLElement>(
            `[data-layer-content="${toggle.dataset['layer']}"]`,
          )!.hidden = !toggle.checked;
          this.toggleAttribute(
            `data-${toggle.dataset['layer']}`,
            toggle.checked,
          );
        },
        options,
      );
  }
  private cleanup?: () => void;
  disconnectedCallback() {
    this.cleanup?.();
  }
}
if (!customElements.get('info-timeline'))
  customElements.define('info-timeline', InfoTimeline);
