import React from 'react';
import {
  vi, describe, it, expect, beforeEach, afterEach,
} from 'vitest';
import {
  getProcessDefinitionFormClean,
  getProcessDefinitionFormRequest,
  startProcessWithFormClean,
  startProcessWithFormRequest,
} from 'store/processDefinitions';
import { ROUTES } from 'constants/routes';
import { getCommonReduxMockState } from 'utils/testUtils';
import { ERROR_TYPE } from '#shared/types/common';
import { portalRender as render, screen, act } from '#shared/utils/testUtils';

import StartForm from '../StartForm';

const { formPropsRef, layoutPropsRef, promptPropsRef } = vi.hoisted(() => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- captures arbitrary props of the mocked Form
  formPropsRef: { current: null as any },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- captures arbitrary props of the mocked layout
  layoutPropsRef: { current: null as any },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- captures arbitrary props of the mocked prompt
  promptPropsRef: { current: null as any },
}));

vi.mock('#web-components/components/Form', () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- mocked component accepts arbitrary props
  default: (props: any) => {
    formPropsRef.current = props;
    return <div data-xpath="form" />;
  },
}));

vi.mock('components/Layouts/Standard', () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- mocked component accepts arbitrary props
  default: (props: any) => {
    layoutPropsRef.current = props;
    return (
      <div data-xpath="standard-layout">
        <h1>{props.title}</h1>
        {props.children}
      </div>
    );
  },
}));

vi.mock('#shared/utils/RouterPrompt', () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- mocked component accepts arbitrary props
  default: (props: any) => {
    promptPropsRef.current = props;
    return null;
  },
}));

vi.mock('react-router', async (importOriginal) => {
  const router: typeof import('react-router') = await importOriginal();
  return {
    ...router,
    useParams: () => ({ processDefinitionKey: 'process-key' }),
  };
});

