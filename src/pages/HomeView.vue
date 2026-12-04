<template>
  <DefaultLayout>
    <v-container class="home-page" tag="main">
      <header class="home-hero rounded-lg">
        <div class="home-hero__content">
          <v-chip
            class="home-hero__eyebrow mb-4"
            size="small"
            variant="flat"
            :prepend-icon="icons.bundles.bundle"
          >
            Weekly content bundles
          </v-chip>
          <h1 class="home-hero__title">Fixtura Content Hub</h1>
          <p class="home-hero__subtitle">
            Your weekly videos, images and writeups, ready to download and
            share with your club or association.
          </p>
          <div class="d-flex flex-wrap ga-3 mt-6">
            <v-btn
              class="home-hero__cta"
              color="accent"
              variant="flat"
              size="large"
              href="https://www.fixtura.com.au/"
              :append-icon="icons.navigation.internalLink"
            >
              Visit Fixtura
            </v-btn>
          </div>
        </div>
        <v-avatar class="home-hero__mark" size="120" rounded="lg">
          <v-img alt="Fixtura" src="/img/icons/android-chrome-192x192.png" />
        </v-avatar>
      </header>

      <section class="home-section" aria-labelledby="home-what-you-get">
        <div class="home-section__heading">
          <span class="home-section__kicker">Included</span>
          <h2 id="home-what-you-get" class="home-section__title">
            Everything in one place
          </h2>
        </div>
        <v-row>
          <v-col
            v-for="feature in features"
            :key="feature.title"
            cols="12"
            sm="6"
            md="3"
          >
            <v-card class="home-card h-100" variant="flat" border>
              <v-card-text class="pa-5">
                <div class="home-card__icon mb-4">
                  <v-icon :icon="feature.icon" color="accent" size="26" />
                </div>
                <h3 class="home-card__title">{{ feature.title }}</h3>
                <p class="home-card__text">{{ feature.description }}</p>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </section>

      <section class="home-section" aria-labelledby="home-how-it-works">
        <div class="home-section__heading">
          <span class="home-section__kicker">Getting started</span>
          <h2 id="home-how-it-works" class="home-section__title">
            How it works
          </h2>
        </div>
        <v-row>
          <v-col
            v-for="(step, index) in steps"
            :key="step.title"
            cols="12"
            md="4"
          >
            <div class="home-step h-100 rounded-lg">
              <span class="home-step__number" aria-hidden="true">
                {{ index + 1 }}
              </span>
              <h3 class="home-step__title">{{ step.title }}</h3>
              <p class="home-step__text">{{ step.description }}</p>
            </div>
          </v-col>
        </v-row>
      </section>

      <aside class="home-notice rounded-lg" aria-labelledby="home-notice-title">
        <v-icon
          class="home-notice__icon"
          :icon="icons.ui.extLink"
          color="accent"
          size="28"
        />
        <div>
          <h2 id="home-notice-title" class="home-notice__title">
            Looking for your Hub?
          </h2>
          <p class="home-notice__text">
            Open the Content Hub link sent to you by Fixtura. Each link opens
            the bundles for your club or association.
          </p>
        </div>
      </aside>
    </v-container>

    <v-footer class="bg-default border-t-thin pa-4 mt-6">
      <div class="text-xSmall text-uppercase text-end mb-0 w-100">
        Fixtura Content Hub {{ new Date().getFullYear() }}
      </div>
    </v-footer>
  </DefaultLayout>
</template>

<script setup>
import { inject } from "vue";
import DefaultLayout from "@/layouts/DefaultLayout.vue";

const icons = inject("icons");

const features = [
  {
    title: "Videos",
    description: "Match results, ladders and fixtures as ready-to-post video.",
    icon: icons.media.video,
  },
  {
    title: "Images",
    description: "Image galleries sized for your social channels.",
    icon: icons.assets.image,
  },
  {
    title: "Writeups",
    description: "Press Box articles generated from your competition data.",
    icon: icons.assets.articles,
  },
  {
    title: "Weekly bundles",
    description: "Every week's content grouped by grade in one place.",
    icon: icons.bundles.bundle,
  },
];

