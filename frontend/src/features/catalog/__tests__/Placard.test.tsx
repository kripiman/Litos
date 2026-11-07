import { beforeEach, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { useLargeText } from '@/shared/hooks/useLargeText';
import { Placard } from '../components/Placard';

jest.mock('@/shared/hooks/useLargeText', () => ({ useLargeText: jest.fn(() => false) }));

const largeText = jest.mocked(useLargeText);

beforeEach(() => {
  largeText.mockReturnValue(false);
});

it('recorta el nombre en la tarjeta con texto normal', async () => {
  await render(<Placard name="Cuarzo" scientificName="Quartz" />);
  expect(screen.getByText('Cuarzo').props.numberOfLines).toBe(2);
  expect(screen.getByText('Quartz').props.numberOfLines).toBe(1);
});

it('con texto grande muestra el nombre completo', async () => {
  largeText.mockReturnValue(true);
  await render(<Placard name="Cuarzo" scientificName="Quartz" />);
  expect(screen.getByText('Cuarzo').props.numberOfLines).toBeUndefined();
  expect(screen.getByText('Quartz').props.numberOfLines).toBeUndefined();
});

it('en la ficha grande el nombre es un encabezado', async () => {
  await render(<Placard name="Cuarzo" size="feature" />);
  expect(screen.getByRole('header', { name: 'Cuarzo' })).toBeTruthy();
});
