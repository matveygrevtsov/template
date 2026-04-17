import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import App from '../App';
import { store } from 'store/store';

function renderWithStore() {
  return render(
    <Provider store={store}>
      <App />
    </Provider>,
  );
}

describe('App', () => {
  it('renders the heading', () => {
    renderWithStore();
    expect(screen.getByText(/React \+ TypeScript \+ Redux Toolkit/i)).toBeInTheDocument();
  });

  it('counter starts at 0', () => {
    renderWithStore();
    expect(screen.getByTestId('counter-value')).toHaveTextContent('0');
  });

  it('increments counter on + click', async () => {
    renderWithStore();
    const user = userEvent.setup();
    await user.click(screen.getByText('+'));
    expect(screen.getByTestId('counter-value')).toHaveTextContent('1');
  });
});
