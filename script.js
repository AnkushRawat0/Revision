//promise

// const p = new Promise((resolve,reject)=>{
//     resolve("done")
// })

// p.then((msg)=> console.log(msg))
// console.log("After");


//async await 

// function wait() {
//   return new Promise(resolve => {
//     setTimeout(() => resolve("Done waiting"), 1000);
//   });
// }

// async function run() {
//   console.log("Before");
//   const result = await wait();  // pauses inside async function
//   console.log(result);
//   console.log("After");
// }

// run();


//fs module
// const fs = require("fs");

// fs.readFile("sample.txt", "utf8", (err, data) => {
//   console.log("File read finished");
// });
// console.log("After read");


// ===============================
// NODE.JS EVENT LOOP DEMO
// ===============================

const fs = require("fs");

console.log("1. Start of script");

// -------- Microtask: process.nextTick --------
process.nextTick(() => {
  console.log("2. process.nextTick");
});

// -------- Microtask: Promise --------
Promise.resolve().then(() => {
  console.log("3. Promise.then()");
});

// -------- Macrotask: setTimeout --------
setTimeout(() => {
  console.log("6. setTimeout 0ms");
}, 0);

// -------- Async/Await --------
async function asyncFunction() {
  console.log("4. Inside async function - before await");
  await null; // becomes microtask
  console.log("5. Inside async function - after await");
}
asyncFunction();

// -------- FS Async I/O (Thread Pool) --------
fs.readFile(__filename, "utf8", () => {
  console.log("7. fs.readFile callback");
});

console.log("End of script");
