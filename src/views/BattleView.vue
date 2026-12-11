<script setup>
import { ref, onMounted, computed } from "vue";
import { getPokemon, getPokemonMove } from "../api/pokeapi";

const props = defineProps({
  equipoJugador: {
    type: Array,
    required: true,
  },
});

const equipoCPU = ref([]);
const equipoJugadorCompleto = ref([]);

const vidaJugador = ref([100, 100, 100]);
const vidaCPU = ref([100, 100, 100]);

const indiceJugador = ref(0);
const indiceCPU = ref(0);

const battleLog = ref("¡El combate está por comenzar!");

const isPlayerTurn = ref(true);
const gameOver = ref(false);
const cargandoBatalla = ref(true);

const movimientosJugador = ref([]);
const cargandoMovimientos = ref(false);

const pokemonJugadorActivo = computed(() => {
  return equipoJugadorCompleto.value[indiceJugador.value] || null;
});

const pokemonCPUActivo = computed(() => {
  return equipoCPU.value[indiceCPU.value] || null;
});

const hpJugadorActivo = computed(() => {
  return vidaJugador.value[indiceJugador.value];
});

const hpCPUActivo = computed(() => {
  return vidaCPU.value[indiceCPU.value];
});

// Preparar los equipos al iniciar la batalla.
onMounted(async () => {
  try {
    equipoJugadorCompleto.value = await Promise.all(
      props.equipoJugador.map((pokemon) => getPokemon(pokemon.id)),
    );

    const ids = new Set();

    while (ids.size < 3) {
      const id = Math.floor(Math.random() * 1025) + 1;
      ids.add(id);
    }

    equipoCPU.value = await Promise.all([...ids].map((id) => getPokemon(id)));

    await cargarMovimientos();
  } catch (error) {
    console.error("Error al preparar la batalla:", error);
    battleLog.value = "No se pudo preparar el combate.";
  } finally {
    cargandoBatalla.value = false;
  }
});

// Cargar cuatro movimientos que causen daño.
async function cargarMovimientos() {
  if (!pokemonJugadorActivo.value) return;

  cargandoMovimientos.value = true;

  try {
    const movimientos = pokemonJugadorActivo.value.moves.slice(0, 20);

    const datosMovimientos = await Promise.all(
      movimientos.map(async (movimiento) => {
        const datos = await getPokemonMove(movimiento.move.url);

        const nombreEspañol = datos.names.find(
          (nombre) => nombre.language.name === "es",
        );

        return {
          ...datos,
          nombreEspañol: nombreEspañol ? nombreEspañol.name : datos.name,
        };
      }),
    );

    movimientosJugador.value = datosMovimientos
      .filter((movimiento) => movimiento.power > 0)
      .slice(0, 4);
  } catch (error) {
    console.error("Error al cargar los movimientos:", error);
  } finally {
    cargandoMovimientos.value = false;
  }
}

// Ataque del jugador.
function atacar(movimiento) {
  if (!isPlayerTurn.value || gameOver.value) return;

  const dano = movimiento.power;

  vidaCPU.value[indiceCPU.value] = Math.max(
    0,
    vidaCPU.value[indiceCPU.value] - dano,
  );

  battleLog.value = `¡${pokemonJugadorActivo.value.name} usó ${movimiento.nombreEspañol}! Causó ${dano} de daño.`;

  // Comprobar si el Pokémon rival fue derrotado.
  if (vidaCPU.value[indiceCPU.value] === 0) {
    const siguienteCPU = vidaCPU.value.findIndex(
      (vida, index) => vida > 0 && index > indiceCPU.value,
    );

    if (siguienteCPU === -1) {
      gameOver.value = true;
      battleLog.value = "¡Has derrotado a todo el equipo rival!";
      return;
    }

    indiceCPU.value = siguienteCPU;
    battleLog.value += ` ¡El rival envió a ${pokemonCPUActivo.value.name}!`;
    return;
  }

  isPlayerTurn.value = false;

  setTimeout(() => {
    turnoCPU();
  }, 1000);
}

// Ataque automático de la CPU.
function turnoCPU() {
  if (gameOver.value || !pokemonCPUActivo.value) return;

  const dano = Math.floor(Math.random() * 15) + 10;

  vidaJugador.value[indiceJugador.value] = Math.max(
    0,
    vidaJugador.value[indiceJugador.value] - dano,
  );

  battleLog.value = `¡${pokemonCPUActivo.value.name} atacó! Causó ${dano} de daño.`;

  if (vidaJugador.value[indiceJugador.value] === 0) {
    gameOver.value = true;
    battleLog.value += " ¡Tu Pokémon ha sido debilitado!";
    return;
  }

  isPlayerTurn.value = true;
}

