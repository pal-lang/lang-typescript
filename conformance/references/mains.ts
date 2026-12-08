export function main(): number {
  return 0;
}

if (require.main === module) {
  main();
}

if (import.meta.main) {
  console.log("run");
}
