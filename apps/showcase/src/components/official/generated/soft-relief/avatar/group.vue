<template>
  <div class="m-4">
    <p>default</p>
    <v-avatar-group>
      <v-avatar v-for="number in 5" :key="number" :src="circleUrl" />
    </v-avatar-group>
  </div>
  <div class="m-4">
    <p>use collapse-avatars</p>
    <v-avatar-group collapse-avatars>
      <v-avatar v-for="number in 5" :key="number" :src="circleUrl" />
    </v-avatar-group>
  </div>
  <div class="m-4">
    <p>use collapse-class and collapse-style</p>
    <v-avatar-group
      collapse-avatars
      :collapse-style="{ 'background-color': '#d9ecff' }"
      collapse-class="my-collapse-avatar"
    >
      <v-avatar v-for="number in 5" :key="number" :src="circleUrl" />
    </v-avatar-group>
  </div>
  <div class="m-4">
    <p>use max-collapse-avatars</p>
    <v-avatar-group collapse-avatars :max-collapse-avatars="3">
      <v-avatar v-for="number in 5" :key="number" :src="circleUrl" />
    </v-avatar-group>
  </div>
  <div class="m-4">
    <p>use collapse-avatars-tooltip</p>
    <v-avatar-group
      collapse-avatars
      :max-collapse-avatars="3"
      collapse-avatars-tooltip
    >
      <v-avatar v-for="number in 5" :key="number" :src="circleUrl" />
    </v-avatar-group>
  </div>
</template>

<script lang="ts" setup>
import { VAvatar, VAvatarGroup } from '@veyra-ui/theme-soft-relief'
const circleUrl =
  'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'
</script>

<style scoped>

.my-collapse-avatar {
  color: #409eff;
}

.m-4 { margin: 16px; }
</style>
