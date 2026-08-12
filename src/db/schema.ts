import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const mySchema = appSchema({
  version: 2, // incremented version to clear old DB and apply schema
  tables: [
    tableSchema({
      name: 'tasks',
      columns: [
        { name: 'title', type: 'string' },
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'completed', type: 'boolean' },
        { name: 'due_date', type: 'number', isOptional: true },
        { name: 'updated_at', type: 'number' },
        { name: 'user_id', type: 'string', isIndexed: true },
      ],
    }),
  ],
});
