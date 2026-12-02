import { FormFunctionsEvalContext } from '#shared/types/form';
import { CurrentUser } from '#shared/types/user';

export type FormEvalContext = {
  formVariables: Record<string, unknown> | null;
  currentUser: CurrentUser | null;
} & FormFunctionsEvalContext;
