import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import FormLayout from 'components/Layouts/Form';
import {
  getFormRequest, selectForm, selectFormError, selectFormLoading,
} from 'store/forms';
import { useTranslation } from 'react-i18next';
import { REGULATION_NS } from '#shared/constants/common';

interface Params {
  formId: string;
}

function FormPage() {
  const dispatch = useDispatch();
  const params = useParams<Params>();
  const form = useSelector(selectForm);
  const error = useSelector(selectFormError);
  const isLoading = useSelector(selectFormLoading);
  const { t } = useTranslation();

  useEffect(() => {
    dispatch(getFormRequest(params.formId));
  }, [dispatch, params.formId]);

  return (
    <FormLayout
      title={(form?.title || '') && t(`${REGULATION_NS}:${form?.title}`)}
      isLoading={isLoading}
      components={form?.components || []}
      error={error}
    />
  );
}

export default FormPage;
