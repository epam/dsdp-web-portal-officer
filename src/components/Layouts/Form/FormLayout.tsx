import React, {
  useCallback, useMemo, forwardRef, ForwardedRef, useRef,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { NavLink as RouterNavLink, useNavigate } from 'react-router';
import StandardLayout from 'components/Layouts/Standard';
import { NAVIGATION_CODE, NAVIGATION_PATH } from '#web-components/components/Form/constants';
import { FORMIO_EVENT, FormComponent, FormSubmission } from '#web-components/components/Form/types';
import { Formio } from '#web-components/exports/formio';
import Form, { FormioModule } from '#web-components/components/Form';
import { assignMultipleRefs } from '#web-components/utils/common';
import { ROUTES } from 'constants/routes';
import { prepareNavigationPath } from '#web-components/utils';
import { ErrorInfo } from '#shared/types/common';
import { getEvalContext, getResourceBundlesFromNamespaces } from '#shared/utils/common';
import { selectCurrentUserInfo } from 'store/currentUser';
import { FormEvalContext } from 'types/form';
import { FORM_RENDERER_NS, REGULATION_NS, SERVER_MESSAGES_NS } from '#shared/constants/common';
import Grid from '#web-components/components/Grid';

Formio.use(FormioModule);
Formio.setBaseUrl(ENVIRONMENT_VARIABLES?.apiUrl || window.location.origin);

type FormLayoutProps = {
  title: string,
  isLoading: boolean,
  components: FormComponent[],
  error?: ErrorInfo,
};

function FormLayout(props: FormLayoutProps, forwardedRef: ForwardedRef<Formio>) {
  const {
    title, isLoading, error, components,
  } = props;
  const formRef = useRef<Formio>();
  const { t, i18n } = useTranslation('pages');
  const userInfo = useSelector(selectCurrentUserInfo);
  const navigate = useNavigate();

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

  const formEvalContext = useMemo(() => getEvalContext<FormEvalContext>(
    ENVIRONMENT_VARIABLES.language,
    ENVIRONMENT_VARIABLES.supportedLanguages,
    {
      formVariables: null,
      currentUser: userInfo,
    },
  ), [userInfo]);

  const handleCustomEvent = useCallback((data: { type: string, data: FormSubmission }) => {
    const { type, data: formData } = data as {
      type: string,
      data: FormSubmission<{
        [NAVIGATION_CODE]: string,
        componentKey: string,
        pathname: string
      }>
    };
    if (type === FORMIO_EVENT.NAVIGATION) {
      if (formData.data[NAVIGATION_CODE]) {
        navigate(prepareNavigationPath(
          formData,
          formData.data[NAVIGATION_CODE],
          `${formData.data.componentKey}[0]`,
        ));
      }
      if (formData.data[NAVIGATION_PATH]) {
        navigate(prepareNavigationPath(formData, formData.data[NAVIGATION_PATH]));
      }
    }
  }, [navigate]);

  const MemoForm = useMemo(() => {
    return (
      <Form
        formRef={(node) => assignMultipleRefs(node, formRef, forwardedRef)}
        components={components}
        onSubmit={() => null}
        onCustomEvent={handleCustomEvent}
        language={i18n.language}
        blackList={ENVIRONMENT_VARIABLES.emailBlacklist || []}
        fileMaxSize={ENVIRONMENT_VARIABLES.digitalDocumentsMaxFileSize}
        fileMaxTotalSize={ENVIRONMENT_VARIABLES.digitalDocumentsMaxTotalFileSize}
        i18n={formI18n}
        evalContext={formEvalContext}
      />
    );
  }, [components, formEvalContext, formI18n, forwardedRef, handleCustomEvent, i18n.language]);

  return (
    <StandardLayout
      title={title}
      titleVariant="h2"
      isLoading={isLoading}
      backLink={{
        path: ROUTES.CARD_LIST,
        title: t('cardList.title'),
        RouterNavLink,
      }}
      error={error}
    >
      <Grid container>
        <Grid item xs={12}>
          {MemoForm}
        </Grid>
      </Grid>
    </StandardLayout>
  );
}

export default forwardRef(FormLayout);
