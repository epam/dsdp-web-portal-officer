import { CARDS_API_APPENDIX } from 'constants/baseUrl';
import { cardsApi } from '.';

export const getCardList = () => {
  return cardsApi.get$(`${CARDS_API_APPENDIX}/meta`);
};

export const getCard = (cardId: string) => {
  return cardsApi.get$(`${CARDS_API_APPENDIX}/${cardId}`);
};