const steps = [
  {
    title: "Choose a bundle",
    description: "Pick the week you want from your account's bundles.",
  },
  {
    title: "Pick a grade",
    description: "Open a grade to see its videos, images and writeups.",
  },
  {
    title: "Download and share",
    description: "Download assets or copy writeups and post them.",
  },
];
</script>

<style scoped>
.home-page {
  max-width: 1100px;
  padding-top: 24px;
  padding-bottom: 24px;
}

/* Hero: primary navy gradient with an accent glow */
.home-hero {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  overflow: hidden;
  padding: 56px 48px;
  color: #fff;
  background:
    radial-gradient(
      circle at 85% 20%,
      rgba(var(--v-theme-accent), 0.45),
      transparent 55%
    ),
    linear-gradient(
      135deg,
      rgb(var(--v-theme-primary)) 0%,
      rgb(var(--v-theme-primary-lighten1)) 100%
    );
}

.home-hero__content {
  position: relative;
  z-index: 1;
  max-width: 600px;
}

.home-hero__eyebrow {
  background-color: rgba(255, 255, 255, 0.14) !important;
  color: #fff !important;
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.home-hero__title {
  margin: 0;
  font-size: 2.75rem;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.01em;
  color: #fff;
}

.home-hero__subtitle {
  margin: 16px 0 0;
  font-size: 1.1rem;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.82);
}

.home-hero__cta {
  font-weight: 500;
  letter-spacing: 0.02em;
  text-transform: none;
}

.home-hero__mark {
  flex-shrink: 0;
  background-color: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 16px;
}

/* Sections */
.home-section {
  margin-top: 48px;
}

.home-section__heading {
  margin-bottom: 16px;
}

.home-section__kicker {
  display: block;
  font-size: 0.8rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgb(var(--v-theme-accent));
}

.home-section__title {
  margin: 4px 0 0;
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.2;
  color: rgb(var(--v-theme-primary));
}

/* Feature cards */
.home-card {
  border-radius: 16px;
  background-color: rgb(var(--v-theme-cardNeutral));
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;
}

.home-card:hover {
  transform: translateY(-3px);
  border-color: rgba(var(--v-theme-accent), 0.5);
  box-shadow: 0 8px 20px rgba(var(--v-theme-primary), 0.1);
}

.home-card__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background-color: rgba(var(--v-theme-accent), 0.1);
}

.home-card__title {
  margin: 0 0 4px;
  font-size: 1.05rem;
  font-weight: 700;
  color: rgb(var(--v-theme-primary));
}

.home-card__text {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.5;
  color: rgba(var(--v-theme-on-surface), 0.7);
}

/* Steps */
.home-step {
  position: relative;
  padding: 24px;
  background-color: rgba(var(--v-theme-accent), 0.05);
  border: 1px solid rgba(var(--v-theme-accent), 0.15);
}

.home-step__number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  margin-bottom: 12px;
  border-radius: 50%;
  font-weight: 700;
  color: #fff;
  background-color: rgb(var(--v-theme-accent));
}

.home-step__title {
  margin: 0 0 4px;
  font-size: 1.05rem;
  font-weight: 700;
  color: rgb(var(--v-theme-primary));
}

.home-step__text {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.5;
  color: rgba(var(--v-theme-on-surface), 0.7);
}

/* Notice */
.home-notice {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-top: 48px;
  padding: 24px;
  border: 1px solid rgba(var(--v-theme-accent), 0.25);
  background-color: rgb(var(--v-theme-header1));
}

.home-notice__title {
  margin: 0 0 4px;
  font-size: 1.05rem;
  font-weight: 700;
  color: rgb(var(--v-theme-primary));
}

.home-notice__text {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.5;
  color: rgba(var(--v-theme-on-surface), 0.7);
}

@media (max-width: 767px) {
  .home-hero {
    padding: 32px 24px;
  }

  .home-hero__title {
    font-size: 2rem;
  }

  .home-hero__mark {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .home-card {
    transition: none;
  }

  .home-card:hover {
    transform: none;
  }
}
</style>
