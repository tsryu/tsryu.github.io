import type { SwiperProps } from 'swiper/react';

export interface Theme {
  /** `?theme=` 값이자 `<html data-theme>` 값. CSS 스코프로 쓰인다. */
  id: string;
  label: string;
  /** 모바일 브라우저 주소창 색 */
  themeColor: string;
  /** 다크 모드의 주소창 색. 생략하면 전환 버튼을 보여주지 않는다 */
  darkThemeColor?: string;
  /** 페이지 전환 효과. 생략하면 Swiper 기본 슬라이드 */
  transition?: SwiperProps;
  /** 테마마다 달라지는 문구. 생략한 항목은 렌더링하지 않는다. */
  copy: {
    title: string;
    /** 제호 좌우의 작은 문구 */
    ears?: [string, string];
    /** 날짜줄 왼쪽에 오늘 날짜를 표시할지 */
    showDate?: boolean;
    /** 카테고리 제목 위의 작은 문구 */
    kicker?: (category: string, page: number) => string;
  };
}
