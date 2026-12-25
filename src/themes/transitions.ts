import type { SwiperClass, SwiperProps } from 'swiper/react';

// 3D 레이어에서는 글자가 흐려지므로 넘어가는 동안에만 원근감을 켠다.
const startTurn = (swiper: SwiperClass) => {
  if ('turning' in swiper.el.dataset) return;
  // 페이지가 길어도 원근의 중심은 지금 보고 있는 화면 가운데에 둔다.
  const eyeY = window.innerHeight / 2 - swiper.el.getBoundingClientRect().top;
  swiper.el.style.setProperty('--eye-y', `${eyeY}px`);
  swiper.el.dataset.turning = '';
};
const endTurn = (swiper: SwiperClass) => {
  delete swiper.el.dataset.turning;
};

/** 신문지 모서리를 집어 넘기는 효과. 구현은 pagePeel.ts */
export const pagePeel: SwiperProps = {
  effect: 'peel',
  speed: 700,
};

/**
 * 왼쪽 책등을 축으로 종이가 넘어가는 효과.
 * 원근감과 그림자 모양은 base.css 의 "page turn" 에서 정한다.
 */
export const pageTurn: SwiperProps = {
  effect: 'creative',
  speed: 1100,
  onSliderMove: startTurn,
  onTransitionStart: startTurn,
  onTransitionEnd: endTurn,
  creativeEffect: {
    limitProgress: 1,
    prev: {
      rotate: [0, -180, 0],
      origin: 'left center',
      shadow: true,
    },
    next: {
      // 넘어가는 장 바로 아래에 깔린다
      translate: [0, 0, -1],
      origin: 'left center',
      shadow: true,
    },
  },
};
