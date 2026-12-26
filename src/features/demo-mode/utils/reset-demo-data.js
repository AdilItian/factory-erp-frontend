export async function resetDemoData() {
  const { resetMockData } = await import('@/mocks/browser');
  resetMockData();
}
