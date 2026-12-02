export const getCommonReduxMockState = (specificState: Record<string, unknown>) => ({
  asyncAction: {
    asyncActionMap: {},
  },
  currentUser: {},
  ...specificState,
});
