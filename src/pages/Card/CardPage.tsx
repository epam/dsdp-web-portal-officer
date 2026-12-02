import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import FormLayout from 'components/Layouts/Form';
import {
  getCardRequest, selectCard, selectCardError, selectCardLoading,
} from 'store/cards';
import { useTranslation } from 'react-i18next';
import { REGULATION_NS } from '#shared/constants/common';

interface Params {
  cardId: string;
}

function CardPage() {
  const dispatch = useDispatch();
  const params = useParams<Params>();
  const card = useSelector(selectCard);
  const error = useSelector(selectCardError);
  const isLoading = useSelector(selectCardLoading);
  const { t } = useTranslation();

  useEffect(() => {
    dispatch(getCardRequest(params.cardId));
  }, [dispatch, params.cardId]);

  return (
    <FormLayout
      title={card?.title ? t(`${REGULATION_NS}:${card.title}`) : ''}
      isLoading={isLoading}
      components={card?.components || []}
      error={error}
    />
  );
}

export default CardPage;
