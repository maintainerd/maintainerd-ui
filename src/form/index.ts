/**
 * `@maintainerd/maintainerd-ui/form` — the react-hook-form entry point.
 *
 * Separate from the root entry so RHF stays an OPTIONAL peer: a consumer that
 * never imports this specifier never resolves react-hook-form. Everything here
 * may import RHF; nothing outside src/form/ may (enforced in
 * tests/dependency-policy.test.ts and eslint.config.js).
 */
export {
  FormField,
  type FormFieldProps,
  type FormFieldControl,
} from "./form-field"
