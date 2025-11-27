function greet(name, callback) {
  console.log("Hello " + name);
  callback();
}

function afterGreeting() {
  console.log("Callback executed!");
}

greet("Ankush", afterGreeting);
