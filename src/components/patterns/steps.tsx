import type * as React from "react"
import { CheckIcon } from "lucide-react"

import { cn } from "../../lib/utils"
import { Card } from "../ui/card"
import { IconTile, type IconComponent } from "./icon-tile"

const LINE = "absolute top-[13px] right-0 left-0 hidden h-0.5 bg-border lg:block"

type LineStep = {
  title: string
  detail: React.ReactNode
  /** This step is left out, such as a check that is off. */
  isOff?: boolean
}

/** What happens one after the other, in a line; under each other on a narrow screen. */
function StepLine({ steps, className }: { steps: readonly LineStep[]; className?: string }) {
  return (
    <ol data-slot="step-line" className={cn("flex flex-col gap-4 lg:flex-row lg:gap-0", className)}>
      {steps.map((step, index) => (
        <li key={step.title} className="relative flex min-w-0 flex-1 gap-3.5 lg:block lg:pr-5">
          {index < steps.length - 1 && <span aria-hidden className={LINE} />}
          <span
            aria-hidden
            className={cn(
              "relative flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold lg:ring-[5px] lg:ring-card",
              step.isOff ? "border bg-muted text-muted-foreground" : "bg-tint text-tint-foreground",
            )}
          >
            {index + 1}
          </span>
          <div className="min-w-0 lg:mt-2.5">
            <p className="text-sm font-semibold">{step.title}</p>
            <div className="mt-0.5 text-[13px] leading-normal text-muted-foreground [overflow-wrap:anywhere]">{step.detail}</div>
          </div>
        </li>
      ))}
    </ol>
  )
}

type FlowStep = {
  icon: IconComponent
  /** What this step does, such as "Checked by". */
  label: string
  title: React.ReactNode
  content?: React.ReactNode
  /** The step the page is about. */
  isMain?: boolean
}

/** How things hang together: up to four boxes with a line from each to the next. */
function FlowSteps({ steps, label, className }: { steps: readonly FlowStep[]; label: string; className?: string }) {
  return (
    <ol
      data-slot="flow-steps"
      aria-label={label}
      className={cn("grid auto-cols-fr gap-4 lg:grid-flow-col lg:gap-13", className)}
    >
      {steps.map(({ icon, label: caption, title, content, isMain }) => (
        <li
          key={caption}
          className={cn(
            "relative flex min-w-0 flex-col gap-2.5 rounded-[10px] border bg-card p-5",
            isMain && "border-primary ring-1 ring-primary ring-inset",
            "not-last:lg:after:absolute not-last:lg:after:top-1/2 not-last:lg:after:left-full not-last:lg:after:h-0.5 not-last:lg:after:w-13 not-last:lg:after:bg-primary/40",
          )}
        >
          <p className="text-[12.5px] font-medium text-muted-foreground">{caption}</p>
          <div className="flex min-w-0 items-center gap-3">
            <IconTile icon={icon} />
            <p className="min-w-0 text-[15px] font-semibold [overflow-wrap:anywhere]">{title}</p>
          </div>
          {content}
        </li>
      ))}
    </ol>
  )
}

type StepProgressProps = {
  /** The names of the steps, in order. */
  steps: readonly string[]
  /** The step being filled in, from 0. One past the last means all are done. */
  current: number
  /** Names the list for a screen reader. */
  label?: string
  className?: string
}

/** Where one is in a step-by-step form. On a phone only the current step keeps its name. */
function StepProgress({ steps, current, label = "Steps", className }: StepProgressProps) {
  return (
    <ol data-slot="step-progress" aria-label={label} className={cn("flex items-center gap-2 sm:gap-3", className)}>
      {steps.map((step, index) => {
        const isDone = index < current
        const isCurrent = index === current
        return (
          <li key={step} aria-current={isCurrent ? "step" : undefined} className={cn("flex items-center gap-2 sm:gap-3", index > 0 && "flex-auto")}>
            {index > 0 && <span aria-hidden className={cn("h-0.5 min-w-3 flex-1", index <= current ? "bg-primary/50" : "bg-border")} />}
            <span className={cn("flex items-center gap-2 text-sm font-medium whitespace-nowrap", isDone || isCurrent ? "text-foreground" : "text-muted-foreground")}>
              <span
                aria-hidden
                className={cn(
                  "flex size-6.5 items-center justify-center rounded-full border text-[12.5px] font-semibold",
                  isCurrent && "border-primary bg-primary text-primary-foreground",
                  isDone && "border-transparent bg-tint text-tint-foreground",
                  !isDone && !isCurrent && "bg-card",
                )}
              >
                {isDone ? <CheckIcon className="size-3.5" /> : index + 1}
              </span>
              <span className={isCurrent ? undefined : "sr-only sm:not-sr-only"}>{step}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

type WizardProps = Omit<StepProgressProps, "className" | "label"> & {
  /** What is being made, such as "New application". */
  title: React.ReactNode
  /** The question of this step. */
  heading: React.ReactNode
  description?: React.ReactNode
  children: React.ReactNode
  /** The buttons: back or cancel first, next last. */
  footer: React.ReactNode
  /** Shows the tick of a finished wizard beside the heading. */
  isDone?: boolean
  stepsLabel?: string
  /** Gets the heading, so the app can move the focus there on a new step. */
  headingRef?: React.Ref<HTMLHeadingElement>
  className?: string
}

/**
 * The frame of a step-by-step form: one question at a time, with where one is
 * on top and the buttons below. It holds no state and no form: the app decides
 * what a step is, when it is valid and what the buttons do.
 */
function Wizard({ title, steps, current, heading, description, children, footer, isDone, stepsLabel, headingRef, className }: WizardProps) {
  return (
    <div data-slot="wizard" className={cn("mx-auto flex w-full max-w-[920px] flex-col gap-6", className)}>
      <h1 className="text-2xl leading-tight font-semibold tracking-tight">{title}</h1>
      <StepProgress steps={steps} current={isDone ? steps.length : current} label={stepsLabel} />
      <Card className="gap-0 overflow-clip py-0">
        <div className="flex flex-col gap-5.5 px-5 py-6 sm:px-7">
          <div className="flex items-start gap-3.5">
            {isDone && <IconTile icon={CheckIcon} tone="success" size="lg" className="rounded-full" />}
            <div className="min-w-0">
              <h2 ref={headingRef} tabIndex={-1} className="text-[19px] leading-snug font-semibold outline-none">{heading}</h2>
              {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
            </div>
          </div>
          {children}
        </div>
        <div data-slot="wizard-footer" className="flex items-center justify-between gap-3 border-t bg-muted/40 px-5 py-3.5 sm:px-6">{footer}</div>
      </Card>
    </div>
  )
}

export { StepLine, FlowSteps, StepProgress, Wizard, type FlowStep, type LineStep, type StepProgressProps, type WizardProps }
