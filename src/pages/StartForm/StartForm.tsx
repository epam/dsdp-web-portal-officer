import React, {
  useCallback, useEffect, useMemo, useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, NavLink as RouterNavLink } from 'react-router';
import isEmpty from 'lodash/isEmpty';
import { Box } from '@material-ui/core';

import {
  selectProcessDefinitionForm,
  selectProcessDefinitionFormValidationErrors,
  selectProcessDefinitionLoading,
  startProcessWithFormRequest,
  selectProcessDefinitionError,
  getProcessDefinitionFormRequest,
  selectProcessDefinitionFormError,
  getProcessDefinitionFormClean,
  startProcessWithFormClean,
  selectStartFormSubmissionData,
} from 'store/processDefinitions';
import { APP_URL_PREFIX, ROUTES } from 'constants/routes';
import StandardLayout from 'components/Layouts/Standard';
import { X_PATH } from 'constants/xPath';
import useQuery from 'hooks/useQuery';
import { FormEvalContext } from 'types/form';
import { selectCurrentUserInfo } from 'store/currentUser';
import Form from '#web-components/components/Form';
import { filterComponents, isSaveButton } from '#web-components/utils';
import { b64UrlDecodeUnicode } from '#web-components/utils/common';
import { ButtonComponent, FormSubmission } from '#web-components/components/Form/types';
import RouterPrompt from '#shared/utils/RouterPrompt';
import FlashMessage from '#web-components/components/FlashMessage';
import Grid from '#web-components/components/Grid';
import { getEvalContext, getResourceBundlesFromNamespaces } from '#shared/utils/common';
import { FORM_RENDERER_NS, REGULATION_NS, SERVER_MESSAGES_NS } from '#shared/constants/common';
import { getLocalizedMessage } from '#shared/utils/formData';

const validationMessagesProps = {
  flashMessagesProps: {
    xpathConfig: {
      messageBlock: X_PATH.validationMessage,
      titleBlock: X_PATH.validationMessageTitle,
    },
  },
};

interface Params {
  processDefinitionKey: string;
}

export default function StartForm() {
  const { t, i18n } = useTranslation('pages');
  const form = useSelector(selectProcessDefinitionForm);
  const userInfo = useSelector(selectCurrentUserInfo);
  const isLoading = useSelector(selectProcessDefinitionLoading);
  const validationErrors = useSelector(selectProcessDefinitionFormValidationErrors);
  const error = useSelector(selectProcessDefinitionError);
  const formError = useSelector(selectProcessDefinitionFormError);
  const formSubmission = useSelector(selectStartFormSubmissionData);
  const params = useParams<Params>();
  const queryParams = useQuery();
  const queryDataBase64 = queryParams.get('data') || '';
  const queryDataJSON = b64UrlDecodeUnicode(queryDataBase64);
  const queryData = useMemo(() => {
    try {
      return { data: JSON.parse(queryDataJSON) };
    } catch {
      return { data: {} };
    }
  }, [queryDataJSON]);
  const [isFormDirty, setFormDirty] = useState(false);
  const dispatch = useDispatch();
  const formEvalContext = useMemo(() => getEvalContext<FormEvalContext>(
    ENVIRONMENT_VARIABLES.language,
    ENVIRONMENT_VARIABLES.supportedLanguages,
    {
      formVariables: null,
      currentUser: userInfo,
    },
  ), [userInfo]);

  const preparedComponents = useMemo(() => {
    return filterComponents<ButtonComponent>(
      form?.components || [],
      (component) => !(component?.type === 'button' && isSaveButton(component.action)),
    );
  }, [form?.components]);
  const formI18n = useMemo(() => ({
    bundle: getResourceBundlesFromNamespaces(
      i18n,
      [FORM_RENDERER_NS, REGULATION_NS],
      ENVIRONMENT_VARIABLES.supportedLanguages,
    ),
    t: i18n.getFixedT(i18n.language, [FORM_RENDERER_NS, SERVER_MESSAGES_NS]),
    language: i18n.language,
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [i18n, i18n.language]);

  const handleSubmit = useCallback((submission: FormSubmission) => {
    dispatch(
      startProcessWithFormRequest({
        processDefinitionKey: params.processDefinitionKey,
        formData: submission,
      }),
    );
  }, [dispatch, params.processDefinitionKey]);

  const handleDirtyChange = useCallback((status) => {
    setFormDirty(status);
  }, []);

  useEffect(() => {
    dispatch(getProcessDefinitionFormRequest(params.processDefinitionKey));
    return () => {
      dispatch(getProcessDefinitionFormClean());
      dispatch(startProcessWithFormClean());
    };
  }, [dispatch, params.processDefinitionKey]);

  useEffect(() => {
    if (validationErrors.length > 0) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }
  }, [validationErrors]);

  const prepareFormValidationErrors = useMemo(() => {
    return validationErrors.map(
      (validationError) => {
        if (validationError.details) {
          return { ...validationError, message: getLocalizedMessage(validationError.details, i18n, form) };
        }
        return validationError;
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, i18n.language, validationErrors]);

  const MemoForm = useMemo(() => (
    <Form
      components={preparedComponents}
      onSubmit={handleSubmit}
      validationErrors={prepareFormValidationErrors}
      language={i18n.language}
      i18n={formI18n}
      validationMessagesProps={validationMessagesProps}
      evalContext={formEvalContext}
      submissionData={isEmpty(queryData.data) ? formSubmission : queryData}
      onDirtyChange={handleDirtyChange}
      blackList={ENVIRONMENT_VARIABLES.emailBlacklist || []}
      fileMaxSize={ENVIRONMENT_VARIABLES.digitalDocumentsMaxFileSize}
      fileMaxTotalSize={ENVIRONMENT_VARIABLES.digitalDocumentsMaxTotalFileSize}
    />
  ), [
    formEvalContext,
    formSubmission,
    handleDirtyChange,
    handleSubmit,
    i18n.language,
    prepareFormValidationErrors,
    queryData,
    preparedComponents,
    formI18n,
  ]);

  return (
    <StandardLayout
      title={(form?.title || '') && t(`${REGULATION_NS}:${form?.title}`)}
      titleVariant="h2"
      isLoading={isLoading}
      backLink={{
        path: ROUTES.PROCESS_LIST,
        title: t('startForm.backLinkCaption'),
        RouterNavLink,
      }}
      error={error || formError}
    >
      <RouterPrompt
        enabled={isFormDirty}
        baseName={APP_URL_PREFIX}
        okText={t('components:routerPrompt.okText')}
        cancelText={t('components:routerPrompt.cancelText')}
        text={t('components:routerPrompt.text')}
        title={t('components:routerPrompt.title')}
      />
      <Grid container>
        <Grid item xs={12} tabletL={8}>
          <Box mb={4}>
            <FlashMessage
              status="info"
              message={t('domains:form.messages.mandatoryFields')}
            />
          </Box>
        </Grid>
      </Grid>
      <Grid container>
        <Grid item xs={12}>
          {MemoForm}
        </Grid>
      </Grid>
    </StandardLayout>
  );
}
