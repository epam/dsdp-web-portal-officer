import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import { ErrorInfo } from '#shared/types/common';
import { ProcessDefinition, ProcessDefinitionGroupData } from '#shared/types/processDefinition';
import { REGULATION_NS } from '#shared/constants/common';
import { ROUTES } from 'constants/routes';
import { ROLES } from 'constants/roles';

import ProcessListPage from '../ProcessListPage';

vi.mock('components/Layouts/Standard', () => ({
  default: ({
    title, description, isLoading, error, children,
  }: Readonly<{
    title: string, description?: string, isLoading?: boolean, error?: ErrorInfo, children?: React.ReactNode,
  }>) => (
    <div data-xpath="standard-layout" data-loading={String(!!isLoading)}>
      <h1>{title}</h1>
      <p>{description}</p>
      {error && <div data-xpath="layout-error">{error.message}</div>}
      {children}
    </div>
  ),
}));

const createProcess = (overrides: Partial<ProcessDefinition>) => ({
  id: 'id',
  key: 'key',
  name: 'name',
  formKey: '',
  ...overrides,
}) as ProcessDefinition;

const processGroupData: ProcessDefinitionGroupData = {
  groups: [{
    name: 'group-name',
    processDefinitions: [createProcess({ id: 'grouped-id', key: 'grouped-key', name: 'grouped-process' })],
  }],
  ungrouped: [
    createProcess({ id: 'no-form-id', key: 'no-form-key', name: 'no-form-process' }),
    createProcess({
      id: 'form-id', key: 'form-key', name: 'form-process', formKey: 'form',
    }),
  ],
};

const i18nT = vi.fn((key: string) => `localized-${key}`);
const getProcessGroupData = vi.fn();
const startProcess = vi.fn();
const navigate = vi.fn();

const getProps = (overrides: Record<string, unknown> = {}) => ({
  processGroupData,
  isLoading: false,
  userInfo: null,
  error: undefined,
  getProcessGroupData,
  startProcess,
  t: (key: string) => key,
  i18n: { t: i18nT, language: 'en' },
  classes: {},
  router: { navigate, location: {}, params: {} },
  ...overrides,
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- partial i18n/router mocks for class component props
}) as any;

describe('ProcessListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should load process group data on mount', () => {
    render(<ProcessListPage {...getProps()} />);

    expect(getProcessGroupData).toHaveBeenCalledTimes(1);
  });

  it('should render title, description and localized groups and processes', () => {
    render(<ProcessListPage {...getProps()} />);

    expect(screen.getByText('processList.title')).toBeInTheDocument();
    expect(screen.getByText('processList.description')).toBeInTheDocument();
    expect(screen.getByTestId('processList.groups.groupsTitle')).toHaveTextContent('processList.groups.groupsTitle');
    expect(screen.getByTestId('processList.groups.ungroupsTitle'))
      .toHaveTextContent('processList.groups.ungroupsTitle');
    expect(screen.getByText('localized-group-name')).toBeInTheDocument();
    expect(screen.getByText('localized-no-form-process')).toBeInTheDocument();
    expect(screen.getByText('localized-form-process')).toBeInTheDocument();
    expect(i18nT).toHaveBeenCalledWith('grouped-process', { ns: REGULATION_NS, nsSeparator: false });
    expect(screen.queryByText('processList.list.emptyPlaceholder.message')).not.toBeInTheDocument();
  });

  it('should start process without going to first task for user without roles', () => {
    render(<ProcessListPage {...getProps()} />);

    fireEvent.click(screen.getByText('localized-no-form-process'));

    expect(startProcess).toHaveBeenCalledWith({ processDefinitionKey: 'no-form-key', goToFirstTask: false });
    expect(navigate).not.toHaveBeenCalled();
  });

  it('should start process without going to first task for registered user', () => {
    render(<ProcessListPage {...getProps({ userInfo: { roles: ['officer'] } })} />);

    fireEvent.click(screen.getByText('localized-no-form-process'));

    expect(startProcess).toHaveBeenCalledWith({ processDefinitionKey: 'no-form-key', goToFirstTask: false });
  });

  it('should start process and go to first task for unregistered user', () => {
    render(<ProcessListPage {...getProps({ userInfo: { roles: [ROLES.UNREGISTERED] } })} />);

    fireEvent.click(screen.getByText('localized-no-form-process'));

    expect(startProcess).toHaveBeenCalledWith({ processDefinitionKey: 'no-form-key', goToFirstTask: true });
  });

  it('should navigate to start form when process has form key', () => {
    render(<ProcessListPage {...getProps()} />);

    fireEvent.click(screen.getByText('localized-form-process'));

    expect(navigate).toHaveBeenCalledWith(ROUTES.PROCESS_START_FORM.replace(':processDefinitionKey', 'form-key'));
    expect(startProcess).not.toHaveBeenCalled();
  });

  it('should show grouped processes after group selection', () => {
    render(<ProcessListPage {...getProps()} />);

    fireEvent.click(screen.getByText('localized-group-name'));

    expect(screen.getByText('localized-grouped-process')).toBeInTheDocument();
  });

  it('should show empty placeholder when there are no processes', () => {
    render(<ProcessListPage {...getProps({ processGroupData: { groups: [], ungrouped: [] } })} />);

    expect(screen.getByText('processList.list.emptyPlaceholder.message')).toBeInTheDocument();
    expect(screen.getByText('processList.list.emptyPlaceholder.description')).toBeInTheDocument();
    expect(screen.queryByTestId('processList.groups.ungroupsTitle')).not.toBeInTheDocument();
  });

  it('should not show empty placeholder while loading', () => {
    render(<ProcessListPage {...getProps({ processGroupData: { groups: [], ungrouped: [] }, isLoading: true })} />);

    expect(screen.queryByText('processList.list.emptyPlaceholder.message')).not.toBeInTheDocument();
    expect(screen.getByTestId('standard-layout')).toHaveAttribute('data-loading', 'true');
  });

  it('should pass error to layout', () => {
    render(<ProcessListPage {...getProps({ error: { message: 'process error' } })} />);

    expect(screen.getByTestId('layout-error')).toHaveTextContent('process error');
  });
});
