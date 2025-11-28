const VoidProgressListener = Java.type('org.eclipse.mat.util.VoidProgressListener');
const SnapshotQuery = Java.type('org.eclipse.mat.snapshot.query.SnapshotQuery');

/**
 * @typedef {import('../mat-types.mjs').IResult} IResult
 */

/**
 * @param {string} command - Command.
 * @param {Map<string, any>} [args] - Command arguments.
 * @returns {IResult} - Result represented by general MAT IResult interface.
 */
export const queryByCommand = (command, args) => {
  const query = SnapshotQuery.parse(command, snapshot);
  if (args) {
    for (const [k, v] of args) {
      query.setArgument(k, v);
    }
  }
  return query.execute(new VoidProgressListener());
}
