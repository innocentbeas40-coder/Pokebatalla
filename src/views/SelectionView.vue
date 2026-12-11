<script setup>

import { ref, onMounted, computed } from "vue";
import { getPokemonList } from "../api/pokeapi";

const equipo = ref([null, null, null]);
const pokemones = ref([]);
const cargando = ref(true);
const busqueda = ref("");

const emit = defineEmits(["continue"]);

onMounted(async () => {
  try {
    pokemones.value = await getPokemonList();
  } catch (error) {
    console.error(error);
  } finally {
    cargando.value = false;
  }
});

// Filtrar Pokémon por nombre o número.
const pokemonesFiltrados = computed(() => {
  const texto = busqueda.value.toLowerCase().trim();

  return pokemones.value
    .map((pokemon, index) => ({
      ...pokemon,
      id: index + 1,
    }))
    .filter(
      (pokemon) =>
        pokemon.name.includes(texto) ||
        String(pokemon.id).includes(texto)
    );
});

// Seleccionar o deseleccionar Pokémon.
function seleccionarPokemon(pokemon) {
  const posicion = equipo.value.findIndex(
    (seleccionado) => seleccionado?.id === pokemon.id
  );

  // Si ya está seleccionado, quitarlo.
  if (posicion !== -1) {
    equipo.value[posicion] = null;
    return;
  }

  // Buscar un espacio disponible.
  const espacioDisponible = equipo.value.findIndex(
    (pokemon) => pokemon === null
  );

  if (espacioDisponible === -1) return;

  // Agregar Pokémon al equipo.
  equipo.value[espacioDisponible] = {
    name: pokemon.name,
    id: pokemon.id,
  };
}
</script>

<template>
  <main class="selection">

    <!-- Encabezado -->
    <header class="selection_header">
      <h1>ELIGE TU EQUIPO</h1>

      <p>Selecciona tus tres Pokémon para combatir</p>

      <p>
        Equipo seleccionado:
        {{ equipo.filter((pokemon) => pokemon !== null).length }}/3
      </p>
    </header>

    <!-- Equipo seleccionado -->
    <section class="team">
      <article
        v-for="(pokemon, index) in equipo"
        :key="index"
        class="team_slot"
      >
        <span>POKÉMON {{ index + 1 }}</span>

        <div v-if="pokemon" class="selected_slot">
          <img
            :src="`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`"
            :alt="pokemon.name"
          />
        </div>

        <div v-else class="empty_slot">
          <span>?</span>
        </div>

        <p>{{ pokemon ? pokemon.name : "Espacio disponible" }}</p>
      </article>
    </section>

    <!-- Botón continuar -->
    <button
      v-if="equipo.every((pokemon) => pokemon !== null)"
      class="continue_button"
      @click="emit('continue', equipo)"
    >
      CONTINUAR
    </button>

    <p v-if="cargando">Cargando Pokémon...</p>

    <template v-else>

      <!-- Buscador -->
      <section class="search_section">
        <input
          v-model="busqueda"
          type="text"
          placeholder="Buscar Pokémon por nombre o número..."
          class="search_input"
        />

        <p>
          Pokémon encontrados: {{ pokemonesFiltrados.length }}
        </p>
      </section>

      <!-- Lista de Pokémon -->
      <section class="pokemon_list">

        <div
          v-for="pokemon in pokemonesFiltrados"
          :key="pokemon.id"
          class="pokemon_item"
          :class="{
            seleccionado: equipo.some((p) => p?.id === pokemon.id)
          }"
          @click="seleccionarPokemon(pokemon)"
        >
          <img
            :src="`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`"
            :alt="pokemon.name"
          />

          <p>{{ pokemon.name }}</p>

          <span>#{{ pokemon.id }}</span>
        </div>

        <p
          v-if="pokemonesFiltrados.length === 0"
          class="no_results"
        >
          No se encontraron Pokémon.
        </p>

      </section>

    </template>
  </main>
</template>

<style lang="scss" scoped>
.selection {
  flex: 1;
  padding: 2rem;
  background-color: #111111;
  color: #ffffff;
  text-align: center;
}

.selection_header {
  margin-bottom: 3rem;

  h1 {
    font-size: 2.5rem;
    font-weight: 900;
  }

  p {
    margin-top: 1rem;
    color: #aaaaaa;
  }
}

// Espacios del equipo.
.team {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 2rem;
}

.team_slot {
  width: 20rem;
  padding: 1.5rem;
  border: 2px solid #444444;
  border-radius: 1rem;
  background-color: #1c1c1c;

  > span {
    font-weight: 800;
  }

  > p {
    margin-top: 1rem;
    color: #aaaaaa;
    text-transform: capitalize;
  }
}

.empty_slot {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 15rem;
  margin-top: 1rem;
  border: 2px dashed #555555;
  border-radius: 0.8rem;
  background-color: #151515;

  span {
    font-size: 5rem;
    color: #555555;
  }
}

.selected_slot {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 15rem;
  margin-top: 1rem;
  border: 2px solid #2196f3;
  border-radius: 0.8rem;
  background-color: #151515;

  img {
    width: 12rem;
    max-width: 100%;
  }
}

.continue_button {
  margin-top: 3rem;
  padding: 2rem 4em;
  border: none;
  border-radius: 0.5rem;
  background-color: #e63946;
  color: #ffffff;
  font-size: 2rem;
  font-weight: 800;
  cursor: pointer;
  transition:
    background-color 0.2s,
    transform 0.2s;

  &:hover {
    background-color: #c62828;
    transform: translateY(-3px);
  }
}

// Buscador.
.search_section {
  max-width: 40rem;
  margin: 3rem auto 1rem;

  p {
    margin-top: 1rem;
    color: #aaaaaa;
  }
}

.search_input {
  width: 100%;
  padding: 2rem;
  border: 2px solid #444444;
  border-radius: 0.8rem;
  background-color: #1c1c1c;
  color: #ffffff;
  font-size: 1.8rem;
  text-align: center;
  transition: border-color 0.2s;

  &::placeholder {
    color: #888888;
  }

  &:focus {
    border-color: #2196f3;
  }
}

// Lista de Pokémon.
.pokemon_list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  margin-top: 2rem;
}

.pokemon_item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem;
  border: 2px solid #444444;
  border-radius: 1rem;
  background-color: #1c1c1c;
  text-transform: capitalize;
  cursor: pointer;
  transition:
    border-color 0.2s,
    transform 0.2s;

  img {
    width: 10rem;
    max-width: 100%;
  }

  p {
    font-weight: 800;
  }

  span {
    margin-top: 0.5rem;
    color: #aaaaaa;
  }

  &:hover {
    transform: translateY(-3px);
    border-color: #777777;
  }

  &.seleccionado {
    border-color: #2196f3;
    box-shadow: 0 0 10px rgba(33, 150, 243, 0.4);
  }
}

.no_results {
  grid-column: 1 / -1;
  padding: 2rem;
  color: #aaaaaa;
}

// Adaptación para computadores.
@media (min-width: 1024px) {
  .team_slot {
    width: 25rem;
  }

  .pokemon_list {
    grid-template-columns: repeat(5, 1fr);
  }
}
</style>
