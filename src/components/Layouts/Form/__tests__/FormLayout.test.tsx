import React from 'react';
import {
  vi, describe, it, expect, beforeEach, afterEach,
} from 'vitest';
import { ErrorInfo } from '#shared/types/common';
import { FORMIO_EVENT } from '#web-components/components/Form/types';
import { NAVIGATION_CODE, NAVIGATION_PATH } from '#web-components/components/Form/constants';
import { Formio } from '#web-components/exports/formio';
import { portalRender as render, screen } from '#shared/utils/testUtils';
import { ROUTES } from 'constants/routes';
import { getCommonReduxMockState } from 'utils/testUtils';

import FormLayout from '../FormLayout';

const {
  navigateMock, formPropsRef, layoutPropsRef, formInstance,
} = vi.hoisted(() => ({
  navigateMock: vi.fn(),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- captures arbitrary props of the mocked Form
  formPropsRef: { current: null as any },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- captures arbitrary props of the mocked layout
  layoutPropsRef: { current: null as any },
  formInstance: { id: 'formio-instance' },
}));

vi.mock('#web-components/exports/formio', () => ({
  Formio: { use: vi.fn(), setBaseUrl: vi.fn() },
}));

vi.mock('#web-components/components/Form', () => ({
  FormioModule: { name: 'FormioModule' },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- mocked component accepts arbitrary props
  default: (props: any) => {
    formPropsRef.current = props;
    props.formRef(formInstance);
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

vi.mock('react-router', async (importOriginal) => {
  const router: typeof import('react-router') = await importOriginal();
  return {
    ...router,
    useNavigate: () => navigateMock,
  };
});

const userInfo = { fullName: 'John Doe' };
const preloadedState = getCommonReduxMockState({ currentUser: { info: userInfo } });
const components = [{ key: 'name', type: 'textfield' }];

const renderLayout = (props: Partial<React.ComponentProps<typeof FormLayout>> = {}) => render(
  <FormLayout title="Form title" isLoading={false} components={components} {...props} />,
  { preloadedState },
);

describe('FormLayout', () => {
  beforeEach(() => {
    formPropsRef.current = null;
    layoutPropsRef.current = null;
    navigateMock.mockClear();
  });

  it('should register formio module and base url on import', () => {
    expect(Formio.use).toHaveBeenCalledWith({ name: 'FormioModule' });
    expect(Formio.setBaseUrl).toHaveBeenCalledWith(window.location.origin);
  });

  it('should render standard layout with passed props and back link to card list', () => {
    const error = { message: 'err' } as ErrorInfo;
    renderLayout({ isLoading: true, error });

    expect(screen.getByRole('heading', { name: 'Form title' })).toBeInTheDocument();
    expect(screen.getByTestId('form')).toBeInTheDocument();
    expect(layoutPropsRef.current).toEqual(expect.objectContaining({
      title: 'Form title',
      titleVariant: 'h2',
      isLoading: true,
      error,
      backLink: expect.objectContaining({
        path: ROUTES.CARD_LIST,
        title: 'cardList.title',
      }),
    }));
  });

  it('should pass components, language and eval context to the form', () => {
    renderLayout();

    const props = formPropsRef.current;
    expect(props.components).toBe(components);
    expect(props.language).toBe('en');
    expect(props.blackList).toEqual([]);
    expect(props.i18n).toEqual(expect.objectContaining({ language: 'en' }));
    expect(props.evalContext).toEqual(expect.objectContaining({ currentUser: userInfo, formVariables: null }));
    expect(props.onSubmit()).toBeNull();
  });

  it('should use email blacklist from environment when defined', () => {
    ENVIRONMENT_VARIABLES.emailBlacklist = ['spam.com'];
    try {
      renderLayout();
      expect(formPropsRef.current.blackList).toEqual(['spam.com']);
    } finally {
      delete ENVIRONMENT_VARIABLES.emailBlacklist;
    }
  });

  it('should assign form instance to object forwarded ref', () => {
    const ref = React.createRef<Formio>();
    renderLayout({ ref });

    expect(ref.current).toBe(formInstance);
  });

  it('should assign form instance to callback forwarded ref', () => {
    const ref = vi.fn();
    renderLayout({ ref });

    expect(ref).toHaveBeenCalledWith(formInstance);
  });

  describe('custom events', () => {
    it('should navigate by navigation code with component key property path', () => {
      renderLayout();

      formPropsRef.current.onCustomEvent({
        type: FORMIO_EVENT.NAVIGATION,
        data: {
          data: {
            [NAVIGATION_CODE]: '/cards/{id}',
            componentKey: 'grid',
            grid: [{ id: '42' }],
          },
        },
      });

      expect(navigateMock).toHaveBeenCalledTimes(1);
      expect(navigateMock).toHaveBeenCalledWith('/cards/42');
    });

    it('should navigate by navigation path', () => {
      renderLayout();

      formPropsRef.current.onCustomEvent({
        type: FORMIO_EVENT.NAVIGATION,
        data: {
          data: {
            [NAVIGATION_PATH]: '/items/{itemId}',
            itemId: '7',
          },
        },
      });

      expect(navigateMock).toHaveBeenCalledTimes(1);
      expect(navigateMock).toHaveBeenCalledWith('/items/7');
    });

    it('should not navigate when navigation event has neither code nor path', () => {
      renderLayout();

      formPropsRef.current.onCustomEvent({ type: FORMIO_EVENT.NAVIGATION, data: { data: {} } });

      expect(navigateMock).not.toHaveBeenCalled();
    });

    it('should ignore non navigation events', () => {
      renderLayout();

      formPropsRef.current.onCustomEvent({
        type: 'other.event',
        data: { data: { [NAVIGATION_PATH]: '/items' } },
      });

      expect(navigateMock).not.toHaveBeenCalled();
    });
  });

  describe('base url', () => {
    const initialApiUrl = ENVIRONMENT_VARIABLES.apiUrl;

    afterEach(() => {
      ENVIRONMENT_VARIABLES.apiUrl = initialApiUrl;
    });

    it('should use api url from environment when defined', async () => {
      ENVIRONMENT_VARIABLES.apiUrl = 'https://api.example.com';
      vi.resetModules();

      const { Formio: FreshFormio } = await import('#web-components/exports/formio');
      await import('../FormLayout');

      expect(FreshFormio.setBaseUrl).toHaveBeenCalledWith('https://api.example.com');
    });
  });
});
