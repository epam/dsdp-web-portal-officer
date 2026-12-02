import React, {
  useCallback, useEffect, useMemo, useState, forwardRef, ForwardedRef, useRef,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, NavLink as RouterNavLink } from 'react-router';
import { Box } from '@material-ui/core';
import {
  completeTaskRequest,
  completeTaskClean,
  getTaskRequest,
  getTaskClean,
  selectUserTaskError,
  selectUserTaskIsLoading,
  selectUserTask,
  selectUserTaskFormSubmissionData,
  selectUserTaskValidationErrors,
  signTaskRequest,
  selectTaskData,
  selectUserTaskForm,
  selectSignUserTaskValidationErrors,
  signTaskClean,
  saveTaskRequest,
  selectSaveUserTaskDataSuccess,
} from 'store/userTask';
import { FormEvalContext } from 'types/form';
import { APP_URL_PREFIX, ROUTES } from 'constants/routes';
import StandardLayout from 'components/Layouts/Standard';
import { taskSuspendedErrorProps } from 'constants/errorProps';
import { X_PATH } from 'constants/xPath';
import { selectCurrentUserInfo } from 'store/currentUser';
import { NAVIGATION_CODE } from '#web-components/components/Form/constants';
import {
  ButtonComponent,
  FileComponent,
  FormComponent,
  FORMIO_EVENT,
  FormSubmission,
} from '#web-components/components/Form/types';
import {
  findComponents,
  filterComponents,
  isFileComponent,
  prepareFileSubmission,
  isNavigationButton,
  isNotCustomButton,
} from '#web-components/utils';
import { Formio } from '#web-components/exports/formio';
import Form, {
  FormioModule,
} from '#web-components/components/Form';
import FlashMessage from '#web-components/components/FlashMessage';
import RouterPrompt from '#shared/utils/RouterPrompt';
import Typography from '#web-components/components/Typography';
import Grid from '#web-components/components/Grid';
import { getEvalContext, getResourceBundlesFromNamespaces } from '#shared/utils/common';
import { FORM_RENDERER_NS, REGULATION_NS, SERVER_MESSAGES_NS } from '#shared/constants/common';
import { getLocalizedMessage } from '#shared/utils/formData';

import { FormInstance } from '#web-components/types/form';
import SignatureWidget from '#web-components-regional/components/SignatureWidget';

const validationMessagesProps = {
  flashMessagesProps: {
    xpathConfig: {
      messageBlock: X_PATH.validationMessage,
      titleBlock: X_PATH.validationMessageTitle,
    },
  },
};

const SIGN_WIDGET_XPATH_CONFIG = {
  changeKeyButton: X_PATH.changeKeyButton,
  signButton: X_PATH.signButton,
};

Formio.use(FormioModule);
Formio.setBaseUrl(ENVIRONMENT_VARIABLES?.apiUrl || window.location.origin);

interface Params {
  taskId: string;
}

