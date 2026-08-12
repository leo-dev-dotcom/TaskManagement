import { synchronize } from '@nozbe/watermelondb/sync';
import {
  collection,
  doc,
  getDocs,
  getFirestore,
  query,
  where,
  writeBatch,
} from '@react-native-firebase/firestore';
import { database } from '../../../db';

export async function syncTasks(userId: string) {
  if (!userId) return;

  try {
    const db = getFirestore();

    await synchronize({
      database,
      pullChanges: async ({ lastPulledAt }) => {
        try {
          console.log(`[Sync] Starting pullChanges. lastPulledAt: ${lastPulledAt}`);
          const tasksCollection = collection(db, 'tasks');
          let q = query(tasksCollection, where('user_id', '==', userId));

          if (lastPulledAt) {
            q = query(
              tasksCollection,
              where('user_id', '==', userId),
              where('updated_at', '>', lastPulledAt),
            );
          }

          console.log(`[Sync] Executing query for pullChanges...`);
          const snapshot = await getDocs(q);
          console.log(`[Sync] Pulled ${snapshot.size} documents from Firestore`);

          const changes: any = {
            tasks: {
              created: [] as any[],
              updated: [] as any[],
              deleted: [] as string[],
            },
          };

          const currentTimestamp = Date.now();

          snapshot.docs.forEach((d: any) => {
            const data = d.data();

            const record = {
              id: d.id,
              title: data.title,
              notes: data.notes,
              completed: data.completed,
              due_date: data.due_date,
              updated_at: data.updated_at,
              user_id: data.user_id,
            };

            if (data.deleted_at) {
              changes.tasks.deleted.push(d.id);
            } else if (!lastPulledAt) {
              changes.tasks.created.push(record);
            } else {
              changes.tasks.updated.push(record);
            }
          });

          console.log(`[Sync] pullChanges complete. Returning changes:`, JSON.stringify(changes));
          return { changes, timestamp: currentTimestamp };
        } catch (e: any) {
          console.error(`[Sync] pullChanges error:`, e);
          throw new Error(`pullChanges error: ${e.message}`);
        }
      },
      pushChanges: async ({ changes }) => {
        try {
          console.log(`[Sync] Starting pushChanges. Changes to push:`, JSON.stringify(changes));
          const batch = writeBatch(db);

          const tasksChanges: any = (changes as any).tasks;

          if (tasksChanges) {
            tasksChanges.created.forEach((record: any) => {
              const docRef = doc(db, 'tasks', record.id);
              batch.set(docRef, { ...record, _status: 'created' });
            });

            tasksChanges.updated.forEach((record: any) => {
              const docRef = doc(db, 'tasks', record.id);
              batch.update(docRef, record);
            });

            tasksChanges.deleted.forEach((id: string) => {
              const docRef = doc(db, 'tasks', id);
              batch.update(docRef, { deleted_at: Date.now() });
            });
          }

          console.log(`[Sync] Committing pushChanges batch...`);
          await batch.commit();
          console.log(`[Sync] pushChanges complete!`);
        } catch (e: any) {
          console.error(`[Sync] pushChanges error:`, e);
          throw new Error(`pushChanges error: ${e.message}`);
        }
      },
    });
  } catch (error: any) {
    throw error;
  }
}
