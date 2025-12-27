'use server'

import { Todo } from "@/app/store/TodoStore"
import { db } from ".."
import { TodoTable } from "@/db/schema"
import { eq } from "drizzle-orm"

export const addTodoAction = async (data:Todo) => {
    const add =  await db.insert(TodoTable).values(data).returning()
    // console.log("Inserted Todos",add)
    return {success:true}
}

export const allTodoAction = async () => {
    const all = await db.select().from(TodoTable)
    // console.log(all)
    return all
}

export const deleteTodoAction = async (id:number) => {
    const deleteTodo = await db.delete(TodoTable).where(eq(TodoTable.id,Number(id))).returning()
    return deleteTodo
}

export const updateTodoAction = async (id:number,data:Todo) => {
    const update = await db.update(TodoTable).set(data).where(eq(TodoTable.id,Number(id))).returning()
    console.log(update)
}