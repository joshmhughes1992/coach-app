import { MINIMUM_USER_AGE } from '../lib/age'

type AgeAppropriateGuidanceNoticeProps = {
  age: number | null
}

export function AgeAppropriateGuidanceNotice({ age }: AgeAppropriateGuidanceNoticeProps) {
  if (age === null || age < MINIMUM_USER_AGE || age >= 18) return null

  return (
    <aside className="age-appropriate-guidance-notice" aria-label="Profile protections">
      <p>
        Profile protections and coaching settings have been configured automatically for your age group.
      </p>
    </aside>
  )
}
