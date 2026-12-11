export async function getPokemon(name) {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);

    if (!response.ok) {
        throw new Error('No se pudo obtener el Pokémon');
    }

    const data = await response.json();

    return data;
}


export async function getPokemonList() {
    const response = await fetch(
        "https://pokeapi.co/api/v2/pokemon?limit=1025"
    );

    if (!response.ok) {
        throw new Error("No se pudo obtener la lista de Pokémon");
    }

    const data = await response.json();

    return data.results;
}

export async function getPokemonMove(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("No se pudo obtener el movimiento");
  }

  return await response.json();
}
