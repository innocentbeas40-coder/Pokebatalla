<script setup>
import { ref } from "vue";

import HomeView from "./views/HomeView.vue";
import SelectionView from "./views/SelectionView.vue";
import BattleView from "./views/BattleView.vue";

const pantallaActual = ref("home");

const equipoJugador = ref([]);
</script>

<template>
  <main class="app">
    <HomeView
      v-if="pantallaActual === 'home'"
      @play="pantallaActual = 'selection'"
    />

    <SelectionView
      v-else-if="pantallaActual === 'selection'"
      @continue="
        equipoJugador = $event;
        pantallaActual = 'battle';
      "
    />

    <BattleView
      v-else-if="pantallaActual === 'battle'"
      :equipo-jugador="equipoJugador"
    />
  </main>
</template>

<style lang="scss">
.app {
  min-height: 100%;
  display: flex;
  flex-direction: column;
}
</style>