function TaskPage(_props: unknown, forwardedRef: ForwardedRef<Formio>) {
  const formRef = useRef<FormInstance>();
  const { t, i18n } = useTranslation('pages');
  const dispatch = useDispatch();
  const params = useParams() as unknown as Params;
  const userInfo = useSelector(selectCurrentUserInfo);
  const form = useSelector(selectUserTaskForm);
  const userTask = useSelector(selectUserTask);
  const isSignNeeded = userTask?.eSign;

  const preparedComponents = useMemo(() => {
    if (isSignNeeded) {
      return filterComponents<ButtonComponent>(
        form?.components || [],
        (component) => !(component?.type === 'button' && isNotCustomButton(component.action)),
      );
    }
    return form?.components || [];
  }, [isSignNeeded, form?.components]);
  const taskSubmission = useSelector(selectUserTaskFormSubmissionData);
  const taskData = useSelector(selectTaskData);
  const preparedTaskData = useMemo(() => {
    const { data } = prepareFileSubmission(preparedComponents, { data: taskData });
    return data;
  }, [preparedComponents, taskData]);
  const isLoading = useSelector(selectUserTaskIsLoading);
  const isSaveDraftSuccess = useSelector(selectSaveUserTaskDataSuccess);
  const error = useSelector(selectUserTaskError);
  const validationErrors = useSelector(selectUserTaskValidationErrors);
  const signValidationErrors = useSelector(selectSignUserTaskValidationErrors);
  const suspendedError = userTask?.suspended ? taskSuspendedErrorProps() : undefined;
  const [signWidgetLoading, setSignWidgetLoading] = useState(false);
  const [isFormDirty, setFormDirty] = useState(false);

  const formEvalContext = useMemo(() => getEvalContext<FormEvalContext>(
    ENVIRONMENT_VARIABLES.language,
    ENVIRONMENT_VARIABLES.supportedLanguages,
    {
      formVariables: userTask?.formVariables || null,
      currentUser: userInfo,
    },
  ), [userInfo, userTask?.formVariables]);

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

  const completeTask = useCallback((formData: FormSubmission) => {
    dispatch(completeTaskRequest({
      taskId: params.taskId,
      taskName: i18n.t(userTask?.name || '', { ns: REGULATION_NS }),
      processInstanceId: userTask?.processInstanceId,
      formData,
    }));
  }, [dispatch, i18n, params.taskId, userTask?.name, userTask?.processInstanceId]);

  const handleNavigation = useCallback((actionCode: string) => {
    dispatch(signTaskClean());
    completeTask({
      data: {
        ...preparedTaskData,
        [NAVIGATION_CODE]: actionCode,
      },
    });
  }, [completeTask, dispatch, preparedTaskData]);

  const handleSubmit = useCallback((submission: FormSubmission) => {
    completeTask(submission);
  }, [completeTask]);

  const handleSignText = useCallback((signature: string) => {
    dispatch(signTaskRequest({
      taskId: params.taskId,
      taskName: i18n.t(userTask?.name || '', { ns: REGULATION_NS }),
      processInstanceId: userTask?.processInstanceId,
      data: {
        data: preparedTaskData,
        signature,
      },
    }));
  }, [dispatch, params.taskId, i18n, userTask?.name, userTask?.processInstanceId, preparedTaskData]);

  const fileUrlTransformer = useCallback((component: FormComponent) => {
    if (!isFileComponent(component.type)) {
      return component;
    }
    const newUrl = `
          ${(component as FileComponent).url}/${userTask?.rootProcessInstanceId}/${userTask?.id}/${component.key}`;
    return {
      ...component,
      url: newUrl,
    };
  }, [userTask?.id, userTask?.rootProcessInstanceId]);

  useEffect(() => {
    dispatch(getTaskRequest(params.taskId));
    return function cleanup() {
      dispatch(completeTaskClean());
      dispatch(signTaskClean());
    };
  }, [dispatch, params.taskId]);

  useEffect(() => {
    return function cleanup() {
      dispatch(completeTaskClean());
      dispatch(getTaskClean());
      dispatch(signTaskClean());
    };
  }, [dispatch]);

  useEffect(() => {
    if (validationErrors.length > 0 || signValidationErrors.length > 0) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }
  }, [validationErrors, signValidationErrors]);

  useEffect(() => {
    // after saving draft we need to reset the form state
    if (isSaveDraftSuccess) {
      if (formRef.current) {
        formRef.current.setPristine(true);
        setFormDirty(false);
      }
    }
  }, [isSaveDraftSuccess]);

  const handleClickSave = useCallback((data: Record<string, unknown>) => {
    if (formRef.current) {
      const formioInstance = formRef.current;
      const isValid = formioInstance.checkValidity(formioInstance.data, true);
      if (isValid) {
        dispatch(saveTaskRequest({
          taskId: params.taskId,
          data,
        }));
      }
    }
  }, [dispatch, params.taskId]);

  const handleCustomEvent = useCallback((data: { type: string, data: FormSubmission; }) => {
    const { type, data: formData } = data;
    if (type === FORMIO_EVENT.NAVIGATION) {
      completeTask(formData);
    }
    if (type === FORMIO_EVENT.SAVE) {
      handleClickSave(formData.storageData || {});
    }
  }, [completeTask, handleClickSave]);

  const handleDirtyChange = useCallback((status?: boolean) => {
    setFormDirty(!!status);
  }, []);
  const handleFormReady = useCallback((instance: FormInstance) => {
    formRef.current = instance;
  }, []);

  const prepareFormValidationErrors = useMemo(() => {
    return validationErrors.concat(signValidationErrors).map(
      (validationError) => {
        if (validationError.details) {
          return { ...validationError, message: getLocalizedMessage(validationError.details, i18n, form) };
        }
        return validationError;
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, i18n.language, signValidationErrors, validationErrors]);

  return (
    <StandardLayout
      title={form?.title ? t(`${REGULATION_NS}:${form.title}`) : t('task.title')}
      titleVariant="h2"
      isLoading={isLoading || signWidgetLoading}
      backLink={{
        path: ROUTES.USER_TASK_LIST,
        title: t('task.backLinkCaption'),
        RouterNavLink,
      }}
      error={error || suspendedError}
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
          {
            !isSignNeeded && (
              <Box mb={4}>
                <FlashMessage
                  status="info"
                  message={t('domains:form.messages.mandatoryFields')}
                />
              </Box>
            )
          }
        </Grid>
      </Grid>
      <Grid container>
        <Grid item xs={12}>
          <Form
            formRef={forwardedRef}
            components={preparedComponents}
            onSubmit={handleSubmit}
            onCustomEvent={handleCustomEvent}
            submissionData={taskSubmission}
            validationErrors={prepareFormValidationErrors}
            readOnly={isSignNeeded}
            language={i18n.language}
            i18n={formI18n}
            validationMessagesProps={validationMessagesProps}
            evalContext={formEvalContext}
            componentsTransformer={fileUrlTransformer}
            onDirtyChange={handleDirtyChange}
            blackList={ENVIRONMENT_VARIABLES.emailBlacklist || []}
            fileMaxSize={ENVIRONMENT_VARIABLES.digitalDocumentsMaxFileSize}
            fileMaxTotalSize={ENVIRONMENT_VARIABLES.digitalDocumentsMaxTotalFileSize}
            onFormReady={handleFormReady}
          />
        </Grid>
      </Grid>
      <Grid container>
        <Grid item xs={12} tabletL={8}>
          {isSignNeeded && (
            <SignatureWidget
              digitalSignatureInfo={(
                <>
                  <Typography gutterBottom variant="textSmallCompact">
                    {t('components:signWidget.digitalSignatureInfoLine1')}
                  </Typography>
                  <Typography variant="textSmallCompact">
                    {t('components:signWidget.digitalSignatureInfoLine2')}
                  </Typography>
                </>
              )}
              signWidgetUri={ENVIRONMENT_VARIABLES.signWidgetUrl}
              signWidgetHeight={ENVIRONMENT_VARIABLES.signWidgetHeight}
              changeKeyButtonCaption={t('components:signWidget.changeKeyButton')}
              signButtonCaption={t('components:signWidget.signButton')}
              signDataTitle={t('components:signWidget.signDataTitle')}
              readKeyTitle={t('components:signWidget.readKeyTitle')}
              organizationCaption={t('components:signWidget.organization')}
              rnokppCaption={t('components:signWidget.rnokpp')}
              edrpouCaption={t('components:signWidget.edrpou')}
              xpathConfig={SIGN_WIDGET_XPATH_CONFIG}
              dataToSign={preparedTaskData}
              onSignText={handleSignText}
              onLoadingChange={setSignWidgetLoading}
              navigationButton={findComponents(
                form?.components || [],
                (component) => isNavigationButton(component.action),
              )}
              onNavigation={handleNavigation}
              errorButtonCaption={t('components:signWidget.errorButtonText')}
              qrCode={{
                title: t('components:signWidget.qrCode.title'),
                description: t('components:signWidget.qrCode.description'),
                timerText: t('components:signWidget.qrCode.timerText'),
                errorMessage: t('components:signWidget.qrCode.errorMessage'),
              }}
              infoMessage={(
                <Box mb={6} mt={8}>
                  <FlashMessage
                    status="info"
                    message={t('components:signWidget.sideBarContent')}
                  />
                </Box>
              )}
              i18n={{
                t: i18n.getFixedT(i18n.language, REGULATION_NS),
              }}
              mobile={{
                title: t('components:signWidget.mobile.title'),
                description: t('components:signWidget.mobile.description'),
                buttonText: t('components:signWidget.mobile.buttonText'),
                titleModal: t('components:signWidget.mobile.titleModal'),
              }}
            />
          )}
        </Grid>
      </Grid>
    </StandardLayout>
  );
}

export default forwardRef(TaskPage);
