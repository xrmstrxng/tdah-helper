import { ThemeProvider } from '@recto/ui';
import { fireEvent, render, screen } from '@testing-library/react-native';
import i18next from 'i18next';
import { Text } from 'react-native';
import { initI18n } from '../../../i18n/i18n';
import { StreamScreen } from './stream-screen';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));

async function renderStream(results?: React.ReactNode) {
  return render(
    <ThemeProvider appearance="light">
      <StreamScreen
        heading={<Text>heading</Text>}
        search={<Text>search box</Text>}
        results={results}
        mood={<Text>mood faces</Text>}
        highlight={<Text>remember this</Text>}
        recent={<Text>recent notes</Text>}
      />
    </ThemeProvider>,
  );
}

describe('StreamScreen', () => {
  beforeAll(() => {
    initI18n();
  });

  it('offers one button to dump a thought and shows the sections it is given, nothing else', async () => {
    await i18next.changeLanguage('en');
    await renderStream();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.getByText('heading')).toBeOnTheScreen();
    expect(screen.getByText('search box')).toBeOnTheScreen();
    expect(screen.getByText('mood faces')).toBeOnTheScreen();
    expect(screen.getByText('remember this')).toBeOnTheScreen();
    expect(screen.getByText('recent notes')).toBeOnTheScreen();
  });

  it('shows the search results instead of the stream while searching', async () => {
    await i18next.changeLanguage('en');
    await renderStream(<Text>results</Text>);
    expect(screen.getByText('results')).toBeOnTheScreen();
    expect(screen.queryByText('recent notes')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('opens capture from the dump bar', async () => {
    await i18next.changeLanguage('en');
    await renderStream();
    await fireEvent.press(screen.getByRole('button', { name: 'Dump a thought…' }));
    expect(mockPush).toHaveBeenCalledWith('/notes/new');
  });

  it('is translated in Brazilian Portuguese', async () => {
    await i18next.changeLanguage('pt-BR');
    await renderStream();
    expect(screen.getByRole('button', { name: 'Despeje um pensamento…' })).toBeOnTheScreen();
  });
});
