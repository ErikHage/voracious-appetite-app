<template>
  <!-- Every timer in the app, whichever recipe is open: in the bar at the top of
       the page, or in cook mode -->
  <ul v-if="shownTimers.length > 0" class="timer-list" aria-label="Timers">
    <li
        v-for="timer in shownTimers"
        :key="timer.id"
        class="timer-list__timer"
        :class="{ 'timer-list__timer--ringing': timer.isRinging }"
    >
      <div class="timer-list__label">
        <!-- Read out as it ends. The time left isn't, every second -->
        <strong v-if="timer.isRinging" role="alert">Time's up</strong>
        <strong v-else role="timer" class="timer-list__clock">{{ clockText(timer.secondsLeft) }}</strong>
        <span>{{ timer.recipeName }}, step {{ timer.step }}</span>
      </div>
      <fr-inline v-if="timer.isRinging">
        <fr-btn v-if="timer.extraSeconds > 0" color="neutral" @click="startRest(timer.id)">{{ moreText(timer.extraSeconds) }}</fr-btn>
        <fr-btn variant="filled" @click="remove(timer.id)">Dismiss</fr-btn>
      </fr-inline>
      <fr-icon-btn
          v-else
          icon="mdi-close"
          :label="`Cancel the timer for ${timer.recipeName}, step ${timer.step}`"
          @click="remove(timer.id)"
      />
    </li>
  </ul>
</template>

<script>
import {mapActions, mapState} from "pinia";
import {FrBtn, FrIconBtn, FrInline} from "@feral-auth/vue-components";
import {useTimersStore} from "@/store/timers";
import {clockText, moreText} from "@/utils/timer-text";

export default {
  name: "TimerList",

  components: {
    FrBtn,
    FrIconBtn,
    FrInline,
  },

  computed: {
    ...mapState(useTimersStore, ['shownTimers']),
  },

  methods: {
    ...mapActions(useTimersStore, ['startRest', 'remove']),
    clockText,
    moreText,
  },
}
</script>

<style scoped>
.timer-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0;
  list-style: none;
}

.timer-list__timer {
  display: flex;
  flex: 1 1 18rem;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 4px 8px;
  min-height: 52px;
  padding: 4px 8px 4px 16px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
}

.timer-list__timer--ringing {
  border: 2px solid rgb(var(--v-theme-primary));
}

/* Wide enough to read: with less room, the buttons go below it */
.timer-list__label {
  display: flex;
  flex: 1 1 12rem;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 12px;
}

.timer-list__label strong {
  font-size: 1.25rem;
}

/* So that the text beside it doesn't move every second */
.timer-list__clock {
  font-variant-numeric: tabular-nums;
}
</style>
