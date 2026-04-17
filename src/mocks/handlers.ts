import { http, HttpResponse } from 'msw';
import { Post } from 'api/postsApi';
import { Pokemon } from 'api/pokemonApi';

export const mockPosts: Post[] = [
  { id: 1, title: 'First Post', body: 'Body of first post', userId: 1 },
  { id: 2, title: 'Second Post', body: 'Body of second post', userId: 1 },
  { id: 3, title: 'Third Post', body: 'Body of third post', userId: 1 },
];

export const mockPikachu: Pokemon = {
  id: 25,
  name: 'pikachu',
  height: 4,
  weight: 60,
  sprites: { front_default: 'https://example.com/pikachu.png' },
};

export const handlers = [
  http.get('https://jsonplaceholder.typicode.com/posts', () => {
    return HttpResponse.json(mockPosts);
  }),

  http.post('https://jsonplaceholder.typicode.com/posts', async ({ request }) => {
    const body = (await request.json()) as { title: string; body: string; userId: number };
    const newPost: Post = {
      id: 101,
      title: body.title,
      body: body.body,
      userId: body.userId,
    };
    return HttpResponse.json(newPost, { status: 201 });
  }),

  http.get('https://pokeapi.co/api/v2/pokemon/:name', ({ params }) => {
    return HttpResponse.json({ ...mockPikachu, name: params.name });
  }),
];
