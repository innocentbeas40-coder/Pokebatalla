export async function getPokemon(name) {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);

    if (!response.ok) {
        throw new Error('No se pudo obtener el Pokémon');
    }

    const data = await response.json();

    return data;
}

export async function getPokemonSpecies(name) {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${name}`);

    if(!response.ok){
        throw new Error('no se puede obtener informacion de la especie ');
    }
    const data = await response.json();

    return data;
}

export async function getEvolutionChain(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error('No se pudo obtener la cadena evolutiva');
    }

    const data = await response.json();

    return data;

}

export function obtenerEvoluciones(cadena) {
  const evoluciones = [];

  function recorrer(actual) {
    evoluciones.push(actual.species.name);

    actual.evolves_to.forEach((evolucion) => {
      recorrer(evolucion);
    });
  }

  recorrer(cadena.chain);

  return evoluciones;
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
