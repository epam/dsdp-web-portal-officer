import { defaultCriticalErrorProps } from 'constants/errorProps';
import OnboardingProcessReducer, {
  OnboardingProcessState,
  onboardingProcessRequest,
  onboardingProcessRequestSuccess,
  onboardingProcessRequestError,
} from '../slice';

describe('OnboardingProcessReducer slice', () => {
  const initialState: OnboardingProcessState = {
    isOnbordingStatusChecked: false,
  };
  it('onboardingProcessRequest action should run onboarding process', () => {
    expect(
      OnboardingProcessReducer(initialState, onboardingProcessRequest()),
    ).toMatchObject({ isOnbordingStatusChecked: false });
  });
  it('onboardingProcessRequestSuccess action should finish onboarding process', () => {
    expect(
      OnboardingProcessReducer(initialState, onboardingProcessRequestSuccess()),
    ).toMatchObject({ isOnbordingStatusChecked: true });
  });
  it('onboardingProcessRequestError action should finish onboarding process with error', () => {
    expect(
      OnboardingProcessReducer(initialState, onboardingProcessRequestError(defaultCriticalErrorProps)),
    ).toMatchObject({ isOnbordingStatusChecked: true });
  });
});
