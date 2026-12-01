<script setup>
import { ref, onMounted } from "vue";
import { getPokemonList } from "../api/pokeapi";

const equipo = ref([null, null, null]);
const pokemones = ref([]);
const cargando = ref(true);

onMounted(async () => {
  try {
    pokemones.value = await getPokemonList();
  } catch (error) {
    console.error(error);
  } finally {
    cargando.value = false;
  }
});
</script>

<template>
  <main class="selection">
    <header class="selection_header">
      <h1>ELIGE TU EQUIPO</h1>
      <p>Selecciona tus tres Pokémon para combatir</p>
    </header>

    <section class="team">
      <article
        v-for="(pokemon, index) in equipo"
        :key="index"
        class="team_slot"
      >
        <span>POKÉMON {{ index + 1 }}</span>

        <div class="empty_slot">
          <span>?</span>
        </div>

        <p>Espacio disponible</p>
      </article>
    </section>

    <p v-if="cargando">Cargando Pokémon...</p>
    

    <section v-else class="pokemon_list">
      <!-- <p>Total de Pokémon: {{ pokemones.length }}</p> -->

      <div
        v-for="(pokemon, index) in pokemones"
        :key="pokemon.name"
        class="pokemon_item"
      >
        <img
          :src="`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${index + 1}.png`"
          :alt="pokemon.name"
        />

        <p>{{ pokemon.name }}</p>
        <span>#{{ index + 1 }}</span>

      </div>

    </section>
  </main>
</template>

<style lang="scss" scoped>

@use "../assets/scss/variables" as v;

.selection {
  padding: 2rem;
  background-color: #111111;
  color: #ffffff;
  text-align: center;
}

.selection_header {
  margin-bottom: 3rem;
}


.team {
  display: flex;
  justify-content: center;
  gap: 2rem;
}

.team_slot {
  padding: 1.5rem;
  border: 2px solid v.$color-border;
  border-radius: 1rem;
  background-color: #1c1c1c;

  > span {
    font-weight: 800;
  }

  > p {
    margin-top: 1rem;
    color: #aaaaaa;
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


.pokemon_list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  margin-top: 6rem;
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

  img {
    width: 11rem;
  }

  p {
    font-weight: 800;
  }

  span {
    margin-top: 0.5rem;
    color: #aaaaaa;
  }
}


@media (min-width: 1024px) {
  .team_slot {
    width: 25rem;
  }

  .pokemon_list {
    grid-template-columns: repeat(5, 1fr);
  }
}
</style>
