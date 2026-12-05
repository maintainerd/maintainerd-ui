/**
 * The react-hook-form bridge — the ONLY place in this package allowed to import
 * react-hook-form, and it is reachable only through `@maintainerd/maintainerd-ui/form`.
 *
 * Why an optional peer at all: RHF is the one non-presentational dependency
 * worth an exception (shadcn/ui makes the same one), because the alternative is
 * every consumer re-implementing the same name/control/error plumbing on top of
 * FieldShell. It stays optional because a consumer using Formik, TanStack Form
 * or uncontrolled inputs must still get the field scaffolding: FieldShell,
 * `fieldControlProps` and every input primitive live in the root entry and work
 * standalone. Nothing in the root entry imports this file.
 *
 * This is a bridge, not a field library. It takes RHF's controller state, feeds
 * the error into FieldShell and the id/aria attributes into the control, and
 * hands both to a render prop. Concrete fields (FormInputField, FormSelectField,
 * …) build on it.
 */
import type { ReactNode } from "react"
import {
  useController,
  type Control,
  type ControllerRenderProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form"

// Reach for the modules, not the root barrel — importing "../index" would drag
// all 25 primitives into this entry's chunk and defeat the entry-point split.
import { FieldShell } from "../field/field-shell"
import {
  fieldControlProps,
  resolveFieldId,
  FIELD_INVALID_CONTROL_CLASS,
  type FieldShellOwnProps,
} from "../field/field-control"

/**
 * What a control receives. RHF's `field` (value/onChange/onBlur/ref/name) merged
 * with the id + aria attributes the field standard requires, so a control that
 * spreads this object cannot ship an unlabelled invalid state.
 */
export type FormFieldControl<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = ControllerRenderProps<TFieldValues, TName> &
  ReturnType<typeof fieldControlProps> & {
    /** `FIELD_INVALID_CONTROL_CLASS` while invalid, otherwise undefined. */
    className: string | undefined
  }

export interface FormFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> extends Omit<FieldShellOwnProps, "error"> {
  name: TName
  /** Omit inside a <FormProvider>; RHF resolves the control from context. */
  control?: Control<TFieldValues>
  /** Defaults to a slug of the label, matching `resolveFieldId`. */
  id?: string
  /**
   * Overrides the RHF error message. Use for a server-side error that never
   * entered the form's own validation state.
   */
  error?: string
  children: (control: FormFieldControl<TFieldValues, TName>) => ReactNode
}

export function FormField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  name,
  control,
  id,
  label,
  error,
  description,
  children,
  ...shell
}: FormFieldProps<TFieldValues, TName>) {
  const { field, fieldState } = useController<TFieldValues, TName>({ name, control })

  // An explicit error wins: it is the server's answer, and RHF has no way to
  // know about it until the next validation pass clears the field.
  const message = error ?? fieldState.error?.message
  const fieldId = resolveFieldId(id, label)

  return (
    <FieldShell
      fieldId={fieldId}
      label={label}
      error={message}
      description={description}
      {...shell}
    >
      {children({
        ...field,
        ...fieldControlProps(fieldId, message, description),
        className: message ? FIELD_INVALID_CONTROL_CLASS : undefined,
      })}
    </FieldShell>
  )
}
