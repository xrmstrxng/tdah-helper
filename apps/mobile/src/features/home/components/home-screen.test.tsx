import { ThemeProvider } from '@recto/ui';
import { fireEvent, render, screen } from '@testing-library/react-native';
import i18next from 'i18next';
import { Text } from 'react-native';
import { initI18n } from '../../../i18n/i18n';
import { HomeScreen } from './home-screen';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));

async function renderHome() {
  return render(
    <ThemeProvider appearance="light">
      <HomeScreen
        mood={<Text>mood faces</Text>}
        highlight={<Text>remember this</Text>}
        recent={<Text>recent notes</Text>}
      />
    </ThemeProvider>,
  );
}

describe('HomeScreen', () => {
  beforeAll(() => {
    initI18n();
  });

  it('offers one button to dump a thought and shows the sections it is given, nothing else', async () => {
    await i18next.changeLanguage('en');
    await renderHome();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.queryByRole('header')).toBeNull();
    expect(screen.getByText('mood faces')).toBeOnTheScreen();
    expect(screen.getByText('remember this')).toBeOnTheScreen();
    expect(screen.getByText('recent notes')).toBeOnTheScreen();
  });

  it('opens capture from the dump bar', async () => {
    await i18next.changeLanguage('en');
    await renderHome();
    await fireEvent.press(screen.getByRole('button', { name: 'Dump a thought…' }));
    expect(mockPush).toHaveBeenCalledWith('/notes/new');
  });

  it('is translated in Brazilian Portuguese', async () => {
    await i18next.changeLanguage('pt-BR');
    await renderHome();
    expect(screen.getByRole('button', { name: 'Despeje um pensamento…' })).toBeOnTheScreen();
  });
});
