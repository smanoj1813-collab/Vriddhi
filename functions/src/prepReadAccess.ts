/** Public Prep API visibility rules. The API uses the Admin SDK, so every route
 * must apply these checks itself; Firestore rules do not run for Admin reads.
 */
export function canReadPrepSubject(status: unknown, studio: boolean): boolean {
  return studio || status === 'published'
}

export function canReadPrepTopic(
  subjectStatus: unknown,
  topicStatus: unknown,
  studio: boolean,
): boolean {
  return studio || (subjectStatus === 'published' && topicStatus === 'published')
}