function cambiarPokemon(indice) {
  if (vidaJugador.value[indice] <= 0) return;

  indiceJugador.value = indice;

  battleLog.value = `¡Adelante, ${pokemonJugadorActivo.value.name}!`;

  cargarMovimientos();

  isPlayerTurn.value = true;
}
</script>

<template>
  <main class="battle_arena">
    <p v-if="cargandoBatalla">Preparando combate...</p>

    <template v-else>
      <!-- CPU -->
      <section class="enemy_area">
        <div class="pokemon_info">
          <h3>{{ pokemonCPUActivo?.name }}</h3>
          <p>HP: {{ hpCPUActivo }}/100</p>

          <div class="health_bar">
            <div
              class="health_fill cpu_health"
              :style="{ width: `${hpCPUActivo}%` }"
            ></div>
          </div>
        </div>

        <img
          v-if="pokemonCPUActivo"
          :src="pokemonCPUActivo.sprites.front_default"
          :alt="pokemonCPUActivo.name"
        />
      </section>

      <!-- Jugador -->
      <section class="player_area">
        <img
          v-if="pokemonJugadorActivo"
          :src="`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/${pokemonJugadorActivo.id}.png`"
          :alt="pokemonJugadorActivo.name"
        />

        <div class="pokemon_info">
          <h3>{{ pokemonJugadorActivo?.name }}</h3>
          <p>HP: {{ hpJugadorActivo }}/100</p>

          <div class="health_bar">
            <div
              class="health_fill player_health"
              :style="{ width: `${hpJugadorActivo}%` }"
            ></div>
          </div>
        </div>
      </section>

      <!-- Equipo del jugador -->
      <section class="player_team">
        <article
          v-for="(pokemon, index) in equipoJugadorCompleto"
          :key="pokemon.id"
          @click="cambiarPokemon(index)"
          :class="{
            seleccionado: indiceJugador === index,
            debilitado: vidaJugador[index] <= 0,
          }"
        >
          <img :src="pokemon.sprites.front_default" :alt="pokemon.name" />

          <h4>{{ pokemon.name }}</h4>
          <p>HP: {{ vidaJugador[index] }}/100</p>
        </article>
      </section>

      <!-- Controles -->
      <section class="battle_controls">
        <p>{{ battleLog }}</p>

        <p v-if="cargandoMovimientos">Cargando movimientos...</p>

        <div v-else class="moves">
          <button
            v-for="movimiento in movimientosJugador"
            :key="movimiento.id"
            :disabled="!isPlayerTurn || gameOver"
            @click="atacar(movimiento)"
          >
            {{ movimiento.nombreEspañol }}
          </button>
        </div>
      </section>
    </template>
  </main>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;

h2 {
  text-transform: uppercase;
}

h3 {
  font-size: 1.7rem;
  text-transform: uppercase;
}

.battle {
  padding: 2rem;
  background-color: #111111;
  color: #ffffff;
  text-align: center;
}

.player_team,
.cpu_team {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 2rem;
  margin-top: 3rem;

  article {
    width: 16rem;
    padding: 1rem;
    border: 2px solid #444444;
    border-radius: 1rem;
    background-color: #1c1c1c;
    text-transform: capitalize;

    img {
      width: 100%;
    }
  }
}

.player_team article {
  border-color: #2196f3;
}

.cpu_team article {
  border-color: #e63946;
}

.health_bar {
  width: 100%;
  height: 12px;
  margin-top: 0.5rem;
  border-radius: 1rem;
  background-color: #444444;
}

.health_fill {
  height: 100%;
  border-radius: 1rem;
  transition: width 0.3s ease;
}

.player_health {
  background-color: #2196f3;
}

.cpu_health {
  background-color: #e63946;
}

.battle_arena {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 2rem;
  padding: 2rem;
  background: linear-gradient(180deg, #252525, #111111);
  color: #ffffff;
}

.enemy_area,
.player_area {
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 2rem;
  padding: 1.5rem;
}

.enemy_area {
  flex-direction: row;
}

.player_area {
  flex-direction: row;
}

.enemy_area img,
.player_area img {
  width: 12rem;
  max-width: 40%;
  image-rendering: pixelated;
}

.pokemon_info {
  width: 15rem;
  padding: 1.2rem;
  border: 2px solid #444444;
  border-radius: 1rem;
  background-color: #1c1c1c;
  text-transform: capitalize;
}

.battle_controls {
  padding: 2rem;
  border: 2px solid #444444;
  border-radius: 1rem;
  background-color: #1c1c1c;
  text-align: center;
  font-weight: 800;
}

.moves {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-top: 1.5rem;

  button {
    padding: 1rem;
    border: 2px solid #555555;
    border-radius: 0.6rem;
    background-color: #292929;
    color: #ffffff;
    font-weight: 800;
    text-transform: capitalize;
    cursor: pointer;
    transition: background-color 0.2s;

    &:hover {
      background-color: #2196f3;
    }
  }
}
</style>
