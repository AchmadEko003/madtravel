export function useFeatures() {
  const config = useRuntimeConfig()
  const features = config.public.features

  const flightsEnabled = computed(() => Boolean(features?.flights))
  const saasEnabled = computed(() => Boolean(features?.saas))

  return {
    features,
    flightsEnabled,
    saasEnabled
  }
}
