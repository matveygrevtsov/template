import { useState } from 'react';
import { useGetPostsQuery, useCreatePostMutation } from 'api/postsApi';

const PostsWidget = () => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [createdPost, setCreatedPost] = useState<{ id: number; title: string } | null>(null);

  const { data: posts, isLoading, isError } = useGetPostsQuery();
  const [createPost, { isLoading: isCreating }] = useCreatePostMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await createPost({ title, body, userId: 1 });
    if ('data' in result && result.data) {
      setCreatedPost({ id: result.data.id, title: result.data.title });
      setTitle('');
      setBody('');
    }
  };

  return (
    <div>
      <h2>Posts</h2>

      {isLoading && <p data-testid="posts-loading">Loading posts…</p>}
      {isError && <p data-testid="posts-error">Failed to load posts.</p>}

      {posts && (
        <ul data-testid="posts-list">
          {posts.slice(0, 3).map((post) => (
            <li key={post.id} data-testid="post-item">
              {post.title}
            </li>
          ))}
        </ul>
      )}

      <h3>Create Post</h3>
      <form onSubmit={handleSubmit} data-testid="create-post-form">
        <input
          data-testid="title-input"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          data-testid="body-input"
          placeholder="Body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <button type="submit" disabled={isCreating} data-testid="submit-button">
          {isCreating ? 'Creating…' : 'Create'}
        </button>
      </form>

      {createdPost && (
        <p data-testid="created-post-result">
          Created: #{createdPost.id} — {createdPost.title}
        </p>
      )}
    </div>
  );
};

export default PostsWidget;
