import { Model } from '@nozbe/watermelondb';
import { field, date, readonly } from '@nozbe/watermelondb/decorators';

export default class TaskModel extends Model {
  static table = 'tasks';

  @field('title') title!: string;
  @field('notes') notes?: string;
  @field('completed') completed!: boolean;
  @date('due_date') dueDate?: number;
  @readonly @date('updated_at') updatedAt!: number;
  @field('user_id') userId!: string;
}
