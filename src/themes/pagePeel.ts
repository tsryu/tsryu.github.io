import type { SwiperClass } from 'swiper/react';

// swiper/types 는 이 프로젝트의 moduleResolution 으로 찾을 수 없어 쓰는 만큼만 정의한다
type SwiperModule = (context: {
  swiper: SwiperClass;
  on: SwiperClass['on'];
}) => void;

/**
 * 신문지 모서리를 집어 넘기는 Swiper 효과 (effect: 'peel').
 *
 * 다음 장은 오른쪽 아래, 이전 장은 왼쪽 아래 모서리에서 접힌다.
 * 로고와 푸터까지 한 장으로 넘어가도록 화면 전체(.page)를 복제해 위에 덮고,
 * 실제 페이지는 그 아래에서 곧바로 다음 장을 보여준다.
 *
 *   .peel-shadow  들린 종이가 아래 장에 드리우는 그림자
 *   .peel-front   아직 넘어가지 않은 부분
 *   .peel-back    접는 선 너머로 반사된 종이 뒷면
 */
const EFFECT = 'peel';
const START_ANGLE = (38 * Math.PI) / 180;

type Point = [number, number];

/** 접는 선: 점 p 가 p·n > d 이면 넘어간 쪽 */
interface Fold {
  nx: number;
  ny: number;
  d: number;
}

