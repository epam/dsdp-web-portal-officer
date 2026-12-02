import React from 'react';
import {
  vi, describe, it, expect, afterAll,
} from 'vitest';

import { getTaskRequest, saveTaskRequest } from 'store/userTask';
import { getCommonReduxMockState } from 'utils/testUtils';
import {
  portalRender as render,
  act,
  fireEvent,
  screen,
} from '#shared/utils/testUtils';
import { Formio } from '#web-components/exports/formio';

import TaskPage from '../TaskPage';

vi.mock('#web-components-regional/components/SignatureWidget', () => ({ default: () => 'SignatureWidget' }));
vi.mock('#shared/utils/RouterPrompt', () => ({ default: ({ children }: any) => children }));

const submitButtonComponent = {
  autofocus: false,
  input: true,
  label: 'Submit',
  tableView: false,
  key: 'submit',
  size: 'md',
  leftIcon: '',
  rightIcon: '',
  block: false,
  disableOnInvalid: false,
  action: 'submit',
  theme: 'primary',
  type: 'button',
};

const inputRequiredComponent = {
  input: true,
  inputType: 'text',
  inputMask: '',
  label: 'Input Test',
  key: 'input',
  defaultValue: 'test',
  placeholder: 'Input Test',
  hidden: false,
  validate: {
    required: true,
  },
  validateOn: 'change',
  conditional: {
    show: '',
    when: null,
    eq: '',
  },
  type: 'textfieldLatest',
  labelPosition: 'top',
  inputFormat: 'plain',
};

const createState = ({ components = [], eSign }: { components?: Array<Record<string, unknown>>, eSign?: boolean }) => {
  return getCommonReduxMockState({
    userTask: {
      form: {
        components,
      },
      data: {
        eSign,
      },
    },
  });
};

describe('TaskPage', () => {
  afterAll(() => {
    vi.clearAllMocks();
  });
  describe('initial render', () => {
    it('should get initial data', () => {
      const dispatchMock = vi.fn();

      render(<TaskPage />, { preloadedState: createState({}), dispatchMock });

      expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({ type: getTaskRequest.type }));
    });

    it('should not render formio submit if signature is present', () => {
      const dispatchMock = vi.fn();

      const { container } = render(<TaskPage />, {
        preloadedState: createState({ components: [submitButtonComponent], eSign: true }),
        dispatchMock,
      });

      expect(container.getElementsByClassName('formio-component-submit')).toHaveLength(0);
    });
  });

  // waiting for formio is unstable and sometimes fails on a pipeline. Only for local use.
  describe.skip('save partial', () => {
    it('should call save if data is valid', async () => {
      const dispatchMock = vi.fn();
      const ref = React.createRef<Formio>();

      render(<TaskPage ref={ref} />, {
        preloadedState: createState({ components: [inputRequiredComponent, submitButtonComponent] }),
        dispatchMock,
      });
      const saveButton = screen.getByRole('button', { name: 'sideBar.saveButton' });

      await act(async () => {
        // need to wait for formio to load
        await ref.current.instance.ready;
        fireEvent.click(saveButton);
      });

      expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({ type: saveTaskRequest.type }));
    });

    it('should not call save if data is invalid', async () => {
      const dispatchMock = vi.fn();
      const ref = React.createRef<Formio>();

      render(<TaskPage ref={ref} />, {
        preloadedState: createState({
          components: [
            {
              ...inputRequiredComponent,
              defaultValue: '',
            },
            submitButtonComponent,
          ],
        }),
        dispatchMock,
      });
      const saveButton = screen.getByRole('button', { name: 'sideBar.saveButton' });

      await act(async () => {
        // need to wait for formio to load
        await ref.current.instance.ready;
        fireEvent.click(saveButton);
      });

      expect(dispatchMock).not.toHaveBeenCalledWith(expect.objectContaining({ type: saveTaskRequest.type }));
    });
  });
});
