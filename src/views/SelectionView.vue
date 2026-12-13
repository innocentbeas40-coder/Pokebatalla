<script setup>
import { ref, onMounted } from "vue";
import { getPokemon, getPokemonList, getPokemonSpecies, getEvolutionChain, obtenerEvoluciones} from "../api/pokeapi";

const emit = defineEmits(["continue"]);
const mensajeError = ref("");

async function obtenerFamiliaPokemon(nombrePokemon) {
  try {
    // 1. Obtener información de Bulbasaur.
    const especie = await getPokemonSpecies(nombrePokemon);

    // 2. Obtener la URL de su cadena evolutiva.
    const url = especie.evolution_chain.url;

    // 3. Consultar la cadena evolutiva.
    const cadena = await getEvolutionChain(url);

    const nombres = obtenerEvoluciones(cadena);

    const detalles = await Promise.all(
    nombres.map((nombre) => getPokemon(nombre))
    );

    familiasPokemon.value.push({
      nombre: nombres[0],
      evoluciones: detalles,
      indiceActual: 0
    });

    console.log("Familias Pokémon:", familiasPokemon.value);

    console.log("Detalles de evoluciones:", detalles);  

    console.log("Evoluciones:", nombres);

    // 4. Mostrar los resultados.
    console.log("Cadena evolutiva:", cadena);

  } catch (error) {
    console.error("Error al obtener evoluciones:", error);
  }
}

async function cargarFamiliasPokemon() {
  try {
    const lista = await getPokemonList();

    const nombresEspecies = new Set();
    const cadenasConsultadas = new Set();

    familiasPokemon.value = [];

    // 1. Obtener los Pokémon por grupos de 20.
    for (let i = 0; i < lista.length; i += 20) {
      const grupo = lista.slice(i, i + 20);

      const resultados = await Promise.allSettled(
        grupo.map((pokemon) => getPokemon(pokemon.name))
      );

      resultados.forEach((resultado) => {
        if (resultado.status === "fulfilled") {
          nombresEspecies.add(resultado.value.species.name);
        }
      });

      console.log(
        `Pokémon procesados: ${Math.min(i + 20, lista.length)}/${lista.length}`
      );
    }

    // 2. Obtener las cadenas evolutivas de las especies únicas.
    const especies = [...nombresEspecies];

    for (let i = 0; i < especies.length; i += 20) {
      const grupo = especies.slice(i, i + 20);

      const resultados = await Promise.allSettled(
        grupo.map((nombre) => getPokemonSpecies(nombre))
      );

      resultados.forEach((resultado) => {
        if (resultado.status === "fulfilled") {
          cadenasConsultadas.add(
            resultado.value.evolution_chain.url
          );
        }
      });
    }

    // 3. Obtener los datos completos de cada familia.
    for (const url of cadenasConsultadas) {
      const cadena = await getEvolutionChain(url);

      const nombres = obtenerEvoluciones(cadena);

      const detalles = await Promise.all(
        nombres.map((nombre) => getPokemon(nombre))
      );

      // 4. Guardar la familia para mostrarla en pantalla.
      familiasPokemon.value.push({
        nombre: nombres[0],
        evoluciones: detalles,
        indiceActual: 0
      });
    }

    console.log("Familias cargadas:", familiasPokemon.value);
    console.log("Total de familias:", familiasPokemon.value.length);

  } catch (error) {
    console.error("Error al cargar familias:", error);
  }
}

cargarFamiliasPokemon()

