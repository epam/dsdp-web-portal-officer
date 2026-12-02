import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { getFormRequest } from 'store/forms';
import { getCommonReduxMockState } from 'utils/testUtils';
import { portalRender as render, screen } from '#shared/utils/testUtils';

import FormPage from '../FormPage';

const { layoutPropsRef } = vi.hoisted(() => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- captures arbitrary props of the mocked layout
  layoutPropsRef: { current: null as any },
}));

vi.mock('components/Layouts/Form', () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- mocked component accepts arbitrary props
  default: (props: any) => {
    layoutPropsRef.current = props;
    return <div data-xpath="form-layout">{props.title}</div>;
  },
}));

vi.mock('react-router', async (importOriginal) => {
  const router: typeof import('react-router') = await importOriginal();
  return {
    ...router,
    useParams: () => ({ formId: 'form-1' }),
  };
});

const formError = { message: 'Form error' };

const createState = ({
  form, isLoading = false, error,
}: { form?: Record<string, unknown> | null, isLoading?: boolean, error?: Record<string, unknown> }) => (
  getCommonReduxMockState({
    asyncAction: {
      asyncActionMap: {
        'forms/getForm': { isLoading, errors: error ? [error] : undefined },
      },
    },
    forms: { form },
  })
);

describe('FormPage', () => {
  beforeEach(() => {
    layoutPropsRef.current = null;
  });

  it('should request form by id from route params on mount', () => {
    const dispatchMock = vi.fn();

    render(<FormPage />, { preloadedState: createState({ form: null }), dispatchMock });

    expect(dispatchMock).toHaveBeenCalledWith(getFormRequest('form-1'));
  });

  it('should render form layout with translated title, components, loading and error', () => {
    const components = [{ key: 'field', type: 'textfield' }];

    render(<FormPage />, {
      preloadedState: createState({
        form: { title: 'myForm', components },
        isLoading: true,
        error: formError,
      }),
      dispatchMock: vi.fn(),
    });

    expect(screen.getByTestId('form-layout')).toHaveTextContent('regulation:myForm');
    expect(layoutPropsRef.current).toEqual({
      title: 'regulation:myForm',
      isLoading: true,
      components,
      error: formError,
    });
  });

  it('should pass empty title and components when form is not loaded', () => {
    render(<FormPage />, { preloadedState: createState({ form: null }), dispatchMock: vi.fn() });

    expect(layoutPropsRef.current).toEqual({
      title: '',
      isLoading: false,
      components: [],
      error: undefined,
    });
  });
});
