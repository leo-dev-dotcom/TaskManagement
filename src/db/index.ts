import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import { mySchema } from './schema';
import TaskModel from '../features/tasks/db/TaskModel';

const adapter = new SQLiteAdapter({
  schema: mySchema,
  jsi: true, // enabled for fast operations
  onSetUpError: _error => {
    // Database failed to load -- offer the user to reload the app or log out
  }
});

export const database = new Database({
  adapter,
  modelClasses: [
    TaskModel,
  ],
});
