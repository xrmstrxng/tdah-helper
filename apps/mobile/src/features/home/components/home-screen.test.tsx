import { ThemeProvider } from '@echodump/ui';
import { render, screen } from '@testing-library/react-native';
import i18next from 'i18next';
import { initI18n } from '../../../i18n/i18n';
import { HomeScreen } from './home-screen';

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));

async function renderHome() {
  return render(
    <ThemeProvider appearance="light">
      <HomeScreen />
    </ThemeProvider>,
  );
}

describe('HomeScreen', () => {
  beforeAll(() => {
    initI18n();
  });

  it('shows only the two main actions', async () => {
    await i18next.changeLanguage('en');
    await renderHome();
    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Create note' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Browse' })).toBeOnTheScreen();
  });

  it('is translated in Brazilian Portuguese', async () => {
    await i18next.changeLanguage('pt-BR');
    await renderHome();
    expect(screen.getByRole('button', { name: 'Criar nota' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Explorar' })).toBeOnTheScreen();
  });
});
