<template>
  <v-form label-position="left" label-width="auto" style="max-width: 600px">
    <v-space fill>
      <v-alert type="info" show-icon :closable="false">
        <p>"Full Name" label is automatically attached to the input:</p>
      </v-alert>
      <v-form-item label="Full Name">
        <v-input v-model="formAccessibility.fullName" />
      </v-form-item>
    </v-space>
    <v-space fill>
      <v-alert type="info" show-icon :closable="false">
        <p>
          "Your Information" serves as a label for the group of inputs. <br />
          You must specify labels on the individal inputs. Placeholders are not
          replacements for using the "label" attribute.
        </p>
      </v-alert>
      <v-form-item label="Your Information">
        <v-row :gutter="20">
          <v-col :span="12">
            <v-input
              v-model="formAccessibility.firstName"
              aria-label="First Name"
              placeholder="First Name"
            />
          </v-col>
          <v-col :span="12">
            <v-input
              v-model="formAccessibility.lastName"
              aria-label="Last Name"
              placeholder="Last Name"
            />
          </v-col>
        </v-row>
      </v-form-item>
    </v-space>
  </v-form>
</template>

<script lang="ts" setup>
import { VAlert, VCol, VForm, VFormItem, VInput, VRow, VSpace } from '@veyra-ui/theme-soft-relief'
import { reactive } from 'vue'

const formAccessibility = reactive({
  fullName: '',
  firstName: '',
  lastName: '',
})
</script>
