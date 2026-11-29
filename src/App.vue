<script setup>
import { ref } from "vue";

import HomeView from "./views/HomeView.vue";
import SelectionView from "./views/SelectionView.vue";

const pantallaActual = ref("home");
</script>

<template>
  <main class="app">
    <HomeView
      v-if="pantallaActual === 'home'"
      @play="pantallaActual = 'selection'"
    />

    <SelectionView v-else-if="pantallaActual === 'selection'" />
  </main>
</template>

<style lang="scss">
.app {
  min-height: 100%;
  display: flex;
  flex-direction: column;
}
</style>