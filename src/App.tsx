import { useAppDispatch, useAppSelector } from 'hooks';
import { increment, decrement } from 'store/counterSlice';
import { useGetPokemonByNameQuery } from 'api/pokemonApi';

const App = () => {
  const dispatch = useAppDispatch();
  const count = useAppSelector((state) => state.counter.value);
  const { data: pokemon, isLoading, isError } = useGetPokemonByNameQuery('pikachu');

  return (
    <div
      style={{ fontFamily: 'sans-serif', maxWidth: 600, margin: '40px auto', padding: '0 20px' }}
    >
      <h1>React + TypeScript + Redux Toolkit</h1>

      <section>
        <h2>Counter</h2>
        <p>
          Value: <strong data-testid="counter-value">{count}</strong>
        </p>
        <button onClick={() => dispatch(decrement())}>-</button>
        <button onClick={() => dispatch(increment())} style={{ marginLeft: 8 }}>
          +
        </button>
      </section>

      <section style={{ marginTop: 32 }}>
        <h2>RTK Query — Pokémon</h2>
        {isLoading && <p>Loading…</p>}
        {isError && <p>Failed to load Pokémon data.</p>}
        {pokemon && (
          <div data-testid="pokemon-card">
            <p>
              <strong>Name:</strong> {pokemon.name}
            </p>
            <p>
              <strong>Height:</strong> {pokemon.height}
            </p>
            <p>
              <strong>Weight:</strong> {pokemon.weight}
            </p>
            <img src={pokemon.sprites.front_default} alt={pokemon.name} />
          </div>
        )}
      </section>
    </div>
  );
};

export default App;
