import { openJobQueue } from '../../src/jobs/queue.mjs'

const [filename, mode, serialized] = process.argv.slice(2)
const { scope, input, now, settings } = JSON.parse(serialized)
const queue = openJobQueue(filename, {
  ...settings,
  now: () => now,
  authorize: ({ scope: bound, source }) =>
    bound.ownerId === scope.ownerId && bound.workspaceId === scope.workspaceId &&
    bound.projectId === scope.projectId && source.sourceId === input.source.sourceId,
})

process.once('message', () => {
  if (mode === 'submit') {
    const response = queue.submit(scope, input)
    queue.close()
    process.send(response, () => process.disconnect())
    return
  }

  const assignment = queue.claim('child')
  process.send(assignment)
  // Keep the lease in flight until the parent terminates this process.
  setInterval(() => {}, 1_000)
})
process.send({ ready: true })
