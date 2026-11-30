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
    let detailIndex = -1;
    const list = this.querySelector<HTMLElement>('[data-list-panel]')!;
    const search = this.querySelector<HTMLInputElement>('[data-search]')!;
    const showList = this.querySelector<HTMLButtonElement>('[data-show-list]')!;
    const entries = [...list.querySelectorAll<HTMLElement>('[data-detail]')];
    let browseAll = false;
    const pages = [...this.querySelectorAll<HTMLAnchorElement>('[data-page]')];
    const updatePagination = (person: string) => {
      const selected = pages.find((page) => page.dataset['jump'] === person);
      if (!selected) {
        for (const page of pages) page.removeAttribute('aria-current');
        return;
      }
      const number = Number(selected.dataset['page']);
      const start = Math.max(1, Math.min(number - 2, pages.length - 4));
      let previous = 0;
      for (const page of pages) {
        const value = Number(page.dataset['page']);
        const visible =
          value === 1 ||
          value === pages.length ||
          (value >= start && value < start + 5);
        page.hidden = !visible;
        if (page === selected) page.setAttribute('aria-current', 'true');
        else page.removeAttribute('aria-current');
        this.querySelector<HTMLElement>(`[data-page-gap="${value}"]`)!.hidden =
          !visible || value - previous <= 1;
        if (visible) previous = value;
      }
    };
    const filterList = () => {
      const query = search.value.trim().toLocaleLowerCase('de');
      let count = 0;
      for (const entry of entries) {
        const matches =
          entry.dataset['searchText']
            ?.toLocaleLowerCase('de')
            .includes(query) ?? false;
        entry.toggleAttribute('data-filtered', !matches);
        if (matches) count++;
      }
      const visible = Boolean(query) || browseAll;
      list.toggleAttribute('data-list-open', visible);
      showList.setAttribute('aria-expanded', String(visible));
      showList.textContent = !visible
        ? 'Alle Personen anzeigen'
        : 'Liste ausblenden';
      this.querySelector('[data-results]')!.textContent = !visible
        ? ''
        : count === 0
          ? 'Keine Personen gefunden.'
          : `${count} ${count === 1 ? 'Person' : 'Personen'}`;
      list.scrollTop = 0;
    };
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
    const jump = (person: string, rangeId?: string) => {
      const regular =
        ranges.find((r) => r.id === rangeId) ??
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
      updatePagination(person);
    };
    const showDetail = (index: number) => {
      const range = ranges[index];
      if (!range) return;
      const detail = entries.find(
        (entry) => entry.dataset['detail'] === range.person,
      );
      if (!detail) return;
      const clone = detail.cloneNode(true) as HTMLElement;
      clone.removeAttribute('id');
      clone.removeAttribute('data-detail');
      clone.removeAttribute('hidden');
      for (const element of clone.querySelectorAll('[id]'))
        element.removeAttribute('id');
      for (const action of clone.querySelectorAll('[data-list-action]'))
        action.remove();
      const title = clone.querySelector('h3')!;
      title.id = `${this.dataset['instance']}-dialog-title`;
      // The modal title is text; only the list title opens a modal.
      const link = title.querySelector('a');
      if (link)
        link.replaceWith(document.createTextNode(link.textContent ?? ''));
      this.querySelector('[data-dialog-content]')!.replaceChildren(clone);
      detailIndex = index;
      opener = this.querySelector<HTMLElement>(`[data-card="${range.id}"]`);
      const caption =
        opener?.querySelector<HTMLElement>('[data-card-caption]')
          ?.textContent ?? '';
      const status =
        opener?.querySelector<HTMLElement>('.timeline-card-status')
          ?.textContent ?? '';
      this.querySelector('[data-dialog-period]')!.textContent =
        `Eintrag ${index + 1} von ${ranges.length}: ${range.title} · ${status} · ${caption}`;
      for (const [direction, neighbour] of [
        ['previous', index - 1],
        ['next', index + 1],
      ] as const) {
        const button = this.querySelector<HTMLButtonElement>(
          `[data-detail-step="${direction}"]`,
        )!;
        button.disabled = !ranges[neighbour];
      }
      updatePagination(range.person);
      highlight(range.person);
      dialog.scrollTop = 0;
    };
    this.setAttribute('data-enhanced', '');
    updatePagination(ranges[0]!.person);
    filterList();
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
          event.preventDefault();
          const regular = ranges.filter((range) => range.status === 'regular');
          const item =
            target.dataset['edge'] === 'first' ? regular[0] : regular.at(-1);
          if (item) jump(item.person, item.id);
        }
        if (target.hasAttribute('data-show-list')) {
          browseAll = !list.hasAttribute('data-list-open');
          if (!browseAll) search.value = '';
          filterList();
        }
        if (target.dataset['card'] || target.dataset['openPerson']) {
          event.preventDefault();
          const index = target.dataset['card']
            ? ranges.findIndex((r) => r.id === target.dataset['card'])
            : ranges.findIndex(
                (r) =>
                  r.person === target.dataset['openPerson'] &&
                  r.status === 'regular',
              );
          const fallback = ranges.findIndex(
            (r) => r.person === target.dataset['openPerson'],
          );
          showDetail(index >= 0 ? index : fallback);
          dialog.showModal();
        }
        if (target.dataset['detailStep']) {
          showDetail(
            detailIndex + (target.dataset['detailStep'] === 'next' ? 1 : -1),
          );
          // Preserve a usable focus target when the active direction reaches an edge.
          if ((target as HTMLButtonElement).disabled) {
            this.querySelector<HTMLButtonElement>('[data-close]')!.focus({
              preventScroll: true,
            });
          }
        }
        if (target.hasAttribute('data-close')) dialog.close();
      },
      options,
    );
    dialog.addEventListener(
      'close',
      () => {
        const range = ranges[detailIndex];
        if (range) jump(range.person, range.id);
      },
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
    search.addEventListener('input', filterList, options);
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
