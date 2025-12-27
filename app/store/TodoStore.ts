import { title } from "process";
import { create } from "zustand"

export interface Todo {
  id: number ,
  title: string,
}

export interface TodoStore {
  todos: Todo[],

  addTodo: (data:Todo) => void;
  setTodo:(todos:Todo[]) => void;
  deleteTodo: (id: number) => void;
  updateTodo: (updatedTodo: Todo) => void;
}

export const useTodoStore = create<TodoStore>((set) => ({
  // State
  todos: [],

  //Create
  addTodo: (data) =>
    set((state) => ({
      todos: [
        ...state.todos,
        data,
      ],
    })),

  // Read
  setTodo: (newTodos) => set({todos:newTodos}),

  // Delete
  deleteTodo: (id) =>
    set((state) => ({
      todos: state.todos.filter((todo) => todo.id !== id),
    })),

  // Update
  updateTodo: (updatedTodo) =>
    set((state) => ({
      todos: state.todos.map((todo) =>
        todo.id == updatedTodo.id ? updatedTodo : todo)
    })),

}))
