"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import { cn } from "cn"
import useEmblaCarousel, {
  type UseEmblaCarouselType,
} from "embla-carousel-react"

import { Button } from "@/components/ui/button"
import {
  useLiquidGlassTranslation,
  type LiquidGlassLocale,
  LiquidGlassComponentConfig,
  type LiquidGlassTextProps,
} from "@/components/ui/liquid-glass-provider"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

export interface CarouselMessages {
  previous: string
  next: string
}

const CAROUSEL_MESSAGES: Record<LiquidGlassLocale, CarouselMessages> = {
  en: { previous: "Previous slide", next: "Next slide" },
  "zh-CN": { previous: "上一张", next: "下一张" },
  "zh-TW": { previous: "上一張", next: "下一張" },
  ja: { previous: "前のスライド", next: "次のスライド" },
  ko: { previous: "이전 슬라이드", next: "다음 슬라이드" },
  es: { previous: "Diapositiva anterior", next: "Siguiente diapositiva" },
  fr: { previous: "Diapositive précédente", next: "Diapositive suivante" },
  de: { previous: "Vorherige Folie", next: "Nächste Folie" },
  pt: { previous: "Slide anterior", next: "Próximo slide" },
  ru: { previous: "Предыдущий слайд", next: "Следующий слайд" },
  it: { previous: "Diapositiva precedente", next: "Diapositiva successiva" },
  ar: { previous: "الشريحة السابقة", next: "الشريحة التالية" },
}

type CarouselApi = UseEmblaCarouselType[1]
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>
type CarouselOptions = UseCarouselParameters[0]
type CarouselPlugin = UseCarouselParameters[1]

type CarouselProps = {
  opts?: CarouselOptions
  plugins?: CarouselPlugin
  orientation?: "horizontal" | "vertical"
  setApi?: (api: CarouselApi) => void
}

type CarouselContextProps = {
  carouselRef: ReturnType<typeof useEmblaCarousel>[0]
  api: ReturnType<typeof useEmblaCarousel>[1]
  scrollPrev: () => void
  scrollNext: () => void
  canScrollPrev: boolean
  canScrollNext: boolean
} & CarouselProps

const CarouselContext = React.createContext<CarouselContextProps | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)

  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />")
  }

  return context
}

function Carousel({
  locale,
  messages,
  ...props
}: React.ComponentProps<typeof CarouselRoot> & LiquidGlassTextProps<CarouselMessages>) {
  return (
    <LiquidGlassComponentConfig
      component="carousel"
      locale={locale}
      messages={messages}
    >
      <CarouselRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function CarouselRoot({
  orientation = "horizontal",
  opts,
  setApi,
  plugins,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & CarouselProps) {
  const direction = useDirection()
  const [carouselRef, api] = useEmblaCarousel(
    {
      direction,
      ...opts,
      axis: orientation === "horizontal" ? "x" : "y",
    },
    plugins
  )
  const [canScrollPrev, setCanScrollPrev] = React.useState(false)
  const [canScrollNext, setCanScrollNext] = React.useState(false)

  const onSelect = React.useCallback((api: CarouselApi) => {
    if (!api) return
    setCanScrollPrev(api.canScrollPrev())
    setCanScrollNext(api.canScrollNext())
  }, [])

  const scrollPrev = React.useCallback(() => {
    api?.scrollPrev()
  }, [api])

  const scrollNext = React.useCallback(() => {
    api?.scrollNext()
  }, [api])

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
      event.preventDefault()
      if ((event.key === "ArrowLeft") === (direction === "rtl")) scrollNext()
      else scrollPrev()
    },
    [direction, scrollPrev, scrollNext]
  )

  React.useEffect(() => {
    if (!api || !setApi) return
    setApi(api)
  }, [api, setApi])

  React.useEffect(() => {
    if (!api) return
    onSelect(api)
    api.on("reInit", onSelect)
    api.on("select", onSelect)

    return () => {
      api?.off("select", onSelect)
    }
  }, [api, onSelect])

  return (
    <CarouselContext.Provider
      value={{
        carouselRef,
        api: api,
        opts,
        orientation:
          orientation || (opts?.axis === "y" ? "vertical" : "horizontal"),
        scrollPrev,
        scrollNext,
        canScrollPrev,
        canScrollNext,
      }}
    >
      <div
        onKeyDownCapture={handleKeyDown}
        className={cn("relative", className)}
        role="region"
        aria-roledescription="carousel"
        data-slot="carousel"
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  )
}

function CarouselContent({ className, ...props }: React.ComponentProps<"div">) {
  const { carouselRef, orientation } = useCarousel()

  return (
    <div
      ref={carouselRef}
      className="overflow-hidden"
      data-slot="carousel-content"
    >
      <div
        className={cn(
          "flex",
          orientation === "horizontal" ? "-ms-4" : "-mt-4 flex-col",
          className
        )}
        {...props}
      />
    </div>
  )
}

function CarouselItem({ className, ...props }: React.ComponentProps<"div">) {
  const { orientation } = useCarousel()

  return (
    <div
      role="group"
      aria-roledescription="slide"
      data-slot="carousel-item"
      className={cn(
        "min-w-0 shrink-0 grow-0 basis-full",
        orientation === "horizontal" ? "ps-4" : "pt-4",
        className
      )}
      {...props}
    />
  )
}

function CarouselPrevious({
  className,
  variant = "secondary",
  size = "icon-sm",
  glass,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { orientation, scrollPrev, canScrollPrev } = useCarousel()
  const t = useLiquidGlassTranslation("carousel", CAROUSEL_MESSAGES)

  return (
    <Button
      data-slot="carousel-previous"
      variant={variant}
      glass={glass}
      size={size}
      className={cn(
        "absolute touch-manipulation rounded-full",
        orientation === "horizontal"
          ? "inset-y-0 -start-12 my-auto"
          : "-top-12 left-1/2 -translate-x-1/2 rotate-90",
        className
      )}
      disabled={!canScrollPrev}
      onClick={scrollPrev}
      {...props}
    >
      <ChevronLeftIcon
        className={orientation === "horizontal" ? "rtl:rotate-180" : undefined}
      />
      <span className="sr-only">{t.previous}</span>
    </Button>
  )
}

function CarouselNext({
  className,
  variant = "secondary",
  size = "icon-sm",
  glass,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { orientation, scrollNext, canScrollNext } = useCarousel()
  const t = useLiquidGlassTranslation("carousel", CAROUSEL_MESSAGES)

  return (
    <Button
      data-slot="carousel-next"
      variant={variant}
      glass={glass}
      size={size}
      className={cn(
        "absolute touch-manipulation rounded-full",
        orientation === "horizontal"
          ? "inset-y-0 -end-12 my-auto"
          : "-bottom-12 left-1/2 -translate-x-1/2 rotate-90",
        className
      )}
      disabled={!canScrollNext}
      onClick={scrollNext}
      {...props}
    >
      <ChevronRightIcon
        className={orientation === "horizontal" ? "rtl:rotate-180" : undefined}
      />
      <span className="sr-only">{t.next}</span>
    </Button>
  )
}

export {
  type CarouselApi,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  useCarousel,
}
