const { Console, log } = require("node:console");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let port = 3000;

function serverListen() {
  return server.listen(port, () => {
    console.log(`server is running on port :::::: ${port}`);
  });
}

const server = http.createServer((req, res) => {
  const { url, method } = req;
  console.log({ url, method });

  if (url === "/" && method === "GET") {
    res.write("Landing Page");
    res.end();
  } else if (url === "/signup" && method === "POST") {
    let data = "";
    req.on("data", (chunk) => {
      console.log("==================");

      console.log(chunk);
      data += chunk;
      console.log("==================");
    });
    req.on("end", () => {
      console.log(data);
      data = JSON.parse(data);
      console.log({ data });
      const { name, email, password } = data;
      console.log({ name, email, password });
      const users = JSON.parse(
        fs.readFileSync(path.resolve("./users.json"), { encoding: "utf-8" })
      );
      console.log({ users });
      const checkUserExist = users.find((user) => user.email === email);
      console.log(checkUserExist);
      if (checkUserExist) {
        res.writeHead(409, { "content-type": "applicatio/json" });
        res.write(JSON.stringify({ message: "Email Exists" }));
        res.end();
      } else {
        users.push({ name, email, password, id: Date.now() });
        fs.writeFileSync(path.resolve("./users.json"), JSON.stringify(users));
        res.writeHead(201, { "content-type": "application/json" });
        res.write(JSON.stringify({ message: "Done" }));
        res.end();
      }
    });
  }
  // second api=======================================================================================================================================================
  else if (url.startsWith("/user/") && method === "PATCH") {
    const userId = url.split("/")[2];
    let data = "";

    req.on("data", (chunk) => {
      data += chunk;
    });

    req.on("end", () => {
      try {
        data = JSON.parse(data);
        const { name, age, email } = data;

        const filePath = path.resolve("./users2.json");
        if (!fs.existsSync(filePath)) {
          res.writeHead(404, { "content-type": "application/json" });
          res.end(JSON.stringify({ message: "Users file not found." }));
          return;
        }

        const users = JSON.parse(
          fs.readFileSync(filePath, { encoding: "utf-8" })
        );

        const userIndex = users.findIndex(
          (user) => user.id === parseInt(userId)
        );
        if (userIndex === -1) {
          res.writeHead(404, { "content-type": "application/json" });
          res.end(JSON.stringify({ message: "User ID not found." }));
          return;
        }

        if (name) users[userIndex].name = name;
        if (age) users[userIndex].age = age;
        if (email) users[userIndex].email = email;

        fs.writeFileSync(filePath, JSON.stringify(users, null, 2));

        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ message: "User updated successfully." }));
      } catch (err) {
        res.writeHead(400, { "content-type": "application/json" });
        res.end(JSON.stringify({ message: "Invalid request data." }));
      }
    });
  }
  // third api===================================================================================================================================================
  else if (url.startsWith("/user/") && method === "DELETE") {
    const userId = url.split("/")[2];

    const filePath = path.resolve("./users3.json");
    if (!fs.existsSync(filePath)) {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ message: "Users file not found." }));
      return;
    }

    const users = JSON.parse(fs.readFileSync(filePath, { encoding: "utf-8" }));

    const userIndex = users.findIndex((user) => user.id === parseInt(userId));
    if (userIndex === -1) {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ message: "User ID not found." }));
      return;
    }

    users.splice(userIndex, 1);

    fs.writeFileSync(filePath, JSON.stringify(users, null, 2));

    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ message: "User deleted successfully." }));
  }
  // fourth api=========================================================================================================================================
  else if (url === "/user" && method === "GET") {
    const filePath = path.resolve("./users4.json");

    if (!fs.existsSync(filePath)) {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ message: "Users file not found." }));
      return;
    }

    const users = JSON.parse(fs.readFileSync(filePath, { encoding: "utf-8" }));

    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(users));
  }
  // fifth api==============================================================================================================================================
  else if (url.startsWith("/user/") && method === "GET") {
    const userId = url.split("/")[2]; // Extract user ID from URL
    const filePath = path.resolve("./users5.json");

    if (!fs.existsSync(filePath)) {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ message: "Users file not found." }));
      return;
    }

    const users = JSON.parse(fs.readFileSync(filePath, { encoding: "utf-8" }));
    const user = users.find((user) => user.id === parseInt(userId));

    if (!user) {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ message: "User not found." }));
    } else {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(user));
    }
  } else {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("404 page not found");
  }
});

serverListen();

server.on("error", (e) => {
  console.log({ e });

  if (e.code === "EADDRINUSE") {
    port++;
    serverListen();
  }
});



// 1) Handles asynchronous tasks by processing them in phases, enabling non-blocking I/O.

// 2) A C library providing the event loop, thread pool, and async I/O support for Node.js.

// 3) Node.js uses Libuv to offload tasks, then executes their callbacks via the event loop.

// 4) Call Stack: Runs sync code.
// Event Queue: Holds async callbacks.
// Event Loop: Moves tasks from the queue to the stack.

// 5) A pool of 4 threads (by default) for background tasks like file I/O and crypto. Change size with UV_THREADPOOL_SIZE.

// 6) Blocking: Stops other code.
// Non-Blocking: Delegates tasks and continues execution.
