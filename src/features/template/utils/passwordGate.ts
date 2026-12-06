/**
 * Frontend demonstration password check for the static template gate.
 * Note: Real customer websites require backend authentication and isolated
 * media/data protection, which are outside the scope of this static stage.
 */
export function validateDemoPassword(input: string, expectedPassword: string): boolean {
  const normalizedInput = input.trim().toLowerCase();
  const normalizedExpected = expectedPassword.trim().toLowerCase();
  return normalizedInput.length > 0 && normalizedInput === normalizedExpected;
}
