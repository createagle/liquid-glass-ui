import * as React from "react"
import { cn } from "cn"

/** A conversation: messages from different senders, spaced apart. */
function MessageGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-group"
      className={cn("flex min-w-0 flex-col gap-3 md:gap-2.5", className)}
      {...props}
    />
  )
}

function Message({
  className,
  align = "start",
  ...props
}: React.ComponentProps<"div"> & { align?: "start" | "end" }) {
  return (
    <div
      data-slot="message"
      data-align={align}
      className={cn(
        "group/message relative flex w-full min-w-0 gap-2 text-[17px] data-[align=end]:flex-row-reverse md:gap-1.5 md:text-[13px]",
        className
      )}
      {...props}
    />
  )
}

/**
 * Sender avatar aligned with the last bubble (iOS 27 group chat 28px ->
 * macOS 27 24px). Holds an `Avatar` or a monogram on the contact gradient.
 */
function MessageAvatar({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-avatar"
      className={cn(
        "flex h-7 w-fit min-w-7 shrink-0 items-center justify-center self-end overflow-hidden rounded-full bg-[linear-gradient(180deg,#a5abb8,#858994)] text-[12px] font-semibold text-white md:h-6 md:min-w-6 md:text-[10px]",
        "*:data-[slot=avatar]:size-7 md:*:data-[slot=avatar]:size-6",
        // Lift above the footer so it sits beside the last bubble
        "group-has-data-[slot=message-footer]/message:-translate-y-[22px] md:group-has-data-[slot=message-footer]/message:-translate-y-5",
        className
      )}
      {...props}
    />
  )
}

function MessageContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-content"
      className={cn(
        "flex w-full min-w-0 flex-col gap-1.5 wrap-break-word group-data-[align=end]/message:*:data-slot:self-end",
        className
      )}
      {...props}
    />
  )
}

/** Sender name above the bubbles (Apple Messages group chat caption). */
function MessageHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-header"
      className={cn(
        "flex max-w-full min-w-0 items-center gap-1 px-3 text-[12px] leading-4 text-muted-foreground group-has-data-[variant=ghost]/message:px-0 md:px-2.5 md:text-[11px] md:leading-[14px]",
        className
      )}
      {...props}
    />
  )
}

/** Delivery status / timestamp under the bubbles ("Delivered", "Read"). */
function MessageFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-footer"
      className={cn(
        "flex max-w-full min-w-0 items-center gap-1 px-3 text-[12px] leading-4 font-medium text-muted-foreground group-has-data-[variant=ghost]/message:px-0 group-data-[align=end]/message:justify-end md:px-2.5 md:text-[11px] md:leading-[14px]",
        className
      )}
      {...props}
    />
  )
}

export {
  MessageGroup,
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
}
