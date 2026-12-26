export default defineNuxtRouteMiddleware(() => {
  const { flightsEnabled } = useFeatures()

  if (!flightsEnabled.value) {
    return navigateTo('/hotels', { replace: true })
  }
})
