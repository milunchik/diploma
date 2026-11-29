import type { Dispatch, SetStateAction } from 'react';

export type NumberSetter = Dispatch<SetStateAction<number[]>>;

export type BuyerPageProps = {
  go: (path: string) => void;
  notify: (message: string) => void;
};

export type BuyerCollectionProps = BuyerPageProps & {
  liked: number[];
  setLiked: NumberSetter;
  setCart: NumberSetter;
};

export type BuyerProductProps = BuyerCollectionProps & {
  saved: number[];
  setSaved: NumberSetter;
};
