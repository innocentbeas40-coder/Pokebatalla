<script setup>
const emit = defineEmits(["play"]);
</script>

<template>
  <main class="home">
    <section class="home_content">
      <h1>pokémon</h1>
      <p>Prepárate para la batalla</p>

      <button @click="emit('play')">
        JUGAR
      </button>
      
    </section>
  </main>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;

.home {
  background-color: #111111;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #ffffff;
  text-align: center;
  height: 100vh;
}

.home_content {
    
  h1 {
    font-size: 4rem;
    font-weight: 900;
    letter-spacing: 2rem;
    text-transform: uppercase;
  }

  p {
    margin-top: 1rem;
    color: #aaaaaa;
    letter-spacing: .3rem;
    text-transform: uppercase;
  }

  button {
    margin-top: 3rem;
    padding: 1.2rem 4rem;
    border-radius: v.$border-radius-small;
    background-color: #c30818;
    color: #f0e003c8;
    font-weight: 800;
    cursor: pointer;
  }
}

@media (min-width: 1024px) {
  .home_content h1 {
    font-size: 7rem;
  }
}
</style>