function seleccionarPokemon(familia) {

  console.log("Familia recibida:", familia);
  const pokemon = familia.evoluciones[familia.indiceActual];

  console.log("Pokémon seleccionado:", pokemon);

  // Comprobar si el Pokémon ya está seleccionado.
  const yaSeleccionado = equipo.value.some(
  (seleccionado) => seleccionado.pokemon?.id === pokemon.id
); 


  if (yaSeleccionado) {
    return;
  }


  // Buscar un espacio disponible.
  const espacioDisponible = equipo.value.findIndex(
  (seleccionado) => seleccionado.pokemon === null
);  
  console.log("Espacio disponible:", espacioDisponible);

  // Si el equipo está lleno, no agregar más Pokémon.
  if (espacioDisponible === -1) {
    return;
  }

  // Agregar el Pokémon al equipo.
  equipo.value[espacioDisponible].pokemon = {
  id: pokemon.id,
  name: pokemon.name,
  imagen: pokemon.sprites.front_default
};
  console.log("Equipo actualizado:", equipo.value);

  if (equipo.value.every((espacio) => espacio.pokemon !== null)) {
  mensajeError.value = "";

  }
}

function quitarPokemon(index) {
  equipo.value[index].pokemon = null;

}

function continuarCombate() {

  const equipoSeleccionado = equipo.value
    .map((espacio) => espacio.pokemon)
    .filter((pokemon) => pokemon !== null);

  if (equipoSeleccionado.length !== 3) {
    mensajeError.value = "Debes seleccionar los tres Pokémon para continuar.";
    return;
  }

  mensajeError.value = "";
  emit("continue", equipoSeleccionado);
}

function siguienteEvolucion(familia) {
  if (familia.indiceActual < familia.evoluciones.length - 1) {
    familia.indiceActual++;
  }
}

function anteriorEvolucion(familia) {
  if (familia.indiceActual > 0) {
    familia.indiceActual--;
  }
}

const familiasPokemon = ref([]);

const equipo = ref([
  {
    pokemon: null,
    evoluciones: [],
    indiceActual: 0,
  },

  {
    pokemon: null,
    evoluciones:[],
    indiceActual: 0,
  },

  {
    pokemon: null,
    evoluciones:[],
    indiceActual: 0,
  },
]);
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
        v-for="(Pokemon, index) in equipo"
        :key="index"
        class="team_slot"
      >
        <span>POKÉMON {{ index + 1 }}</span>

        <div v-if="Pokemon.pokemon" class="selected_slot">
          <img
          :src="Pokemon.pokemon.imagen"
          :alt="Pokemon.pokemon.name"
          />

          <button @click="quitarPokemon(index)">
            Quitar
          </button>
        </div>

        <div v-else class="empty_slot">
          <span>?</span>
        </div>

        <p>{{ Pokemon.pokemon ? Pokemon.pokemon.name : "Espacio disponible" }}</p>
      </article>

      <button @click="continuarCombate">
        ¡COMENZAR COMBATE!
      </button>

      <p v-if="mensajeError" class="error_requisito">
        {{ mensajeError }}
      </p>
    </section>

    <p v-if="cargando">Cargando Pokémon...</p>
  
      <!-- Prueba de familias evolutivas -->
<section class="pokemon_list">

  <div
    v-for="familia in familiasPokemon"
    :key="familia.nombre"
    class="pokemon_item"
  >

    <img
      :src="familia.evoluciones[familia.indiceActual].sprites.front_default"
      :alt="familia.evoluciones[familia.indiceActual].name"
    />

    <p>
      {{ familia.evoluciones[familia.indiceActual].name }}
    </p>

    <span>
      #{{ familia.evoluciones[familia.indiceActual].id }}
    </span>

    

    <button 
      @click="anteriorEvolucion(familia)" :disabled="familia.indiceActual === 0"> anterior 
    </button>

    <button
      @click="siguienteEvolucion(familia)"
      :disabled="familia.indiceActual === familia.evoluciones.length - 1"> siguiente
    </button>

    <button
      @click="seleccionarPokemon(familia)"> SELECCIONAR
    </button>

  </div>

</section>

      <!-- <div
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

      </div> -->

    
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

.error_requisito {
  margin-top: 1rem;
  color: #ff4444;
  font-size: 0.95rem;
  font-weight: 700;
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
