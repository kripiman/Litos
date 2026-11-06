import { expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { ConfidenceLine } from '../components/ConfidenceLine';

it('se lee en una sola parada, sin repetir el número en la barra', async () => {
  await render(<ConfidenceLine value={0.87} />);
  expect(screen.getByLabelText('Confianza del reconocimiento: 87 %')).toBeTruthy();
  expect(screen.queryByRole('progressbar')).toBeNull();
});
