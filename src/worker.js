// TaskFlow Worker Process

console.log("Starting TaskFlow Background Worker...");

// Handle process termination gracefully
process.on("SIGINT", () => {
  console.log("Worker shutting down...");
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("Worker shutting down...");
  process.exit(0);
});

// Keep process active for background job consumption
setInterval(() => {}, 10000);
