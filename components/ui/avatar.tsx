"use client"

import * as React from "react"
import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar"
import { cn } from "cn"

function Avatar({
  className,
  size = "default",
  ...props
}: AvatarPrimitive.Root.Props & {
  size?: "default" | "sm" | "lg"
}) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(
        // iOS 27 contact sizes -> macOS 27 list sizes, with the kit's hairline
        // inner stroke so photos never bleed into the background
        "group/avatar relative flex shrink-0 rounded-full select-none after:pointer-events-none after:absolute after:inset-0 after:rounded-full after:shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.1)] dark:after:shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.14)]",
        "size-10 data-[size=lg]:size-14 data-[size=sm]:size-7 md:size-8 md:data-[size=lg]:size-10 md:data-[size=sm]:size-6",
        className
      )}
      {...props}
    />
  )
}

function AvatarImage({ className, ...props }: AvatarPrimitive.Image.Props) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn(
        "aspect-square size-full rounded-full object-cover",
        className
      )}
      {...props}
    />
  )
}

function AvatarFallback({
  className,
  ...props
}: AvatarPrimitive.Fallback.Props) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        // iOS 27 Contacts monogram: soft gray gradient with white initials
        "flex size-full items-center justify-center rounded-full bg-linear-to-b from-[#a8adba] to-[#858a96] font-semibold tracking-[-0.01em] text-white dark:from-[#6e7280] dark:to-[#4f525c]",
        "text-[15px] group-data-[size=lg]/avatar:text-[22px] group-data-[size=sm]/avatar:text-[11px] md:text-[13px] md:group-data-[size=lg]/avatar:text-[15px] md:group-data-[size=sm]/avatar:text-[10px]",
        className
      )}
      {...props}
    />
  )
}

function AvatarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "absolute end-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-(--liquid-green) text-white ring-2 ring-background select-none",
        "group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden",
        "group-data-[size=default]/avatar:size-3 group-data-[size=default]/avatar:[&>svg]:size-2 md:group-data-[size=default]/avatar:size-2.5",
        "group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2",
        className
      )}
      {...props}
    />
  )
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "group/avatar-group flex -space-x-2.5 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background md:-space-x-2",
        className
      )}
      {...props}
    />
  )
}

function AvatarGroupCount({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      dir="ltr"
      className={cn(
        "relative flex size-10 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,black_7%,var(--background))] text-[13px] font-semibold text-foreground/70 ring-2 ring-background group-has-data-[size=lg]/avatar-group:size-14 group-has-data-[size=sm]/avatar-group:size-7 md:size-8 md:text-[11.5px] md:group-has-data-[size=lg]/avatar-group:size-10 md:group-has-data-[size=sm]/avatar-group:size-6 dark:bg-[color-mix(in_srgb,white_12%,var(--background))] [&>svg]:size-4",
        className
      )}
      {...props}
    />
  )
}

export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarBadge,
}
