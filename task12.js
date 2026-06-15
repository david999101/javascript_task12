#!/usr/bin/env node

import { Command } from "commander";
import { readFile, writeFile } from "./utils/fs.utils.js";

const program = new Command();

program.name("my-cli").description("TODO and Weather CLI app").version("1.0.0");

program
  .command("todo-show")
  .description("shows all todos")
  .action(async () => {
    const todos = await readFile("todos.json", true);
    console.log(todos);
  });

program
  .command("todo-add")
  .description("add new todo")
  .argument("<todoName>", "add new todo")
  .action(async (todoName) => {
    let todos = [];

    todos = (await readFile("todos.json", true)) || [];

    const newTodo = {
      id: todos.length > 0 ? todos[todos.length - 1].id + 1 : 1,
      title: todoName,
      isDone: false,
    };

    todos.push(newTodo);

    await writeFile("todos.json", todos);
    console.log("new todo:", newTodo);
  });

program
  .command("todo-delete")
  .description("delete todo by id")
  .argument("<todoId>", "todo by id")
  .action(async (todoId) => {
    const todos = (await readFile("todos.json", true)) || [];
    const idToFind = parseInt(todoId, 10);

    const todoIndex = todos.findIndex((t) => t.id === idToFind);

    if (todoIndex === -1) {
      console.log(`todo with ID ${todoId} was not found.`);
      return;
    }

    const deletedTodo = todos.splice(todoIndex, 1)[0];

    await writeFile("todos.json", todos);
    console.log("deleted todo:", deletedTodo);
  });

program
  .command("todo-update")
  .description("update todo")
  .argument("<todoId>", "todo ID")
  .option("-n, --name <todoName>", "todo new name")
  .option("-d, --done", "mark todo as done")
  .action(async (todoId, options) => {
    const todos = (await readFile("todos.json", true)) || [];
    const idToFind = parseInt(todoId, 10);

    const todo = todos.find((t) => t.id === idToFind);

    if (!todo) {
      console.log(`todo with ID ${todoId} was not found.`);
      return;
    }

    if (options.name) {
      todo.title = options.name;
    }

    if (options.done) {
      todo.isDone = true;
    } 

    await writeFile("todos.json", todos);
    console.log("updated todo:", todo);
  });

program
  .command("weather")
  .description("get current weather for a city")
  .argument("<cityName>", "name of the city")
  .action(async (cityName) => {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&units=metric&appid=895284fb2d2c50a520ea537456963d9c`;

    const response = await fetch(url);

    if (!response.ok) {
      console.log(
        `Error: Failed to fetch weather data (Status: ${response.status}).`,
      );
      return;
    }

    const data = await response.json();

    console.log(`Weather in ${data.name}, ${data.sys.country}:`);
    console.log(
      `Temperature: ${data.main.temp}°C (Feels like: ${data.main.feels_like}°C)`,
    );
    console.log(
      `Condition: ${data.weather[0].main} (${data.weather[0].description})`,
    );
    console.log(`Humidity: ${data.main.humidity}%`);
    console.log(`Wind Speed: ${data.wind.speed} m/s`);
  });

program.parse();