const encodeQueryData = (data: unknown) => btoa(JSON.stringify(data))
  .replace(/\+/g, '-')
  .replace(/\//g, '_')
  .replace(/=+$/, '');

const textField = { key: 'name', label: 'Name', type: 'textfield' };
const submitButton = {
  key: 'submit', type: 'button', action: 'submit', label: 'Submit',
};
const saveButton = {
  key: 'save', type: 'button', action: 'save', label: 'Save',
};

interface StateParams {
  form?: Record<string, unknown> | null;
  formData?: Record<string, unknown>;
  isLoading?: boolean;
  formErrors?: Array<Record<string, unknown>>;
  processErrors?: Array<Record<string, unknown>>;
  startErrors?: Array<Record<string, unknown>>;
}

const createState = ({
  form = { title: 'processTitle', components: [textField] },
  formData,
  isLoading = false,
  formErrors,
  processErrors,
  startErrors,
}: StateParams = {}) => getCommonReduxMockState({
  currentUser: { info: { fullName: 'John Doe' } },
  processDefinitions: { form, formData },
  asyncAction: {
    asyncActionMap: {
      'processDefinitions/getProcessDefinitionForm': { isLoading, errors: formErrors },
      'processDefinitions/getProcessDefinition': { isLoading: false, errors: processErrors },
      'processDefinitions/startProcessWithForm': { isLoading: false, errors: startErrors },
    },
  },
});

const renderPage = (state = createState(), search = '') => {
  const dispatchMock = vi.fn();
  const result = render(<StartForm />, {
    preloadedState: state,
    dispatchMock,
    locationSettings: `/process-list/process-key/start-form${search}`,
  });
  return { ...result, dispatchMock };
};

describe('StartForm', () => {
  beforeEach(() => {
    formPropsRef.current = null;
    layoutPropsRef.current = null;
    promptPropsRef.current = null;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('lifecycle', () => {
    it('should request process definition form on mount', () => {
      const { dispatchMock } = renderPage();

      expect(dispatchMock).toHaveBeenCalledWith(getProcessDefinitionFormRequest('process-key'));
    });

    it('should clean form and start state on unmount', () => {
      const { dispatchMock, unmount } = renderPage();
      dispatchMock.mockClear();

      unmount();

      expect(dispatchMock).toHaveBeenCalledWith(getProcessDefinitionFormClean());
      expect(dispatchMock).toHaveBeenCalledWith(startProcessWithFormClean());
    });
  });

  describe('layout', () => {
    it('should render translated title, back link, info message and form', () => {
      renderPage(createState({ isLoading: true }));

      expect(screen.getByRole('heading', { name: 'regulation:processTitle' })).toBeInTheDocument();
      expect(screen.getByText('domains:form.messages.mandatoryFields')).toBeInTheDocument();
      expect(screen.getByTestId('form')).toBeInTheDocument();
      expect(layoutPropsRef.current).toEqual(expect.objectContaining({
        titleVariant: 'h2',
        isLoading: true,
        error: undefined,
        backLink: expect.objectContaining({
          path: ROUTES.PROCESS_LIST,
          title: 'startForm.backLinkCaption',
        }),
      }));
    });

    it('should render empty title and no components when form is not loaded', () => {
      renderPage(createState({ form: null }));

      expect(layoutPropsRef.current.title).toBe('');
      expect(formPropsRef.current.components).toEqual([]);
    });

    it('should pass process definition error to layout', () => {
      const processError = { message: 'process error' };
      const formError = { message: 'form error' };
      renderPage(createState({ processErrors: [processError], formErrors: [formError] }));

      expect(layoutPropsRef.current.error).toEqual(processError);
    });

    it('should fall back to form error when there is no process definition error', () => {
      const formError = { message: 'form error' };
      renderPage(createState({ formErrors: [formError] }));

      expect(layoutPropsRef.current.error).toEqual(formError);
    });
  });

  describe('form', () => {
    it('should filter out save buttons and keep other components', () => {
      renderPage(createState({ form: { title: 't', components: [textField, submitButton, saveButton] } }));

      expect(formPropsRef.current.components).toEqual([textField, submitButton]);
    });

    it('should pass language, eval context and default env props', () => {
      renderPage();

      const props = formPropsRef.current;
      expect(props.language).toBe('en');
      expect(props.blackList).toEqual([]);
      expect(props.i18n).toEqual(expect.objectContaining({ language: 'en' }));
      expect(props.evalContext).toEqual(expect.objectContaining({
        formVariables: null,
        currentUser: { fullName: 'John Doe' },
      }));
      expect(props.validationMessagesProps.flashMessagesProps.xpathConfig).toEqual(expect.objectContaining({
        messageBlock: expect.any(String),
        titleBlock: expect.any(String),
      }));
    });

    it('should pass email blacklist from environment when defined', () => {
      ENVIRONMENT_VARIABLES.emailBlacklist = ['spam.com'];
      try {
        renderPage();
        expect(formPropsRef.current.blackList).toEqual(['spam.com']);
      } finally {
        delete ENVIRONMENT_VARIABLES.emailBlacklist;
      }
    });

    it('should dispatch start process request on submit', () => {
      const { dispatchMock } = renderPage();
      const submission = { data: { name: 'John' } };

      formPropsRef.current.onSubmit(submission);

      expect(dispatchMock).toHaveBeenCalledWith(startProcessWithFormRequest({
        processDefinitionKey: 'process-key',
        formData: submission,
      }));
    });

    it('should enable router prompt when form becomes dirty', () => {
      renderPage();
      expect(promptPropsRef.current.enabled).toBe(false);
      expect(promptPropsRef.current).toEqual(expect.objectContaining({
        okText: 'components:routerPrompt.okText',
        cancelText: 'components:routerPrompt.cancelText',
        text: 'components:routerPrompt.text',
        title: 'components:routerPrompt.title',
      }));

      act(() => {
        formPropsRef.current.onDirtyChange(true);
      });

      expect(promptPropsRef.current.enabled).toBe(true);
    });
  });

  describe('submission data', () => {
    it('should use stored start form data when query has no data', () => {
      renderPage(createState({ formData: { data: { name: 'Stored' } } }));

      expect(formPropsRef.current.submissionData).toEqual({ data: { name: 'Stored' } });
    });

    it('should use data from query parameter when present', () => {
      renderPage(
        createState({ formData: { data: { name: 'Stored' } } }),
        `?data=${encodeQueryData({ name: 'FromQuery' })}`,
      );

      expect(formPropsRef.current.submissionData).toEqual({ data: { name: 'FromQuery' } });
    });

    it('should fall back to stored data when query data is not valid JSON', () => {
      renderPage(
        createState({ formData: { data: { name: 'Stored' } } }),
        `?data=${btoa('not-json')}`,
      );

      expect(formPropsRef.current.submissionData).toEqual({ data: { name: 'Stored' } });
    });

    it('should fall back to stored data when query data is an empty object', () => {
      renderPage(createState(), `?data=${encodeQueryData({})}`);

      expect(formPropsRef.current.submissionData).toEqual({ data: {} });
    });
  });

  describe('validation errors', () => {
    it('should not scroll when there are no validation errors', () => {
      const scrollSpy = vi.spyOn(window, 'scrollTo');
      renderPage();

      expect(scrollSpy).not.toHaveBeenCalled();
      expect(formPropsRef.current.validationErrors).toEqual([]);
    });

    it('should scroll to top and localize validation errors with details', () => {
      const scrollSpy = vi.spyOn(window, 'scrollTo');
      const errorWithDetails = {
        type: ERROR_TYPE.VALIDATION,
        message: 'raw',
        details: { field: 'name', message: 'is required', value: '' },
      };
      const errorWithoutDetails = { type: ERROR_TYPE.VALIDATION, message: 'plain message' };

      renderPage(createState({
        startErrors: [errorWithDetails, errorWithoutDetails, { type: ERROR_TYPE.CRITICAL, message: 'skip' }],
      }));

      expect(scrollSpy).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'smooth' });
      expect(formPropsRef.current.validationErrors).toEqual([
        { ...errorWithDetails, message: 'regulation:Name: is required' },
        errorWithoutDetails,
      ]);
    });
  });
});
