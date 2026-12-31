interface Article {
  title: string;
  link?: string;
  imageUrl?: string;
  /** 제목 오른쪽에 붙는 점수. 예: '93.1%' */
  score?: string;
  isStrikeThrough?: boolean;
}

interface SectionType {
  name: string;
  url?: string;
  category: string;
  priority?: number;
  data: Article[];
  isRanking?: boolean
  noEllipsis?: boolean;
  apiOption?: any;
  showThumbnail?: boolean;
}


interface RSSNews {
  [category: string]: SectionType[]
}

export type {
  Article,
  SectionType,
  RSSNews
}
