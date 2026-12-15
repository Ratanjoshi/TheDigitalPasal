// Run once inside the project folder: node get-photos.mjs
import { writeFile } from "node:fs/promises";

const base = "https://roshan-idea-welcome.lovable.app/__l5e/assets-v1/";
const photos = {
  "camera": "d0406e03-acc1-4c88-8e4e-c73a233d58b7",
  "hero": "78bab699-22b2-4d12-892b-889ccbf0484d",
  "watch": "37816539-6885-469c-aa63-5b6ecc530685",
  "laptop": "1419a96e-7fa0-46f7-ba06-10a8207f3e78",
  "logo-mark": "d59b7932-9661-4334-bf95-d7fa0da1ab70",
  "phone": "4c3ada1a-6c3b-493b-83c7-4096bf579a64",
  "tv": "5da2db93-abb5-4ce5-9bdc-8b1eabe36744",
  "earbuds": "77511472-51f5-4e2b-98ed-1ab1e8da8428",
  "speaker": "9f74fc03-8f8a-4274-b466-701f3d6a87fa",
  "headphones": "ae68b973-9b31-4dfd-bddf-e4285348122f"
};

for (const [name, id] of Object.entries(photos)) {
  const res = await fetch(`${base}${id}/${name}.jpg`);
  if (!res.ok || !res.headers.get("content-type")?.startsWith("image/")) {
    console.log(`Failed: ${name}`);
    continue;
  }
  await writeFile(`public/images/${name}.jpg`, Buffer.from(await res.arrayBuffer()));
  console.log(`Saved: ${name}`);
}
