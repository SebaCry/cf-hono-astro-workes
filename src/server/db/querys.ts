import type { D1Database } from "@cloudflare/workers-types";
import { getDatabase } from "./db";
import type { NewSubscriber } from "./schema";
import * as schema from './schema';

export const insertSubscriber = async (d1Database : D1Database, newSubscriber : NewSubscriber) => {
    try {
        const db = getDatabase(d1Database);
        const[result] = await db.insert(schema.subscribers).values(newSubscriber).returning();
        return result
    } catch (error : any) {
        throw new Error(`Error insert the new subscriber: ${error} `)
    }   
}