"use client"

import React, { useEffect, useState } from 'react'
import { useForm, SubmitHandler } from "react-hook-form"
import { Input } from "@/components/ui/input"

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"

import { Todo, TodoStore, useTodoStore } from '../store/TodoStore'
import { Edit2, Trash2 } from 'lucide-react'
import { useParams } from 'next/navigation'
import { generateUniqueId } from '@/lib/generateuniqueno'
import { addTodoAction, allTodoAction, deleteTodoAction, updateTodoAction } from '@/actions/todoActions'

// Define what our form fields look like
type FormValues = {
    id?: number
    title: string
    search?: string
}

const page = () => {
    // Local state to control whether the "Add Task" modal is open or closed
    const [open, setOpen] = useState(false);

    // Initialize React Hook Form for handling inputs, validation, and submission
    const {
        register,
        handleSubmit,
        reset,
        watch,
        formState: { errors },
    } = useForm<FormValues>()

    // Pulling our global state and actions from the Zustand store
    const { addTodo, setTodo, todos, deleteTodo, updateTodo } = useTodoStore()

    // Watch the "search" input in real-time to update the UI as the user types
    const searchValue = watch("search") || ""

    // Logic: Filter todos based on the search input (case-insensitive)
    const filteredTodos = todos.filter(todo =>
        todo.title.toLowerCase().includes(searchValue.toLowerCase())
    )

    // Handler: Creating a new Todo
    const onSubmit: SubmitHandler<FormValues> = async (data) => {
        // 1. Create a new object with a unique ID
        const newTodo = { ...data, id: generateUniqueId() }
        // 2. Update the local Zustand UI state immediately
        addTodo(newTodo)
        // 3. Clear form and close modal
        reset({ title: "" })
        setOpen(false)
        // 4. Sync with the server/database via Server Action
        await addTodoAction(newTodo)
    }

    // Handler: Updating an existing Todo
    const update: SubmitHandler<FormValues> = async(data) => {
        if (!data.id) return
        // Update the item in the Zustand store
        const updatedTodo: Todo = {
            id: data.id,
            title: data.title
        }
        updateTodo(updatedTodo)
        reset() // Clear the form after editing
        setOpen(false)
        
        if(data.id){
            await updateTodoAction(updatedTodo.id,updatedTodo)
        }
    }

    // Function to fetch todos from the server and populate the Zustand store
    const FetchTodos = async () => {
        const data = await allTodoAction()
        // Note: Assuming allTodoAction returns the data to be set in the store
        setTodo(data)
    }

    // On initial page load, fetch the data from the server
    useEffect(() => {
        FetchTodos()
    }, [])


const handleDelete = async (id: number) => {
        // Remove from local Zustand store for instant UI feedback
        deleteTodo(id)
        // Sync the deletion with the database
        await deleteTodoAction(id)
    }


    return (
        <div>
            {/* --- SECTION: SEARCH --- */}
            <Input
                placeholder="Search todo..."
                {...register("search")} // Bind input to React Hook Form
            />

            {/* --- SECTION: ADD TASK MODAL --- */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger>Add Task</DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Task Here</DialogTitle>
                        <DialogDescription asChild>
                            <form onSubmit={handleSubmit(onSubmit)}>
                                <Input
                                    placeholder="Todo title"
                                    {...register("title", { required: true })}
                                />
                                {errors.title && <span>This field is required</span>}
                                <Input type="submit" />
                            </form>
                        </DialogDescription>
                    </DialogHeader>
                </DialogContent>
            </Dialog>

            {/* --- SECTION: LIST RENDERING --- */}
            <div>
                {/* Loop through either all todos or the filtered list */}
                {filteredTodos.length > 0 && filteredTodos.map((item, index) => (
                    <div key={item.id || index}>
                        <p>{item.id}</p>
                        <p>{item.title}</p>

                        {/* Delete Button: Triggers the Zustand delete action */}
                        <button onClick={() => handleDelete(item.id)}>
                            <Trash2 />
                        </button>

                        {/* --- SECTION: EDIT TASK MODAL --- */}
                        <Dialog>
                            <DialogTrigger><Edit2 /></DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Edit Task Here</DialogTitle>
                                    <DialogDescription asChild>
                                        <form onSubmit={handleSubmit(update)}>
                                            {/* Hidden input to keep track of the ID being edited */}
                                            <Input
                                                type="hidden"
                                                value={item.id}
                                                {...register("id", { valueAsNumber: true })}
                                            />

                                            <Input
                                                defaultValue={item.title}
                                                {...register("title", { required: true })}
                                            />
                                            {errors.title && <span>This field is required</span>}

                                            <Input type="submit" />
                                        </form>
                                    </DialogDescription>
                                </DialogHeader>
                            </DialogContent>
                        </Dialog>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default page