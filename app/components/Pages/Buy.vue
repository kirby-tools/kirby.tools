<script setup lang="ts">
import type { BuyCollectionItem } from '@nuxt/content'

const props = defineProps<{
  page: BuyCollectionItem
}>()

const route = useRoute()
const licenseHolder = ref('')
const upgradeDiscountCode = ref<string>()
const { openCheckout: openPaddleCheckout } = usePaddleCheckout()

function openCheckout() {
  return openPaddleCheckout({
    items: [{ priceId: props.page.plan.paddlePriceId, quantity: 1 }],
    discountCode: upgradeDiscountCode.value,
    customData: {
      licenseHolder: licenseHolder.value || undefined,
    },
  })
}

// The Hub links an upgrade here. The page is prerendered without a query, so it is read on the client.
onMounted(() => {
  const { discount, holder } = route.query
  if (typeof discount !== 'string' || !discount) return

  upgradeDiscountCode.value = discount
  if (typeof holder === 'string') licenseHolder.value = holder
  openCheckout()
})

const [DefinePricingPlanTemplate, ReusePricingPlanTemplate] = createReusableTemplate()
</script>

<template>
  <DefinePricingPlanTemplate>
    <UPricingPlan v-bind="page.plan" class="relative shadow-md max-lg:max-w-lg">
      <template #button>
        <UFormField
          label="License holder"
          help="Your name, your organization, or a client who gets the exclusive rights to the code. Defaults to you."
          :ui="{
            container: 'mt-2',
          }"
        >
          <UInput v-model="licenseHolder" placeholder="Your name" class="w-full" />
        </UFormField>

        <UButton
          v-bind="page.plan.button"
          size="lg"
          block
          loading-auto
          @click.prevent="openCheckout"
        />
      </template>

      <template #terms>
        <template v-if="upgradeDiscountCode">
          Your upgrade discount <code>{{ upgradeDiscountCode }}</code> is applied at checkout.
        </template>
        By buying, you accept the
        <NuxtLink to="/license" class="text-highlighted underline">license agreement</NuxtLink>.
      </template>
    </UPricingPlan>
  </DefinePricingPlanTemplate>

  <div v-if="page">
    <UPageSection
      :title="page.hero.title"
      :description="page.hero.description"
      :ui="{ container: 'py-16 sm:py-16 lg:py-16' }"
    />

    <UContainer
      :class="
        page.illustration ? 'max-w-[min(var(--container-6xl),var(--ui-container))]' : 'max-w-lg'
      "
    >
      <div
        v-if="page.illustration"
        class="flex justify-center lg:grid lg:grid-cols-2 lg:items-end lg:gap-16 lg:rounded-xl lg:bg-primary-500 lg:p-12 dark:lg:bg-primary-600"
      >
        <div class="[--illustration-ink:var(--ui-color-neutral-900)] max-lg:hidden">
          <Illustration :name="page.illustration.name" :class="page.illustration.class" />
        </div>

        <ReusePricingPlanTemplate />
      </div>
      <ReusePricingPlanTemplate v-else />
    </UContainer>

    <UPageSection :title="page.faq.title" :ui="{ container: 'max-w-4xl' }">
      <template #description>
        <MDC :value="page.faq.description" unwrap="p" />
      </template>
      <UAccordion
        :items="page.faq.items"
        multiple
        class="mx-auto max-w-4xl"
        :unmount-on-hide="false"
        :ui="{
          trigger: 'text-base',
          body: 'text-base text-muted',
        }"
      >
        <template #content="{ item }">
          <MDC
            :value="item.content"
            class="prose dark:prose-invert max-w-none pb-3.5 text-base text-muted [&_p.my-5]:my-0!"
          />
        </template>
      </UAccordion>
    </UPageSection>
  </div>
</template>
