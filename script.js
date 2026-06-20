#!/usr/bin/env node

import { Command } from "commander";
import fs from "fs/promises";
const program = new Command();

program
  .name("expense-cli")
  .description("This cli is used for storing expenses")
  .version("1.0.0");

// CREATE
program
  .command("add")
  .argument("<category>")
  .argument("<price>")
  .action(async (category, price) => {
    if (price <= 10) {
      throw new Error("expense price too low");
    }
    let resp = await fs.readFile("expenses.json", "utf-8");
    let data = JSON.parse(resp);
    const date = new Date().toISOString().split("T")[0];

    let nextId;
    // ASSIGN ID
    if (data.length === 0) {
      nextId = 1;
    } else {
      nextId = data[data.length - 1].id + 1;
    }
    let newExpense = {
      id: nextId,
      category: category,
      price: Number(price),
      creationDate: date,
    };
    data.push(newExpense);
    await fs.writeFile("expenses.json", JSON.stringify(data));
    return console.log("operation complete");
  });

// READ
program
  .command("show")
  .option("-s, --sort <sort>")
  .option("-c, --category <category>")
  .option("-p, --page <page>", "this is page", 1)
  .option("-t, --take <take>", "this is page", 5)
  .action(async (opts) => {
    let resp = await fs.readFile("expenses.json", "utf-8");
    let data = JSON.parse(resp);
    // SORT CATEGORY
    if (opts.category) {
      return console.log(
        data.filter((expense) => expense.category == opts.category),
      );
    }
    // SORT ASC
    if (opts.sort === "asc") {
      const sorted = data.sort((a, b) => {
        return new Date(a.creationDate) - new Date(b.creationDate);
      });
      return console.log(sorted, "operation complete");
    }
    // SORT DESC
    if (opts.sort === "desc") {
      const sorted = data.sort((a, b) => {
        return new Date(b.creationDate) - new Date(a.creationDate);
      });
      return console.log(sorted, "operation complete");
    }

    // PAGINATION
    const page = Math.max(Number(opts.page), 1);
    const take = Math.min(Number(opts.take), 10);
    const result = data.slice((page - 1) * take, page * take);

    return console.log(result, "operation complete");
  });

// GETBYID
program
  .command("getById")
  .argument("<id>")
  .action(async (id) => {
    let resp = await fs.readFile("expenses.json", "utf-8");
    let data = JSON.parse(resp);
    return console.log(
      data.find((expense) => expense.id == id),
      "operation complete",
    );
  });

// UPDATE
program
  .command("update")
  .argument("<id>")
  .option("-c, --category <category>")
  .option("-p, --price <price>")
  .action(async (id, opts) => {
    let resp = await fs.readFile("expenses.json", "utf-8");
    let data = JSON.parse(resp);

    let expense = data.find((expense) => expense.id == id);

    // check existance
    if (!expense) {
      throw new Error("expense not found");
    }

    // if category update category
    if (opts.category) {
      expense.category = opts.category;
    }

    // if price update price
    if (opts.price) {
      expense.price = Number(opts.price);
    }

    // store updated
    await fs.writeFile("expenses.json", JSON.stringify(data));

    console.log("operation complete");
  });

// DELETE
program
  .command("delete")
  .argument("<id>")
  .action(async (id) => {
    let resp = await fs.readFile("expenses.json", "utf-8");
    let data = JSON.parse(resp);
    if (data.find((expense) => expense.id == id) == undefined) {
      throw new Error("Expense not found");
    }
    let filtered = data.filter((expense) => Number(id) !== expense.id);
    await fs.writeFile("expenses.json", JSON.stringify(filtered));
    return console.log("operation complete");
  });

// SEARCH
program
  .command("search")
  .argument("<date>")
  .action(async (date) => {
    let resp = await fs.readFile("expenses.json", "utf-8");
    let data = JSON.parse(resp);
    return console.log(data.filter((expense) => expense.creationDate == date));
  });

program.parse(process.argv);
