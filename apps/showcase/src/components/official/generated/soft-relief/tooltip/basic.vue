<template>
  <div class="tooltip-base-box">
    <div class="row center">
      <v-tooltip
        class="box-item"
        effect="dark"
        content="Top Left prompts info"
        placement="top-start"
      >
        <v-button>top-start</v-button>
      </v-tooltip>
      <v-tooltip
        class="box-item"
        effect="dark"
        content="Top Center prompts info"
        placement="top"
      >
        <v-button>top</v-button>
      </v-tooltip>
      <v-tooltip
        class="box-item"
        effect="dark"
        content="Top Right prompts info"
        placement="top-end"
      >
        <v-button>top-end</v-button>
      </v-tooltip>
    </div>
    <div class="row">
      <v-tooltip class="box-item" effect="dark" placement="left-start">
        <template #content>
          Left Top
          <br />
          prompts info
        </template>
        <v-button>left-start</v-button>
      </v-tooltip>
      <v-tooltip class="box-item" effect="dark" placement="right-start">
        <template #content>
          Right Top
          <br />
          prompts info
        </template>
        <v-button>right-start</v-button>
      </v-tooltip>
    </div>
    <div class="row">
      <v-tooltip class="box-item" effect="dark" placement="left">
        <template #content>
          Left Center
          <br />
          prompts info
        </template>
        <v-button class="mt-3 mb-3">left</v-button>
      </v-tooltip>
      <v-tooltip class="box-item" effect="dark" placement="right">
        <template #content>
          Right Center
          <br />
          prompts info
        </template>
        <v-button>right</v-button>
      </v-tooltip>
    </div>
    <div class="row">
      <v-tooltip class="box-item" effect="dark" placement="left-end">
        <template #content>
          Left Bottom
          <br />
          prompts info
        </template>
        <v-button>left-end</v-button>
      </v-tooltip>
      <v-tooltip class="box-item" effect="dark" placement="right-end">
        <template #content>
          Right Bottom
          <br />
          prompts info
        </template>
        <v-button>right-end</v-button>
      </v-tooltip>
    </div>
    <div class="row center">
      <v-tooltip
        class="box-item"
        effect="dark"
        content="Bottom Left prompts info"
        placement="bottom-start"
      >
        <v-button>bottom-start</v-button>
      </v-tooltip>
      <v-tooltip
        class="box-item"
        effect="dark"
        content="Bottom Center prompts info"
        placement="bottom"
      >
        <v-button>bottom</v-button>
      </v-tooltip>
      <v-tooltip
        class="box-item"
        effect="dark"
        content="Bottom Right prompts info"
        placement="bottom-end"
      >
        <v-button>bottom-end</v-button>
      </v-tooltip>
    </div>
  </div>
</template>

<style scoped>

.tooltip-base-box {
  width: 600px;
}
.tooltip-base-box .row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.tooltip-base-box .center {
  justify-content: center;
}
.tooltip-base-box .box-item {
  width: 110px;
  margin-top: 10px;
}
</style>

<script setup lang="ts">
import { VButton, VTooltip } from '@veyra-ui/theme-soft-relief'
</script>
