<template>
    <nav class="navbar">
      <router-link to="/" class="nav-link">Vocabulary</router-link>
      <router-link to="/test" class="nav-link">Test Page</router-link>
    </nav>
  <router-view />
</template>

<script>
export default {
  name: 'App'
};
</script>

<style>
.navbar {
  background-color: #1f1f1f;
  padding: 1rem;
  display: flex;
  gap: 2rem;
  justify-content: center;
}

.nav-link {
  color: #a2d2ff;
  text-decoration: none;
}
.nav-link:hover {
  color: #72c8ff;
}

</style>
