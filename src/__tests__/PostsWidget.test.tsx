import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { postsApi } from 'api/postsApi';
import PostsWidget from '../PostsWidget';

// Фабрика store с чистым состоянием для каждого теста
function makeStore() {
  return configureStore({
    reducer: {
      [postsApi.reducerPath]: postsApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(postsApi.middleware),
  });
}

function renderWidget() {
  return render(
    <Provider store={makeStore()}>
      <PostsWidget />
    </Provider>
  );
}

const mockPosts = [
  { id: 1, title: 'First post', body: 'Body 1', userId: 1 },
  { id: 2, title: 'Second post', body: 'Body 2', userId: 1 },
  { id: 3, title: 'Third post', body: 'Body 3', userId: 1 },
];

describe('PostsWidget — GET (useGetPostsQuery)', () => {
  beforeEach(() => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(mockPosts), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('показывает индикатор загрузки при ожидании ответа', () => {
    // Fetch зависает — промис никогда не резолвится
    jest.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => {}));
    renderWidget();
    expect(screen.getByTestId('posts-loading')).toBeInTheDocument();
  });

  it('отображает список постов после успешного GET', async () => {
    renderWidget();
    const items = await screen.findAllByTestId('post-item');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent('First post');
    expect(items[1]).toHaveTextContent('Second post');
  });

  it('показывает сообщение об ошибке при неудачном GET', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(null, { status: 500 })
    );
    renderWidget();
    await waitFor(() =>
      expect(screen.getByTestId('posts-error')).toBeInTheDocument()
    );
  });
});

describe('PostsWidget — POST (useCreatePostMutation)', () => {
  beforeEach(() => {
    // GET — возвращает пустой массив, чтобы не мешать тестам POST
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('форма содержит поля Title, Body и кнопку Create', () => {
    renderWidget();
    expect(screen.getByTestId('title-input')).toBeInTheDocument();
    expect(screen.getByTestId('body-input')).toBeInTheDocument();
    expect(screen.getByTestId('submit-button')).toHaveTextContent('Create');
  });

  it('после отправки формы отображает данные созданного поста', async () => {
    const createdPost = { id: 101, title: 'New post', body: 'New body', userId: 1 };

    // Первый вызов fetch — GET /posts; второй — POST /posts
    jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(createdPost), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        })
      );

    const user = userEvent.setup();
    renderWidget();

    await user.type(screen.getByTestId('title-input'), 'New post');
    await user.type(screen.getByTestId('body-input'), 'New body');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() =>
      expect(screen.getByTestId('created-post-result')).toBeInTheDocument()
    );

    expect(screen.getByTestId('created-post-result')).toHaveTextContent('#101');
    expect(screen.getByTestId('created-post-result')).toHaveTextContent('New post');
  });

  it('очищает поля формы после успешного POST', async () => {
    const createdPost = { id: 102, title: 'Clean test', body: 'body', userId: 1 };

    jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(createdPost), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        })
      );

    const user = userEvent.setup();
    renderWidget();

    await user.type(screen.getByTestId('title-input'), 'Clean test');
    await user.type(screen.getByTestId('body-input'), 'body');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() =>
      expect(screen.getByTestId('created-post-result')).toBeInTheDocument()
    );

    expect(screen.getByTestId('title-input')).toHaveValue('');
    expect(screen.getByTestId('body-input')).toHaveValue('');
  });
});
