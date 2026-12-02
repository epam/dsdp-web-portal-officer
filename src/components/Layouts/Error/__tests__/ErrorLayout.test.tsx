import React from 'react';
import {
  vi, describe, it, expect, beforeEach, afterEach,
} from 'vitest';
import { ERROR_TYPE, ErrorInfo } from '#shared/types/common';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import { ROUTES } from 'constants/routes';

import ErrorLayout from '../ErrorLayout';

const {
  navigateMock, changeLanguageMock, layoutPropsRef,
} = vi.hoisted(() => ({
  navigateMock: vi.fn(),
  changeLanguageMock: vi.fn(),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- captures arbitrary props of the mocked layout
  layoutPropsRef: { current: null as any },
}));

vi.mock('react-i18next', () => {
  const t = (key: string) => key;
  return {
    useTranslation: () => ({
      t,
      i18n: {
        language: 'en',
        options: { nsSeparator: ':' },
        t,
        changeLanguage: changeLanguageMock,
      },
    }),
  };
});

vi.mock('localization', () => ({
  default: {
    t: (key: string) => `translated:${key}`,
    exists: (key: string) => key.startsWith('known.'),
  },
}));

vi.mock('react-router', async (importOriginal) => {
  const router: typeof import('react-router') = await importOriginal();
  return {
    ...router,
    useNavigate: () => navigateMock,
  };
});

vi.mock('#web-components/components/Layouts/Error', () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- mocked component accepts arbitrary props
  default: (props: any) => {
    layoutPropsRef.current = props;
    return (
      <div data-xpath="error-layout-common">
        <div data-xpath="topbar">{props.topbar}</div>
        <button type="button" onClick={() => props.onBackLinkClick('/some-path')}>back-with-path</button>
        <button type="button" onClick={() => props.onBackLinkClick()}>back-without-path</button>
      </div>
    );
  },
}));

vi.mock('#web-components/components/LanguageSwitcher', () => ({
  default: ({ language, languageList, onChange }: {
    language: string, languageList: string[], onChange: (lang: string) => void,
  }) => (
    <div data-xpath="language-switcher" data-language={language}>
      {languageList.map((lang) => (
        <button key={lang} type="button" onClick={() => onChange(lang)}>{`lang-${lang}`}</button>
      ))}
    </div>
  ),
}));

describe('ErrorLayout', () => {
  const initialLanguages = ENVIRONMENT_VARIABLES.supportedLanguages;

  beforeEach(() => {
    layoutPropsRef.current = null;
    navigateMock.mockClear();
    changeLanguageMock.mockClear();
  });

  afterEach(() => {
    ENVIRONMENT_VARIABLES.supportedLanguages = initialLanguages;
  });

  it('should render common error layout with default props', () => {
    render(<ErrorLayout error={{ componentProps: { title: 'prop title' } } as ErrorInfo} />);

    expect(screen.getByTestId('error-layout-common')).toBeInTheDocument();
    const props = layoutPropsRef.current;
    expect(props).toEqual(expect.objectContaining({
      reloadButtonCaption: 'errorLayout.reloadPage',
      defaultErrorTitle: 'errorLayout.errorTitle',
      defaultBackLinkTitle: 'errorLayout.backToHome',
      defaultMessage: 'errorLayout.smthWentWrong',
      defaultDescription: 'errorLayout.reloadPageAndContactAdministrator',
      homePath: ROUTES.HOME,
      appTitle: 'text:appTitle',
      systemError: undefined,
      supportEmail: {
        title: 'errorLayout.needHelp',
        description: 'errorLayout.copySystemErrorDescription',
        email: REGISTRY_ENVIRONMENT_VARIABLES.supportEmail,
        subject: 'errors:supportEmail.subject',
        body: 'errors:supportEmail.body',
      },
    }));
  });

  it('should resolve i18n fields of error and its component props', () => {
    render(
      <ErrorLayout
        error={{
          message: 'known.message',
          componentProps: {
            title: 'plain title',
            description: { key: 'known.description' },
            backLinkTitle: { key: 'unknown.backLinkTitle' },
            backLink: '/back',
          },
        } as unknown as ErrorInfo}
      />,
    );

    const { error } = layoutPropsRef.current;
    expect(error.message).toBe('translated:known.message');
    expect(error.componentProps).toEqual({
      title: 'plain title',
      description: 'translated:known.description',
      backLinkTitle: undefined,
      backLink: '/back',
    });
  });

  it('should leave componentProps undefined when error has none', () => {
    render(<ErrorLayout error={{ message: 'plain message' } as ErrorInfo} />);

    expect(layoutPropsRef.current.error.message).toBe('plain message');
    expect(layoutPropsRef.current.error.componentProps).toBeUndefined();
  });

  it('should use rate limit error props for 429 status', () => {
    render(<ErrorLayout error={{ httpStatus: 429, message: 'original' } as ErrorInfo} />);

    const { error } = layoutPropsRef.current;
    expect(error.type).toBe(ERROR_TYPE.CRITICAL);
    expect(error.message).toBeUndefined();
    expect(error.componentProps).toEqual(expect.objectContaining({
      description: 'translated:errors:rateLimit.description',
      hasRefreshBtn: true,
      hideNavigation: true,
    }));
  });

  it('should provide system error info with page url only when traceId is absent', () => {
    render(<ErrorLayout error={{ isSystemError: true } as ErrorInfo} />);

    expect(layoutPropsRef.current.systemError).toEqual({
      title: 'errorLayout.systemErrorDescription',
      fields: [{ name: 'errorLayout.pageUrl', value: window.location.href }],
    });
  });

  it('should put traceId first in system error info', () => {
    render(<ErrorLayout error={{ isSystemError: true, traceId: 'trace-1' } as ErrorInfo} />);

    expect(layoutPropsRef.current.systemError.fields).toEqual([
      { name: 'errorLayout.traceId', value: 'trace-1' },
      { name: 'errorLayout.pageUrl', value: window.location.href },
    ]);
  });

  it('should navigate on back link click only when path is provided', () => {
    render(<ErrorLayout error={{} as ErrorInfo} />);

    fireEvent.click(screen.getByRole('button', { name: 'back-without-path' }));
    expect(navigateMock).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'back-with-path' }));
    expect(navigateMock).toHaveBeenCalledWith('/some-path');
  });

  it('should render language switcher and change language', () => {
    render(<ErrorLayout error={{} as ErrorInfo} />);

    expect(screen.getByTestId('language-switcher')).toHaveAttribute('data-language', 'en');
    fireEvent.click(screen.getByRole('button', { name: 'lang-uk' }));
    expect(changeLanguageMock).toHaveBeenCalledWith('uk');
  });

  it('should not render language switcher when no languages are supported', () => {
    ENVIRONMENT_VARIABLES.supportedLanguages = [];
    render(<ErrorLayout error={{} as ErrorInfo} />);

    expect(screen.queryByTestId('language-switcher')).not.toBeInTheDocument();
  });
});