/** 사각형 종이를 접는 선으로 잘라 한쪽만 남긴다 */
function cut(width: number, height: number, fold: Fold, lifted: boolean) {
  const corners: Point[] = [
    [0, 0],
    [width, 0],
    [width, height],
    [0, height],
  ];
  const side = ([x, y]: Point) =>
    (x * fold.nx + y * fold.ny - fold.d) * (lifted ? 1 : -1);
  const result: Point[] = [];
  corners.forEach((a, i) => {
    const b = corners[(i + 1) % corners.length];
    const sa = side(a);
    const sb = side(b);
    if (sa >= 0) result.push(a);
    const crosses = Math.sign(sa) * Math.sign(sb) < 0;
    if (crosses) {
      const t = sa / (sa - sb);
      result.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  });
  return result;
}

const toPolygon = (points: Point[]) =>
  points.length < 3
    ? 'polygon(0 0, 0 0, 0 0)'
    : `polygon(${points
        .map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`)
        .join(',')})`;

const easeInOut = (t: number) =>
  t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
const easeOut = (t: number) => 1 - (1 - t) ** 3;

interface Sheet {
  root: HTMLElement;
  front: HTMLElement;
  back: HTMLElement;
  shadow: HTMLElement;
  width: number;
  height: number;
  scrollY: number;
  incoming?: HTMLElement;
}

/** 지금 화면에 보이는 페이지를 그대로 떠서 종이 한 장으로 만든다 */
function liftSheet(swiperEl: HTMLElement, slide: HTMLElement): Sheet {
  const page = swiperEl.closest<HTMLElement>('.page') ?? swiperEl;
  const box = page.getBoundingClientRect();

  const layer = (className: string, content?: Node) => {
    const el = document.createElement('div');
    el.className = className;
    if (content) el.append(content);
    return el;
  };

  const copy = page.cloneNode(true) as HTMLElement;
  Object.assign(copy.style, {
    position: 'absolute',
    boxSizing: 'border-box',
    top: `${box.top}px`,
    left: `${box.left}px`,
    width: `${box.width}px`,
    maxWidth: 'none',
    margin: '0',
  });
  // 복제본에는 넘어가는 장만 남긴다
  const kept = slide.cloneNode(true) as HTMLElement;
  kept.style.transform = 'none';
  copy.querySelector('.swiper-wrapper')?.replaceChildren(kept);

  const front = layer('peel-front', copy);
  const back = layer('peel-back', copy.cloneNode(true));
  // 선택 상자의 현재 값은 복제되지 않는다
  page.querySelectorAll('select').forEach((select, i) => {
    [front, back].forEach(el => {
      el.querySelectorAll('select')[i].value = select.value;
    });
  });
  const shadow = layer('peel-shadow');
  const root = layer('peel');
  root.setAttribute('aria-hidden', 'true');
  root.setAttribute('inert', '');
  // 종이 무늬가 실제 페이지와 이어지게 한다
  root.style.setProperty('--paper-y', `${-window.scrollY}px`);
  root.append(shadow, front, back);
  document.body.append(root);

  return {
    root,
    front,
    back,
    shadow,
    width: document.documentElement.clientWidth,
    height: window.innerHeight,
    scrollY: window.scrollY,
  };
}

export const PagePeel: SwiperModule = ({ swiper, on }) => {
  /** 지금 맨 위에 놓인 장. 넘기는 동안에는 넘어가는 장 */
  let current: HTMLElement | undefined;
  let duration = 0;
  let drawn = 0;
  let frame = 0;
  let animatingTo = 0;
  let sheet: Sheet | undefined;
  let widthObserver: ResizeObserver | undefined;

  const enabled = () => swiper.params.effect === EFFECT;
  const progressOf = (el: HTMLElement): number => (el as any).progress ?? 0;

  /** 실제 페이지에 slide 한 장만 보여준다 */
  function show(slide?: HTMLElement) {
    swiper.slides.forEach((el: HTMLElement) => {
      el.style.visibility = el === slide ? '' : 'hidden';
      el.style.zIndex = el === slide ? '1' : '0';
    });
    if (slide) swiper.wrapperEl.style.height = `${slide.offsetHeight}px`;
  }

  function rest() {
    cancelAnimationFrame(frame);
    frame = 0;
    drawn = 0;
    const previous = current;
    current = [...swiper.slides].sort(
      (a, b) => Math.abs(progressOf(a)) - Math.abs(progressOf(b)),
    )[0];
    show(current);
    if (!sheet) return;
    // 넘기다 말면 읽던 위치로 되돌린다
    if (current === previous) window.scrollTo(0, sheet.scrollY);
    sheet.root.remove();
    sheet = undefined;
    requestAnimationFrame(syncWidth);
  }

  /** 폭이 바뀌었을 때만 Swiper 를 다시 계산한다. 넘기는 중이면 끝난 뒤에 */
  function syncWidth() {
    if (swiper.destroyed || sheet) return;
    if (swiper.el.clientWidth !== swiper.width) swiper.emit('resize');
  }

  /** progress: 0 → 1 다음 장으로, 0 → -1 이전 장으로 */
  function draw(progress: number) {
    if (!current) return;
    drawn = progress;
    if (!sheet) sheet = liftSheet(swiper.el, current);

    const forward = progress >= 0;
    const slides: HTMLElement[] = [...swiper.slides];
    const incoming = slides[slides.indexOf(current) + (forward ? 1 : -1)];
    if (incoming !== sheet.incoming) {
      sheet.incoming = incoming;
      show(incoming);
    }

    // 접는 선은 모서리에서 비스듬히 출발해 반대편에서 수직이 된다
    const { root, front, back, shadow, width, height } = sheet;
    const t = Math.min(Math.abs(progress), 1);
    const angle = START_ANGLE * (1 - t);
    const travel = t * (width + 20);
    const nx = Math.cos(angle) * (forward ? 1 : -1);
    const ny = Math.sin(angle);
    const d = (forward ? width - travel : travel) * nx + height * ny;
    const lifted = toPolygon(cut(width, height, { nx, ny, d }, true));

    front.style.clipPath = toPolygon(cut(width, height, { nx, ny, d }, false));
    shadow.style.clipPath = lifted;
    back.style.clipPath = lifted;
    // 접는 선에 대한 반사
    back.style.transform = `matrix(${[
      1 - 2 * nx * nx,
      -2 * nx * ny,
      -2 * nx * ny,
      1 - 2 * ny * ny,
      2 * d * nx,
      2 * d * ny,
    ]
      .map(v => v.toFixed(5))
      .join(',')})`;
    // 그라데이션의 기준점(화면 중심)에서 접는 선까지의 거리
    root.style.setProperty(
      '--fold-angle',
      `${Math.PI / 2 + Math.atan2(ny, nx)}rad`,
    );
    root.style.setProperty(
      '--fold-at',
      `${d - (width / 2) * nx - (height / 2) * ny}px`,
    );
  }

  function animateTo(target: number) {
    cancelAnimationFrame(frame);
    animatingTo = target;
    const from = drawn;
    const total = duration;
    const ease = from === 0 ? easeInOut : easeOut;
    const startedAt = performance.now();
    const step = (now: number) => {
      const t = Math.min(Math.max((now - startedAt) / total, 0), 1);
      draw(from + (target - from) * ease(t));
      if (t < 1) {
        frame = requestAnimationFrame(step);
        return;
      }
      rest();
      // wrapper 자체는 움직이지 않으므로 전환이 끝났음을 직접 알린다
      swiper.animating = false;
      swiper.wrapperEl.dispatchEvent(new CustomEvent('transitionend'));
    };
    frame = requestAnimationFrame(step);
  }

  on('beforeInit', () => {
    if (!enabled()) return;
    swiper.classNames.push(`${swiper.params.containerModifierClass}${EFFECT}`);
    const overrides = {
      watchSlidesProgress: true,
      virtualTranslate: true,
      // 기본 감시자는 장 높이만 바뀌어도 드래그를 초기화한다 → syncWidth
      resizeObserver: false,
    };
    Object.assign(swiper.params, overrides);
    Object.assign(swiper.originalParams, overrides);
  });

  on('init', () => {
    if (!enabled() || typeof ResizeObserver === 'undefined') return;
    widthObserver = new ResizeObserver(syncWidth);
    widthObserver.observe(swiper.el);
  });

  on('setTransition', (_swiper: SwiperClass, value: number) => {
    duration = value;
  });

  // 넘어가는 도중에 다시 끌기 시작하면 그 장은 마저 넘긴 것으로 본다
  on('sliderFirstMove', () => {
    if (enabled() && frame) rest();
  });

  on('setTranslate', () => {
    if (!enabled()) return;
    swiper.slides.forEach((slide: HTMLElement) => {
      const offset = (slide as any).swiperSlideOffset ?? 0;
      slide.style.transform = `translate3d(${-offset}px, 0, 0)`;
    });

    const progress = current?.isConnected ? progressOf(current) : 0;
    const target = Math.min(Math.max(progress, -1), 1);
    // 넘어가는 도중 창 크기가 바뀌면 같은 위치가 다시 설정된다
    if (frame && target === animatingTo) return;
    if (duration > 0 && target !== drawn) {
      animateTo(target);
    } else if (Math.abs(target) < 0.001 || Math.abs(target) > 0.999) {
      rest();
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      draw(target);
    }
  });

  on('destroy', () => {
    cancelAnimationFrame(frame);
    widthObserver?.disconnect();
    sheet?.root.remove();
  });
};
