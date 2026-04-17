import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { http, HttpResponse } from 'msw';
import PostsWidget from '../PostsWidget';
import { postsApi } from 'api/postsApi';
import { server } from '../setupTests';

function renderWithStore() {
  const testStore = configureStore({
    reducer: {
      [postsApi.reducerPath]: postsApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(postsApi.middleware),
  });

  return render(
    <Provider store={testStore}>
      <PostsWidget />
    </Provider>
  );
}

describe('PostsWidget', () => {
  it('показывает индикатор загрузки пока данные грузятся', () => {
    renderWithStore();
    expect(screen.getByTestId('posts-loading')).toBeInTheDocument();
  });

  it('рендерит список постов после загрузки', async () => {
    renderWithStore();
    const items = await screen.findAllByTestId('post-item');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent('First Post');
    expect(items[1]).toHaveTextContent('Second Post');
    expect(items[2]).toHaveTextContent('Third Post');
  });

  it('показывает ошибку если GET запрос упал', async () => {
    server.use(
      http.get('https://jsonplaceholder.typicode.com/posts', () => {
        return HttpResponse.json({ message: 'Server error' }, { status: 500 });
      })
    );

    renderWithStore();
    expect(await screen.findByTestId('posts-error')).toBeInTheDocument();
  });

  it('отправляет POST запрос и показывает созданный пост', async () => {
    const user = userEvent.setup();
    renderWithStore();

    await screen.findAllByTestId('post-item');

    await user.type(screen.getByTestId('title-input'), 'My New Post');
    await user.type(screen.getByTestId('body-input'), 'Some body text');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByTestId('created-post-result')).toHaveTextContent(
        'Created: #101 — My New Post'
      );
    });
  });

  it('очищает поля после успешного создания поста', async () => {
    const user = userEvent.setup();
    renderWithStore();

    await screen.findAllByTestId('post-item');

    await user.type(screen.getByTestId('title-input'), 'Title to clear');
    await user.type(screen.getByTestId('body-input'), 'Body to clear');
    await user.click(screen.getByTestId('submit-button'));

    await screen.findByTestId('created-post-result');

    expect(screen.getByTestId('title-input')).toHaveValue('');
    expect(screen.getByTestId('body-input')).toHaveValue('');
  });
});
