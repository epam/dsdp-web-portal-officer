import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';

import PendingTasksTableAction from '../PendingTasksTableAction';

const onExecute = vi.fn();
const onClaim = vi.fn();

const baseProps = {
  taskId: 'taskId',
  taskName: 'taskName',
  onExecute,
  onClaim,
  isDisabled: false,
  hasAssignee: true,
};

describe('PendingTasksTableAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('when task has assignee', () => {
    it('should render execute action button', () => {
      render(<PendingTasksTableAction {...baseProps} />);

      const button = screen.getByTestId('components.pendingTasksTable.executeAction');
      expect(button).toHaveTextContent('components.pendingTasksTable.executeAction');
      expect(button).toBeEnabled();
      expect(screen.queryByTestId('components.pendingTasksTable.acceptAction')).not.toBeInTheDocument();
    });

    it('should call onExecute with task id on click', () => {
      render(<PendingTasksTableAction {...baseProps} />);

      fireEvent.click(screen.getByTestId('components.pendingTasksTable.executeAction'));

      expect(onExecute).toHaveBeenCalledWith('taskId');
      expect(onClaim).not.toHaveBeenCalled();
    });
  });

  describe('when task has no assignee', () => {
    it('should render accept action button', () => {
      render(<PendingTasksTableAction {...baseProps} hasAssignee={false} />);

      const button = screen.getByTestId('components.pendingTasksTable.acceptAction');
      expect(button).toHaveTextContent('components.pendingTasksTable.acceptAction');
      expect(screen.queryByTestId('components.pendingTasksTable.executeAction')).not.toBeInTheDocument();
    });

    it('should call onClaim with task id and name on click', () => {
      render(<PendingTasksTableAction {...baseProps} hasAssignee={false} />);

      fireEvent.click(screen.getByTestId('components.pendingTasksTable.acceptAction'));

      expect(onClaim).toHaveBeenCalledWith('taskId', 'taskName');
      expect(onExecute).not.toHaveBeenCalled();
    });
  });

  it('should disable button and ignore clicks when isDisabled is true', () => {
    render(<PendingTasksTableAction {...baseProps} isDisabled />);

    const button = screen.getByTestId('components.pendingTasksTable.executeAction');
    expect(button).toBeDisabled();

    fireEvent.click(button);
    expect(onExecute).not.toHaveBeenCalled();
  });
});
