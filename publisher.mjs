import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, rm, writeFile, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const run = promisify(execFile);
const remote = "https://github.com/shaikhanis/cup2eat-proposal.git";
let busy = false;

export function snapshot(store, products) {
  const catalogue = products.map(
    ({ id, name, description, pack, stock, price }) => ({
      id,
      name,
      description,
      pack,
      stock,
      price,
    }),
  );
  return { "store.json": store, "products.json": catalogue };
}

export async function publish(files) {
  if (busy) throw Error("Publishing already in progress");
  busy = true;
  let dir;
  try {
    dir = await mkdtemp(join(tmpdir(), "cup-preview-"));
    const git = (...args) =>
      run("git", args, {
        cwd: dir,
        timeout: 45000,
        env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
      });
    await git(
      "clone",
      "--single-branch",
      "--branch",
      "preview",
      "--depth",
      "1",
      remote,
      ".",
    );
    for (const [name, value] of Object.entries(files)) {
      const path = join(dir, name);
      const previous = JSON.parse(await readFile(path, "utf8"));
      if (JSON.stringify(previous) !== JSON.stringify(value))
        await writeFile(path, JSON.stringify(value, null, 2));
    }
    await git("add", "--", "products.json", "store.json");
    if ((await git("diff", "--cached", "--name-only")).stdout.trim()) {
      await git(
        "-c",
        "user.name=Cup2Eat preview",
        "-c",
        "user.email=preview@users.noreply.github.com",
        "commit",
        "-m",
        "Update approved public demo content",
      );
      await git("push", "origin", "HEAD:preview");
    }
    return (await git("rev-parse", "HEAD")).stdout.trim();
  } finally {
    busy = false;
    if (dir) await rm(dir, { recursive: true, force: true });
  }
}
